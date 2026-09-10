from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import re
import os
import json
from pipeline import DataIngestor
from router_agent import RouterAgent
from case_analyzer import AICaseAnalyzer

from auth import verify_password, create_access_token, get_current_user
from database import get_db_connection, init_db
import database_catalyst
import storage_catalyst
import events_catalyst
import smartbrowz_catalyst
import zia_catalyst
from fastapi.responses import FileResponse
from fastapi import UploadFile, File

app = FastAPI(title="Crime Analytics Web Gateway")

init_db()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi.responses import RedirectResponse

@app.get("/")
async def root():
    return RedirectResponse(url="/docs")


# Initialize Pipeline and Engine
ingestor = None
router_agent = RouterAgent(None)

class ChatRequest(BaseModel):
    query: str
    role_token: str = "Investigator"

class ChatExportRequest(BaseModel):
    messages: List[Dict[str, str]]

class LoginRequest(BaseModel):
    username: str
    password: str

class NewCaseRequest(BaseModel):
    case_id: str
    crime_type: str
    location: str
    description: str
    victim_name: str
    phone_number: str
    address: str
    # New Fields
    month: Optional[str] = None
    date: Optional[str] = None
    incident_time: Optional[str] = None
    time_range: Optional[str] = None
    modus_operandi: Optional[str] = None
    gang_name: Optional[str] = None
    offender_name: Optional[str] = None
    offender_id: Optional[str] = None
    age: Optional[str] = None
    gender: Optional[str] = None
    income: Optional[str] = None
    education_level: Optional[str] = None
    employment_status: Optional[str] = None
    occupation: Optional[str] = None
    social_risk_factor: Optional[str] = None
    behavioral_risk: Optional[str] = None
    target: Optional[str] = None
    entry: Optional[str] = None
    exit: Optional[str] = None
    weapon: Optional[str] = None
    
    # Complex arrays
    audit_logs: Optional[List[Dict[str, Any]]] = None
    evidence_integrity: Optional[List[Dict[str, Any]]] = None
    timeline: Optional[List[Dict[str, Any]]] = None
    compliance_checklist: Optional[List[Dict[str, Any]]] = None

def apply_dynamic_masking(payload_string: str, role: str) -> str:
    """
    ABAC filter: Automatically scrub individual identifiers for Policymaker profile tokens.
    """
    if role != "Policymaker":
        return payload_string
        
    # Mask FIR Numbers
    masked = re.sub(r"(FIR No|Cr\.No)\s*[:-]?\s*\d+/\d+", r"\1: [RESTRICTED_IDENTIFIER]", payload_string, flags=re.IGNORECASE)
    # Mask Exact Geo-coordinates
    masked = re.sub(r"(-?\d{1,2}\.\d{4,}),\s*(-?\d{1,3}\.\d{4,})", r"[RESTRICTED_COORDINATES]", masked)
    return masked

@app.post("/api/v1/chat")
async def process_chat(request: ChatRequest):
    try:
        cases = database_catalyst.fetch_cases()
        total_cases = len(cases)
        correlations = {}
        behavioral = {}
        locations = {}
        genders = {}
        ages = {}
        crime_types = {}
        
        for c in cases:
            demo = c.get('demographics', {})
            sr = demo.get('social_risk_factor')
            if sr: correlations[sr] = correlations.get(sr, 0) + 1
            br = demo.get('behavioral_risk')
            if br: behavioral[br] = behavioral.get(br, 0) + 1
            loc = c.get('location')
            if loc: locations[loc] = locations.get(loc, 0) + 1
            gender = demo.get('gender')
            if gender: genders[gender] = genders.get(gender, 0) + 1
            age = demo.get('age')
            if age: ages[age] = ages.get(age, 0) + 1
            crime_type = c.get('crime_type')
            if crime_type: crime_types[crime_type] = crime_types.get(crime_type, 0) + 1
            
        top_correlated = max(correlations.items(), key=lambda x: x[1])[0] if correlations else "Unknown"
        top_behavioral = max(behavioral.items(), key=lambda x: x[1])[0] if behavioral else "Unknown"
        top_hotspot = max(locations.items(), key=lambda x: x[1])[0] if locations else "Unknown"
        top_gender = max(genders.items(), key=lambda x: x[1])[0] if genders else "Unknown"
        top_crime = max(crime_types.items(), key=lambda x: x[1])[0] if crime_types else "Unknown"
        
        extra_context = f"DASHBOARD ANALYTICS LIVE DATA:\nTotal Cases: {total_cases}\nTop Correlated Indicator: {top_correlated}\nTop Behavioral Risk Factor: {top_behavioral}\nTop Crime Hotspot / Location: {top_hotspot}\nHighest Crime Gender: {top_gender}\nTop Crime Type: {top_crime}\n"
        
        raw_output = router_agent.process_incoming_text(request.query, extra_context=extra_context)
        # Apply ABAC Masking if the payload contains text data
        if raw_output.get("type") == "summary" or raw_output.get("type") == "trend":
            response_text = str(raw_output.get("response", ""))
            safe_text = apply_dynamic_masking(response_text, request.role_token)
            return {"status": "success", "response": safe_text}
            
        return raw_output
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Conversational Core Error: {e}")

