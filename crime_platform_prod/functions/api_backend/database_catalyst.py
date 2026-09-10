import os
import json
import zcatalyst_sdk
import logging

def get_catalyst_app():
    try:
        app = zcatalyst_sdk.initialize()
        return app
    except Exception as e:
        logging.info(f"Catalyst SDK not initialized (Running locally without Catalyst env): {e}")
        return None

def fetch_cases():
    app = get_catalyst_app()
    if app:
        try:
            datastore = app.datastore()
            cases_rows = datastore.table('Cases').get_all_rows()
            cases = []
            for row in cases_rows:
                cases.append({
                    "case_id": row.get('case_id'),
                    "crime_type": row.get('crime_type'),
                    "location": row.get('location'),
                    "date": row.get('date'),
                    "time_range": row.get('time_range'),
                    "description": row.get('description'),
                    "modus_operandi": row.get('modus_operandi'),
                    "gang_name": row.get('gang_name')
                })
            return cases
        except Exception as e:
            logging.error(f"Error fetching from Catalyst Data Store: {e}")
            pass
            
    # Fallback to local JSON
    logging.warning("Catalyst Data Store unavailable or table missing. Using local JSON fallback in production.")
    cases_db_path = os.path.join(os.path.dirname(__file__), "custom_data", "cases_db.json")
    if os.path.exists(cases_db_path):
        with open(cases_db_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

def insert_case(case_data: dict):
    app = get_catalyst_app()
    if app:
        try:
            datastore = app.datastore()
            row_data = {
                "case_id": case_data.get("case_id"),
                "crime_type": case_data.get("crime_type"),
                "location": case_data.get("location"),
                "date": case_data.get("date", "Today"),
                "time_range": case_data.get("time_range", "All Time"),
                "description": case_data.get("fir_text", ""),
                "modus_operandi": case_data.get("modus_operandi", ""),
                "gang_name": case_data.get("gang_name", "")
            }
            datastore.table('Cases').insert_row(row_data)
        except Exception as e:
            logging.error(f"Error inserting into Catalyst Data Store Cases: {e}")
            
    # Fallback to local JSON
    cases_db_path = os.path.join(os.path.dirname(__file__), "custom_data", "cases_db.json")
    cases = []
    if os.path.exists(cases_db_path):
        with open(cases_db_path, "r", encoding="utf-8") as f:
            cases = json.load(f)
    cases.append(case_data)
    with open(cases_db_path, "w", encoding="utf-8") as f:
        json.dump(cases, f, indent=2)

def update_case(case_id: str, updates: dict) -> bool:
    cases_db_path = os.path.join(os.path.dirname(__file__), "custom_data", "cases_db.json")
    if not os.path.exists(cases_db_path):
        return False
        
    with open(cases_db_path, "r", encoding="utf-8") as f:
        cases = json.load(f)
        
    updated = False
    for case in cases:
        if case.get("case_id") == case_id:
            case.update(updates)
            updated = True
            break
            
    if updated:
        with open(cases_db_path, "w", encoding="utf-8") as f:
            json.dump(cases, f, indent=2)
            
    # Also attempt Catalyst update if applicable
    app = get_catalyst_app()
    if app:
        try:
            datastore = app.datastore()
            # This is a naive implementation; actual Catalyst update would require rowid
            # But we fallback nicely to JSON anyway
            pass
        except Exception as e:
            logging.error(f"Error updating Catalyst Data Store Cases: {e}")
            
    return updated

def fetch_hotspots_data():
    app = get_catalyst_app()
    if app:
        try:
            datastore = app.datastore()
            rows = datastore.table('Hotspots').get_all_rows()
            crimes = []
            for row in rows:
                crimes.append({
                    "id": row.get("case_id"),
                    "offender_id": row.get("offender_id"),
                    "type": row.get("type"),
                    "lat": float(row.get("lat") or 0),
                    "lng": float(row.get("lng") or 0)
                })
            return {"crimes": crimes, "emergingClusters": []}
        except Exception as e:
            logging.error(f"Error fetching Hotspots from Catalyst Data Store: {e}")
            pass
            
    # Fallback
    filepath = os.path.join(os.path.dirname(__file__), "custom_data", "hotspot_map.json")
    if os.path.exists(filepath):
        with open(filepath, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}

def insert_hotspot(hotspot_data: dict):
    app = get_catalyst_app()
    if app:
        try:
            datastore = app.datastore()
            row_data = {
                "case_id": hotspot_data.get("id"),
                "offender_id": hotspot_data.get("offender_id"),
                "lat": hotspot_data.get("lat"),
                "lng": hotspot_data.get("lng"),
                "type": hotspot_data.get("type")
            }
            datastore.table('Hotspots').insert_row(row_data)
        except Exception as e:
            logging.error(f"Error inserting into Catalyst Hotspots: {e}")
            
    # Fallback to local JSON
    filepath = os.path.join(os.path.dirname(__file__), "custom_data", "hotspot_map.json")
    if os.path.exists(filepath):
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                data = json.load(f)
            
            new_crime = {
                "id": hotspot_data.get("id"),
                "offender_id": hotspot_data.get("offender_id"),
                "name": f"New Case {hotspot_data.get('id')}",
                "lat": hotspot_data.get("lat"),
                "lng": hotspot_data.get("lng"),
                "type": hotspot_data.get("type"),
                "mo": hotspot_data.get("mo", "Unknown"),
                "date": hotspot_data.get("date", "Today"),
                "timeRange": hotspot_data.get("time_range", "All Time"),
                "location": hotspot_data.get("location", "Unknown")
            }
            data.setdefault("crimes", []).append(new_crime)
            
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            logging.error(f"Error appending to local hotspot_map.json: {e}")

def fetch_audit_logs():
    all_logs = []
    cases = fetch_cases()
    
    from datetime import datetime, timedelta
    now = datetime.now()
    
    def is_recent(date_str, time_range):
        if time_range == "Last 1 Week": return True
        if not date_str or date_str == "Today": return True
        try:
            if "-" in date_str and len(date_str) == 10 and date_str[:4].isdigit():
                d = datetime.strptime(date_str, "%Y-%m-%d")
                return (now - d).days <= 7
            elif "-" in date_str:
                d = datetime.strptime(date_str, "%d-%b-%Y")
                return (now - d).days <= 7
            elif len(date_str) <= 6:
                d = datetime.strptime(f"{date_str} {now.year}", "%d %b %Y")
                return (now - d).days <= 7
        except:
            pass
        return False

    for c in cases:
        # Filter: Only include cases from the past 1 week
        if not is_recent(c.get("date", ""), c.get("time_range", "")):
            continue
            
        case_logs = c.get("audit_logs", [])
        for log in case_logs:
            all_logs.append({
                "time": log.get("time", ""),
                "user": log.get("user", ""),
                "role": log.get("role", ""),
                "action": f"{log.get('action', '')} (Case: {c.get('case_id', 'Unknown')})",
                "masked": log.get("masked", False)
            })

    # If no dynamic logs are present, optionally load the mock fallback
    if os.environ.get("APP_ENV") != "development":
        return {"logs": all_logs}
    filepath = os.path.join(os.path.dirname(__file__), "custom_data", "audit_logs.json")
    if os.path.exists(filepath):
        with open(filepath, "r", encoding="utf-8") as f:
            data = json.load(f)
            # Add static logs at the end
            all_logs.extend(data.get("logs", []))
            
    return {"logs": all_logs}


def insert_audit_logs(logs_data: list):
    app = get_catalyst_app()
    if app:
        try:
            datastore = app.datastore()
            for log in logs_data:
                row_data = {
                    "time": log.get("time") or log.get("timestamp", "00:00:00"),
                    "user_entity": log.get("user") or log.get("user_entity", "Unknown"),
                    "role": log.get("role") or log.get("role_token", "Officer"),
                    "action": log.get("action") or log.get("system_action", "")
                }
                datastore.table('AuditLogs').insert_row(row_data)
        except Exception as e:
            logging.error(f"Error inserting into Catalyst AuditLogs: {e}")

def fetch_sensitive_data(case_id: str):
    app = get_catalyst_app()
    if app:
        try:
            datastore = app.datastore()
            # Fetch specific row using ZCQL or get_row, we simulate fetch via get_all_rows for simplicity
            rows = datastore.table('SensitiveCaseData').get_all_rows()
            for row in rows:
                if row.get("case_id") == case_id:
                    return {
                        "case_id": row.get("case_id"),
                        "victim_name": row.get("victim_name"),
                        "phone_number": row.get("phone_number"),
                        "address": row.get("address")
                    }
        except Exception as e:
            logging.error(f"Error fetching from Catalyst SensitiveCaseData: {e}")
            pass
            
    # Fallback to sqlite
    import sqlite3
    db_path = os.path.join(os.path.dirname(__file__), "secure_db.sqlite")
    if os.path.exists(db_path):
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        data = conn.execute("SELECT * FROM sensitive_case_data WHERE case_id = ?", (case_id,)).fetchone()
        conn.close()
        if data:
            return dict(data)
    return None

def insert_sensitive_data(case_id: str, victim_name: str, phone_number: str, address: str):
    app = get_catalyst_app()
    if app:
        try:
            datastore = app.datastore()
            row_data = {
                "case_id": case_id,
                "victim_name": victim_name,
                "phone_number": phone_number,
                "address": address
            }
            datastore.table('SensitiveCaseData').insert_row(row_data)
        except Exception as e:
            logging.error(f"Error inserting into Catalyst SensitiveCaseData: {e}")
            
    # Fallback to sqlite
    import sqlite3
    db_path = os.path.join(os.path.dirname(__file__), "secure_db.sqlite")
    if os.path.exists(db_path):
        try:
            conn = sqlite3.connect(db_path)
            conn.execute(
                '''INSERT INTO sensitive_case_data (case_id, victim_name, phone_number, address) 
                   VALUES (?, ?, ?, ?)''',
                (case_id, victim_name, phone_number, address)
            )
            conn.commit()
            conn.close()
        except Exception as e:
            logging.error(f"Error saving sensitive data to sqlite: {e}")