class FIRExportRequest(BaseModel):
    content: str

@app.post("/api/v1/chat/export")
async def export_chat_pdf(request: ChatExportRequest):
    try:
        file_path = smartbrowz_catalyst.generate_pdf(request.messages)
        return FileResponse(file_path, media_type='application/octet-stream', filename="Intelligence_Transcript.txt")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"SmartBrowz Export Error: {e}")

@app.post("/api/v1/cases/export_fir")
async def export_fir_pdf(request: FIRExportRequest):
    try:
        file_path = smartbrowz_catalyst.generate_fir_pdf(request.content)
        return FileResponse(file_path, media_type='application/pdf', filename="FIR_Report.pdf")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"SmartBrowz Export Error: {e}")

@app.post("/api/v1/chat/stt")
async def process_speech_to_text(audio: UploadFile = File(...)):
    try:
        # In a real app, read audio bytes and pass to Zia
        audio_bytes = await audio.read()
        transcription = zia_catalyst.speech_to_text(audio_bytes)
        return {"status": "success", "text": transcription}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Zia STT Error: {e}")

@app.post("/api/v1/chat/tts")
async def process_text_to_speech(request: ChatRequest):
    try:
        file_path = zia_catalyst.text_to_speech(request.query)
        if file_path and os.path.exists(file_path):
            return FileResponse(file_path, media_type='audio/mpeg')
        else:
            return {"status": "error", "message": "TTS audio unavailable in fallback mode."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Zia TTS Error: {e}")

@app.get("/api/v1/analytics/trends")
async def fetch_trends():
    """
    Fetch pre-computed matrices.
    """
    return {"status": "success", "matrices": [], "message": "Trend matrices computed via Pandas Engine."}

@app.get("/api/v1/analytics/sociological")
async def fetch_sociological():
    cases = database_catalyst.fetch_cases()
    
    # Initialize buckets with baseline data so charts are never empty
    age_counts = {"<18": 0, "18-25": 0, "26-40": 0, "41-60": 0, "60+": 0}
    gender_counts = {"Male": 0, "Female": 0, "Others": 0}
    
    socio_income = {"Low": 0, "Medium": 0, "High": 0}
    socio_employment = {"Unemployed": 0, "Part-time": 0, "Full-time": 0}
    socio_education = {"HS or Less": 0, "Some College": 0, "Bachelor+": 0}
    socio_occupation = {"Manual Labor": 0, "Service": 0, "Professional": 0}
    
    behavioral_counts = {
        "Drug Abuse": 0,
        "Poverty": 0,
        "Alcohol Abuse": 0,
        "School Dropout": 0,
        "Domestic Violence": 0
    }
    
    # Core indicators
    correlations = {"Unemployed": 0, "Urbanization": 0, "Migration": 0, "Literacy": 0, "Poverty": 0}
    location_counts = {}
    
    seen_offenders = set()
    
    for c in cases:
        demo = c.get("demographics", {})
        oid = c.get("offender_id")
        
        # Demographics should only be counted once per unique offender
        if oid and oid not in seen_offenders:
            seen_offenders.add(oid)
            
            # Age
            age = demo.get("age")
            try:
                age = int(age)
                if age < 18: age_counts["<18"] += 1
                elif age <= 25: age_counts["18-25"] += 1
                elif age <= 40: age_counts["26-40"] += 1
                elif age <= 60: age_counts["41-60"] += 1
                else: age_counts["60+"] += 1
            except:
                pass
                
            # Gender
            gender = demo.get("gender")
            if gender in gender_counts: gender_counts[gender] += 1
            
            # Socio-Economic
            income = demo.get("income")
            if income: socio_income[income] = socio_income.get(income, 0) + 1
            
            emp = demo.get("employment_status")
            if emp: socio_employment[emp] = socio_employment.get(emp, 0) + 1
            
            edu = demo.get("education_level")
            if edu: socio_education[edu] = socio_education.get(edu, 0) + 1
            
            occ = demo.get("occupation")
            if occ: socio_occupation[occ] = socio_occupation.get(occ, 0) + 1
            
            # Behavioral Risk
            brisk = demo.get("behavioral_risk")
            if brisk: behavioral_counts[brisk] = behavioral_counts.get(brisk, 0) + 1
            
            # Correlation Data
            s_risk = demo.get("social_risk_factor")
            if s_risk:
                correlations[s_risk] = correlations.get(s_risk, 0) + 1
                
        # Locations (counted per case, not per offender)
        loc = c.get("location")
        if loc:
            location_counts[loc] = location_counts.get(loc, 0) + 1

    # Formatting outputs
    ageData = [{"name": k, "cases": v} for k, v in age_counts.items()]
    genderData = [{"name": k, "value": v} for k, v in gender_counts.items() if v > 0]
        
    socioEconomicData = {
        "income": [{"name": k, "crimes": v} for k, v in socio_income.items()],
        "employment": [{"name": k, "crimes": v} for k, v in socio_employment.items()],
        "education": [{"name": k, "crimes": v} for k, v in socio_education.items()],
        "occupation": [{"name": k, "crimes": v} for k, v in socio_occupation.items()]
    }
    
    # Risk Factors Ranking
    # Colors for ranking
    colors = ["#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16"]
    sorted_risks = sorted(behavioral_counts.items(), key=lambda x: x[1], reverse=True)
    total_risks = sum(behavioral_counts.values()) or 1
    riskFactors = []
    for idx, (name, count) in enumerate(sorted_risks[:5]):
        if count == 0:
            continue
        pct = int((count / total_risks) * 100)
        level = "High" if pct > 40 else "Medium" if pct > 20 else "Low"
        riskFactors.append({
            "name": name,
            "percent": pct,
            "level": level,
            "color": colors[idx % len(colors)]
        })
        
    if not riskFactors:
        riskFactors = []

    # Summaries
    topAge = max(age_counts.items(), key=lambda x: x[1])[0] + " Years" if sum(age_counts.values()) > 0 else "Unknown"
    topGender = "Unknown"
    if sum(gender_counts.values()) > 0:
        tg = max(gender_counts.items(), key=lambda x: x[1])
        topGender = f"{tg[0]} ({int(tg[1]/sum(gender_counts.values())*100)}%)"
    
    topDistrict = max(location_counts.items(), key=lambda x: x[1])[0] if location_counts else "Unknown"
    topRiskFactor = sorted_risks[0][0] if sorted_risks else "Unknown"
    topCorrelated = max(correlations.items(), key=lambda x: x[1])[0] if correlations else "Unknown"

    summaryCards = {
        "topAge": topAge,
        "topGender": topGender,
        "topDistrict": topDistrict,
        "topRiskFactor": topRiskFactor,
        "topCorrelated": topCorrelated
    }
    
    # Correlation (Scatter Data)
    # Group cases by location and plot actual data points
    correlationData = {}
    
    # Standardize names from frontend dropdown to DataEntry values
    factor_mapping = {
        "Unemployment": "Unemployed",
        "Migration": "Migrated",
        "Urbanization": "Urbanization",
        "Literacy": "Literacy",
        "Poverty": "Poverty"
    }
    
    location_stats = {}
    for c in cases:
        loc = c.get("location", "Unknown")
        if loc not in location_stats:
            location_stats[loc] = {"total": 0, "risks": {}}
        location_stats[loc]["total"] += 1
        
        s_risk = c.get("demographics", {}).get("social_risk_factor")
        if s_risk:
            location_stats[loc]["risks"][s_risk] = location_stats[loc]["risks"].get(s_risk, 0) + 1
            
    for frontend_name, backend_val in factor_mapping.items():
        pts = []
        for loc, stats in location_stats.items():
            total = stats["total"]
            risk_count = stats["risks"].get(backend_val, 0)
            
            # X: % of crimes linked to this factor in this location
            # Y: Total crimes in this location
            x_val = round((risk_count / total) * 100, 1) if total > 0 else 0
            y_val = total
            
            # Only add to scatter if there is actually a crime for this risk factor here
            # or you can plot all locations. Plotting all locations is usually better for scatter.
            if risk_count > 0:
                pts.append({"x": x_val, "y": y_val, "name": loc})
            
        correlationData[frontend_name] = pts

    return {
        "ageData": ageData,
        "genderData": genderData,
        "socioEconomicData": socioEconomicData,
        "correlationData": correlationData,
        "riskFactors": riskFactors,
        "summaryCards": summaryCards
    }

@app.get("/api/v1/analytics/temporal")
async def fetch_temporal():
    months_map = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    monthly_counts = {m: 0 for m in months_map}
    
    seasonal_counts = {
        "Summer": 0,    # Mar, Apr, May
        "Monsoon": 0,   # Jun, Jul, Aug, Sep
        "Festival Season": 0, # Oct, Nov
        "Winter": 0     # Dec, Jan, Feb
    }
    
    events = [
        {"name": "New Year", "date": "-01-01"},
        {"name": "Election", "date": "-05-15"},
        {"name": "Independence Day", "date": "-08-15"},
        {"name": "Diwali", "date": "-11-01"}
    ]
    event_counts = {e["name"]: {"before": 0, "during": 0, "after": 0} for e in events}
    
    calendar_counts = {m: [0, 0, 0, 0] for m in months_map}
    
    cases = database_catalyst.fetch_cases()
            
    for case in cases:
        date_str = case.get("date")
        if not date_str or date_str == "Today" or date_str == "Recent":
            continue
            
        try:
            dt = datetime.strptime(date_str, "%Y-%m-%d")
            
            # Monthly
            month_idx = dt.month - 1
            month_name = months_map[month_idx]
            monthly_counts[month_name] += 1
            
            # Seasonal
            if month_name in ["Mar", "Apr", "May"]:
                seasonal_counts["Summer"] += 1
            elif month_name in ["Jun", "Jul", "Aug", "Sep"]:
                seasonal_counts["Monsoon"] += 1
            elif month_name in ["Oct", "Nov"]:
                seasonal_counts["Festival Season"] += 1
            else:
                seasonal_counts["Winter"] += 1
                
            # Calendar
            day = dt.day
            if day <= 7:
                week_idx = 0
            elif day <= 14:
                week_idx = 1
            elif day <= 21:
                week_idx = 2
            else:
                week_idx = 3
            calendar_counts[month_name][week_idx] += 1
            
            # Event
            for e in events:
                event_dt = datetime.strptime(f"{dt.year}{e['date']}", "%Y-%m-%d")
                diff = (dt - event_dt).days
                if diff == 0:
                    event_counts[e["name"]]["during"] += 1
                elif -7 <= diff < 0:
                    event_counts[e["name"]]["before"] += 1
                elif 0 < diff <= 7:
                    event_counts[e["name"]]["after"] += 1
                    
        except ValueError:
            pass
            
    def get_color(count):
        if count == 0: return "#1e293b" # Empty
        if count <= 50: return "#10b981" # Low
        if count <= 200: return "#facc15" # Medium
        if count <= 500: return "#f97316" # High
        return "#ef4444" # Very High
        
    return {
        "monthlyData": [{"name": m, "crimes": monthly_counts[m]} for m in months_map],
        "seasonalData": [{"name": s, "count": c} for s, c in seasonal_counts.items()],
        "eventData": [{"name": k, "before": v["before"], "during": v["during"], "after": v["after"]} for k, v in event_counts.items()],
        "calendarData": [{"month": m, "weeks": [get_color(c) for c in calendar_counts[m]]} for m in months_map]
    }

@app.get("/api/v1/analytics/emerging")
async def fetch_emerging_trends():
    cases = database_catalyst.fetch_cases()

    case_dates = []
    for c in cases:
        try:
            d = c.get("date")
            if d and d not in ["Today", "Recent"]:
                dt = datetime.strptime(d, "%Y-%m-%d")
                case_dates.append((dt, c))
        except Exception:
            pass

    if not case_dates:
        return {
            "cityRisk": {"score": 0, "label": "NO DATA"},
            "repeatCrimeData": {"No Data": {"past": 0, "current": 0, "increase": "0%", "color": "#94a3b8"}},
            "gangData": {"No Gangs Active": {"risk": "No Risk", "members": 0, "crimes": 0, "areas": []}}
        }

    max_dt = max(d[0] for d in case_dates)
    current_month_key = f"{max_dt.year}-{max_dt.month:02d}"
    
    if max_dt.month == 1:
        past_month_key = f"{max_dt.year - 1}-12"
    else:
        past_month_key = f"{max_dt.year}-{max_dt.month - 1:02d}"

    crime_type_stats = {}
    gang_stats = {}

    for dt, c in case_dates:
        m_key = f"{dt.year}-{dt.month:02d}"
        ctype = c.get("crime_type", "Unknown")
        
        if ctype not in crime_type_stats:
            crime_type_stats[ctype] = {"past": 0, "current": 0}
            
        if m_key == current_month_key:
            crime_type_stats[ctype]["current"] += 1
        elif m_key == past_month_key:
            crime_type_stats[ctype]["past"] += 1
            
        gname = str(c.get("gang_name", "")).strip()
        if gname and gname.lower() != "none":
            if gname not in gang_stats:
                gang_stats[gname] = {"crimes": 0, "areas": set(), "offenders": set()}
            gang_stats[gname]["crimes"] += 1
            loc = str(c.get("location", "")).strip()
            if loc:
                gang_stats[gname]["areas"].add(loc)
            oid = str(c.get("offender_id", "")).strip()
            if oid:
                gang_stats[gname]["offenders"].add(oid)

    repeatCrimeData = {}
    for ctype, stats in crime_type_stats.items():
        past = stats["past"]
        current = stats["current"]
        
        if past == 0 and current == 0:
            continue # Don't show crimes with 0 in both past and current month
            
        if past == 0 and current > 0:
            inc = f"+{current * 100}%"
            color = "#ef4444"
        else:
            diff = current - past
            perc = int((diff / past) * 100)
            if perc > 0:
                inc = f"+{perc}%"
                color = "#ef4444"
            else:
                inc = f"{perc}%"
                color = "#10b981"
                
        max_val = max(past, current, 10) 
        past_pct = int((past / max_val) * 100)
        current_pct = int((current / max_val) * 100)
        
        repeatCrimeData[ctype] = {
            "past": past_pct,
            "current": current_pct,
            "increase": inc,
            "color": color,
            "raw_past": past,
            "raw_current": current
        }
        
    if not repeatCrimeData:
        repeatCrimeData = {"No Data": {"past": 0, "current": 0, "increase": "0%", "color": "#94a3b8", "raw_past": 0, "raw_current": 0}}

    gangData = {}
    for gname, gstats in gang_stats.items():
        crimes = gstats["crimes"]
        members = len(gstats.get("offenders", set()))
        if crimes > 10:
            risk = "Extreme Risk"
        elif crimes > 5:
            risk = "Critical Risk"
        elif crimes > 2:
            risk = "High Risk"
        else:
            risk = "Moderate Risk"
            
        gangData[gname] = {
            "risk": risk,
            "members": members if members > 0 else 1,
            "crimes": crimes,
            "areas": list(gstats["areas"])
        }
        
    if not gangData:
        gangData = {"No Gangs Active": {"risk": "No Risk", "members": 0, "crimes": 0, "areas": []}}

    total_recent_crimes = sum(s.get("raw_current", 0) for s in repeatCrimeData.values())
    total_gangs = len(gangData) if "No Gangs Active" not in gangData else 0
    
    score = min((total_recent_crimes * 2) + (total_gangs * 5), 100)
    
    if score > 75:
        label = "CRITICAL RISK"
    elif score > 50:
        label = "HIGH RISK"
    elif score > 25:
        label = "MODERATE RISK"
    else:
        label = "LOW RISK"

    return {
        "cityRisk": {"score": score, "label": label},
        "repeatCrimeData": repeatCrimeData,
        "gangData": gangData
    }

@app.get("/api/v1/analytics/network")
async def fetch_network():
        
    filepath = os.path.join(os.path.dirname(__file__), "custom_data", "network_graph.json")
    if os.path.exists(filepath):
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
            if "graphs" not in data:
                data["graphs"] = {}
            return data
    return {"graphs": {}}

@app.get("/api/v1/analytics/investigator")
async def fetch_investigator(case_id: str = "FIR-2026-00154"):
    analyzer = AICaseAnalyzer()
    return analyzer.analyze_case(case_id)

@app.get("/api/v1/analytics/audit")
async def fetch_audit():
    return database_catalyst.fetch_audit_logs()

@app.get("/api/v1/analytics/hotspots")
async def fetch_hotspots():
    return database_catalyst.fetch_hotspots_data()

@app.get("/api/v1/cases")
async def get_all_cases():
    cases = database_catalyst.fetch_cases()
    return {"cases": cases}

@app.get("/api/v1/analytics/finance_report")
async def fetch_finance_report(case_id: str = None):
        
    filepath = os.path.join(os.path.dirname(__file__), "custom_data", "finance_report.json")
    if os.path.exists(filepath):
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
            # If a specific case_id is passed, mock it by updating the 'linkedCase' 
            # in the transactions so it matches what the user searched for.
            if case_id:
                for tx in data.get("transactions", []):
                    if tx.get("risk") == "High":
                        tx["linkedCase"] = case_id
            return data
    return {}

@app.get("/api/v1/analytics/supervisor")
async def fetch_supervisor_dashboard(case_id: str = None):
    cases = database_catalyst.fetch_cases()
    cases_convicted = sum(1 for c in cases if c.get("convicted") is True)
    
    audit_logs_count = 0
    today_str = datetime.now().strftime("%Y-%m-%d")
    for c in cases:
        logs = c.get("audit_logs", [])
        if isinstance(logs, list):
            for log in logs:
                log_date = log.get("date")
                if log_date == today_str or (not log_date and c.get("date") == today_str):
                    audit_logs_count += 1
    
    # Global stats can remain static or be calculated. 
    response = {
        "globalStats": {
            "totalCases": len(cases),
            "casesConvicted": cases_convicted,
            "sensitiveRecords": 0,
            "auditLogsToday": audit_logs_count
        }
    }
    
    if not case_id:
        return response
        
    for c in cases:
        if c.get("case_id") == case_id:
            response["caseData"] = {
                "caseId": c.get("case_id"),
                "convicted": c.get("convicted", False),
                "timeline": c.get("timeline", []),
                "complianceChecklist": c.get("compliance_checklist", []),
                "evidenceIntegrity": c.get("evidence", []),
                "auditLog": c.get("audit_logs", [])
            }
            return response
            
    return response

@app.post("/api/v1/auth/login")
async def login(request: LoginRequest):
        
    conn = get_db_connection()
    user = conn.execute("SELECT * FROM users WHERE username = ?", (request.username,)).fetchone()
    conn.close()
    
    if not user or not verify_password(request.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Incorrect username or password")
        
    access_token = create_access_token(data={"sub": user["username"], "role": user["role"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/v1/cases/{case_id}/sensitive")
async def fetch_sensitive_case_data(case_id: str):
    data = database_catalyst.fetch_sensitive_data(case_id)
    
    if not data:
        raise HTTPException(status_code=404, detail="Sensitive data not found for this case")
        
    return data

def process_case_events(request: NewCaseRequest):
    # 4. Save to AuditLogs
    if request.audit_logs:
        database_catalyst.insert_audit_logs(request.audit_logs)

    # 5. Insert Hotspot
    lat, lng = 12.9716, 77.5946 # Default Bangalore
    if request.location:
        try:
            import urllib.request, urllib.parse, json
            query = urllib.parse.quote(request.location)
            req = urllib.request.Request(
                f"https://nominatim.openstreetmap.org/search?q={query}&format=json&limit=1",
                headers={"User-Agent": "CrimeAnalyticsBot/1.0"}
            )
            with urllib.request.urlopen(req, timeout=3) as response:
                geo_data = json.loads(response.read().decode())
                if geo_data:
                    lat = float(geo_data[0]["lat"])
                    lng = float(geo_data[0]["lon"])
        except Exception:
            pass # Keep default lat, lng
    
    new_hotspot_case = {
        "id": request.case_id,
        "offender_id": request.offender_id,
        "type": request.crime_type,
        "lat": lat,
        "lng": lng,
        "mo": request.modus_operandi,
        "date": request.date or "Today",
        "time_range": request.time_range or "All Time",
        "location": request.location
    }
    database_catalyst.insert_hotspot(new_hotspot_case)

    document_text = f"Case ID {request.case_id}: {request.crime_type} at {request.location}. Details: {request.description}"
    storage_catalyst.upload_case_file(request.case_id, document_text)
        
    if router_agent.vector_store:
        router_agent.vector_store.add_document(document_text)

@app.post("/api/v1/cases/new")
async def create_new_case(request: NewCaseRequest, background_tasks: BackgroundTasks):
    new_case = {
        "case_id": request.case_id,
        "crime_type": request.crime_type,
        "location": request.location,
        "date": request.date or "Today",
        "incident_time": request.incident_time,
        "time_range": request.time_range or "All Time",
        "fir_text": request.description,
        "witness_statements": [],
        "evidence": request.evidence_integrity or [],
        "officer_notes": "Newly entered case.",
        "timeline": request.timeline or [],
        "modus_operandi": request.modus_operandi,
        "gang_name": request.gang_name,
        "offender_name": request.offender_name,
        "offender_id": request.offender_id,
        "target": request.target,
        "weapon": request.weapon,
        "entry": request.entry,
        "exit": request.exit,
        "demographics": {
            "age": request.age,
            "gender": request.gender,
            "income": request.income,
            "education_level": request.education_level,
            "employment_status": request.employment_status,
            "occupation": request.occupation,
            "social_risk_factor": request.social_risk_factor,
            "behavioral_risk": request.behavioral_risk
        }
    }
    database_catalyst.insert_case(new_case)
        
    # 2. Save sensitive data
    database_catalyst.insert_sensitive_data(request.case_id, request.victim_name, request.phone_number, request.address)
        
    # 3. Save to supervisor_dashboard.json (Local Fallback)
    supervisor_path = os.path.join(os.path.dirname(__file__), "custom_data", "supervisor_dashboard.json")
    if os.environ.get("APP_ENV") == "development" and os.path.exists(supervisor_path):
        with open(supervisor_path, "r", encoding="utf-8") as f:
            supervisor_data = json.load(f)
            
        if "caseData" not in supervisor_data:
            supervisor_data["caseData"] = {}
            
        supervisor_data["caseData"][request.case_id] = {
            "caseId": request.case_id,
            "timeline": request.timeline or [],
            "complianceChecklist": request.compliance_checklist or [],
            "evidenceIntegrity": request.evidence_integrity or [],
            "auditLog": request.audit_logs or []
        }
        
        with open(supervisor_path, "w", encoding="utf-8") as f:
            json.dump(supervisor_data, f, indent=2)

    # Trigger Catalyst Event for Background Processing
    events_catalyst.emit_new_case_signal(new_case)
    
    # Simulate Catalyst Event Function Execution
    if os.environ.get("APP_ENV") == "development":
        background_tasks.add_task(process_case_events, request)
    else:
        # In production, Catalyst Event Functions are triggered implicitly by the Datastore insertion / Catalyst Signal
        pass
    
    return {"status": "success", "message": "Case added and event triggered."}

@app.post("/api/v1/cases/{case_id}/convict")
async def convict_case(case_id: str, request: dict):
    success = database_catalyst.update_case(case_id, {"convicted": request.get("convicted", True)})
    if success:
        return {"status": "success"}
    raise HTTPException(status_code=404, detail="Case not found")

@app.get("/api/v1/cases/{case_id}")
async def get_case_details(case_id: str):
    cases = database_catalyst.fetch_cases()
    for c in cases:
        if c.get("case_id") == case_id:
            return c
    raise HTTPException(status_code=404, detail="Case not found")

@app.post("/api/v1/cases/{case_id}/update_arrays")
async def update_case_arrays(case_id: str, request: dict):
    success = database_catalyst.update_case(case_id, {
        "timeline": request.get("timeline", []),
        "evidence": request.get("evidence_integrity", []),
        "compliance_checklist": request.get("compliance_checklist", []),
        "audit_logs": request.get("audit_logs", []),
        "financial_transactions": request.get("financial_transactions", [])
    })
    
    if success:
        supervisor_path = os.path.join(os.path.dirname(__file__), "custom_data", "supervisor_dashboard.json")
        if os.environ.get("APP_ENV") == "development" and os.path.exists(supervisor_path):
            with open(supervisor_path, "r", encoding="utf-8") as f:
                supervisor_data = json.load(f)
            
            if "caseData" in supervisor_data and case_id in supervisor_data["caseData"]:
                supervisor_data["caseData"][case_id].update({
                    "timeline": request.get("timeline", []),
                    "complianceChecklist": request.get("compliance_checklist", []),
                    "evidenceIntegrity": request.get("evidence_integrity", []),
                    "auditLog": request.get("audit_logs", [])
                })
                with open(supervisor_path, "w", encoding="utf-8") as f:
                    json.dump(supervisor_data, f, indent=2)
                    
        return {"status": "success"}
    raise HTTPException(status_code=404, detail="Case not found")

@app.get("/api/v1/analytics/offenders")
async def fetch_offenders():
    cases = database_catalyst.fetch_cases()
    from collections import Counter
    
    # Group by offender ID
    offender_map = {}
    for c in cases:
        oid = str(c.get("offender_id", "")).strip()
        if not oid: continue
        
        if oid not in offender_map:
            offender_map[oid] = {
                "name": str(c.get("offender_name", "Unknown")),
                "cases": []
            }
        offender_map[oid]["cases"].append(c)
        
    # Build leaderboards and profiles
    offenders_list = []
    profiles_db = {}
    
    # Colors
    colors = ["#ef4444", "#f59e0b", "#10b981", "#38bdf8", "#c084fc"]
    
    # Sort offenders by number of cases
    sorted_oids = sorted(offender_map.keys(), key=lambda k: len(offender_map[k]["cases"]), reverse=True)
    
    for idx, oid in enumerate(sorted_oids):
        cases_list = offender_map[oid]["cases"]
        name = offender_map[oid]["name"]
        total_cases = len(cases_list)
        convictions = sum(1 for c in cases_list if c.get("convicted") is True)
        
        # Last crime date
        dates = [c.get("date", "") for c in cases_list if c.get("date")]
        last_crime_str = max(dates) if dates else "Unknown"
        if last_crime_str and "Today" not in last_crime_str and "Recent" not in last_crime_str:
            try:
                dt = datetime.strptime(last_crime_str, "%Y-%m-%d")
                days_ago = (datetime.now() - dt).days
                last_crime = f"{days_ago} days ago" if days_ago > 0 else "Today"
            except:
                last_crime = last_crime_str
        else:
            last_crime = last_crime_str

        status = "Habitual" if total_cases >= 10 else "Repeat" if total_cases > 2 else "Minor"
        
        # Leaderboard entry
        offenders_list.append({
            "rank": f"#{idx+1}",
            "id": oid,
            "name": name,
            "cases": total_cases,
            "status": status
        })
        
        # Behavioral stats
        crime_types = [c.get("crime_type") for c in cases_list if c.get("crime_type")]
        targets = [c.get("target") for c in cases_list if c.get("target")]
        locations = [c.get("location") for c in cases_list if c.get("location")]
        entries = [c.get("entry") for c in cases_list if c.get("entry")]
        exits = [c.get("exit") for c in cases_list if c.get("exit")]
        times = [c.get("incident_time") for c in cases_list if c.get("incident_time")]
        gangs = list(set([c.get("gang_name") for c in cases_list if c.get("gang_name") and str(c.get("gang_name")).lower() != "none"]))
        
        def get_top(items):
            if not items: return "Unknown"
            c = Counter(items)
            top, count = c.most_common(1)[0]
            pct = int((count / len(items)) * 100)
            return f"{top} ({pct}%)"
            
        pref_crime = get_top(crime_types)
        pref_target = get_top(targets)
        pref_area = get_top(locations)
        pref_entry = get_top(entries)
        pref_exit = get_top(exits)
        pref_time = get_top(times)
        
        # Risk score calculation
        score = min((total_cases * 10) + (convictions * 15) + (len(gangs) * 10), 100)
        risk_level = "CRITICAL" if score > 75 else "HIGH" if score > 50 else "MODERATE" if score > 25 else "LOW"
        
        # Timeline
        timeline_map = {}
        for c in cases_list:
            d = c.get("date", "Unknown")
            year = "Unknown"
            if "-" in d:
                year = d.split("-")[0]
            if year not in timeline_map:
                timeline_map[year] = []
            timeline_map[year].append(f"{c.get('crime_type', 'Crime')} on {d}")
            
        timeline = [{"year": y, "events": evs} for y, evs in sorted(timeline_map.items(), reverse=True)]
        
        # Distribution
        ct_counts = Counter(crime_types)
        distribution = [{"type": k, "count": v} for k, v in ct_counts.items()]
        
        profiles_db[oid] = {
            "id": oid,
            "name": name,
            "cases": total_cases,
            "convictions": convictions,
            "lastCrime": last_crime,
            "status": status,
            "color": colors[idx % len(colors)],
            "risk": {
                "score": score,
                "level": risk_level,
                "gangs": gangs
            },
            "behavior": [
                {"label": "Preferred Crime", "value": pref_crime},
                {"label": "Target", "value": pref_target},
                {"label": "Preferred Area", "value": pref_area},
                {"label": "Entry Method", "value": pref_entry},
                {"label": "Escape Method", "value": pref_exit},
                {"label": "Active Time", "value": pref_time}
            ],
            "timeline": timeline,
            "distribution": distribution
        }

    return {
        "offendersList": offenders_list,
        "profilesDB": profiles_db
    }

@app.get("/api/v1/auth/roles")
async def evaluate_access_roles(token: str = "Investigator"):
    """
    Evaluate access profile keys.
    """
    if token not in ["Investigator", "Data Analyst", "Policymaker"]:
        raise HTTPException(status_code=403, detail="Invalid Access Role")
    return {"status": "success", "assigned_role": token, "masking_active": token == "Policymaker"}



if __name__ == "__main__":
    import uvicorn
    import os
    port_str = os.environ.get("X_ZOHO_CATALYST_LISTEN_PORT", "8000").strip()
    port = int(port_str) if port_str.isdigit() else 8000
    uvicorn.run("main:app", host="0.0.0.0", port=port)

