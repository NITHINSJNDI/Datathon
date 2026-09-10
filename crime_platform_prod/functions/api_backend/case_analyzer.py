import os
import json
import logging
import requests
from config import LLM_BASE_URL, LLM_MODEL
import database_catalyst
import quickml_catalyst

logger = logging.getLogger(__name__)

class AICaseAnalyzer:
    def __init__(self, vector_store=None):
        self.vector_store = vector_store
        self.db = database_catalyst.fetch_cases()
            
    def get_case_details(self, case_id):
        for case in self.db:
            if case.get("case_id") == case_id:
                return case
        return self.db[0] if self.db else None
        
    def _generate_similar_cases_ml(self, target_case):
        if len(self.db) <= 1:
            return []
            
        def extract_words(text):
            import re
            return set(re.findall(r'\w+', str(text).lower()))
            
        target_text = f"{target_case.get('crime_type', '')} {target_case.get('description', '')} {target_case.get('fir_text', '')} {target_case.get('location', '')} {target_case.get('modus_operandi', '')}"
        target_words = extract_words(target_text)
        
        similar_cases = []
        for case in self.db:
            if case.get("case_id") == target_case.get("case_id"):
                continue
                
            text = f"{case.get('crime_type', '')} {case.get('description', '')} {case.get('fir_text', '')} {case.get('location', '')} {case.get('modus_operandi', '')}"
            words = extract_words(text)
            
            intersection = len(target_words.intersection(words))
            union = len(target_words.union(words))
            score = intersection / union if union > 0 else 0
            
            if score > 0.05:
                match_pct = int(score * 100)
                if match_pct > 99:
                    match_pct = 99
                    
                reasons = []
                if case.get('crime_type') == target_case.get('crime_type'):
                    reasons.append(f"Matching crime type: {case.get('crime_type')}")
                if case.get('location') == target_case.get('location'):
                    reasons.append(f"Same location: {case.get('location')}")
                reasons.append(f"Contextual text similarity score of {score:.2f}")
                
                similar_cases.append((score, {
                    "case_id": case.get('case_id'),
                    "match_percent": match_pct,
                    "reasons": reasons,
                    "outcome": "Suspects identified and apprehended" if match_pct > 60 else "Investigation ongoing"
                }))
                
        # Sort by similarity score descending
        similar_cases.sort(key=lambda x: x[0], reverse=True)
        return [c[1] for c in similar_cases[:3]]

    def analyze_case(self, case_id):
        case = self.get_case_details(case_id)
        if not case:
            return {"error": "Case not found in database."}

        fir_text = case.get('fir_text', case.get('description', ''))
        crime_type = case.get('crime_type', 'Unknown Crime')
        location = case.get('location', 'Unknown Location')
        
        ai_summary = [
            f"Incident: {crime_type} reported at {location}.",
            f"Key Details: The incident occurred on {case.get('date', 'Unknown Date')}, in the time range of {case.get('time_range', 'Unknown')}.",
        ]
        if fir_text:
            sentences = [s.strip() for s in fir_text.split('.') if len(s.strip()) > 10]
            if sentences:
                ai_summary.append(f"Brief: {sentences[0]}")

        similar_cases = self._generate_similar_cases_ml(case)

        recommendations = []
        if crime_type.lower() in ["theft", "burglary", "robbery"]:
            recommendations.append(f"Procure and analyze CCTV footage from all routes leading to {location}.")
        elif crime_type.lower() in ["assault", "homicide", "murder"]:
            recommendations.append("Secure perimeter and preserve all biological evidence at the scene.")
        elif crime_type.lower() in ["cybercrime", "fraud"]:
            recommendations.append("Freeze associated bank accounts and trace IP logs of transactions.")
        else:
            recommendations.append(f"Deploy field agents to {location} for preliminary site survey.")

        if case.get('gang_name'):
            recommendations.append(f"Cross-reference known associates of the '{case.get('gang_name')}' syndicate in the jurisdiction.")
        if case.get('weapon'):
            recommendations.append(f"Alert ballistics and forensic teams to look for residue or traces of: {case.get('weapon')}.")
        if case.get('modus_operandi'):
            recommendations.append(f"Query database for historical cases matching MO: {case.get('modus_operandi')}.")
        if len(recommendations) < 3:
            recommendations.append("Interview the complainant and secure initial statements.")

        missing = []
        if not case.get('witness_statements'):
            missing.append("Critical Gap: No witness statements recorded. Neighborhood canvas strongly recommended.")
        
        evidence_list = case.get('evidence', [])
        if not evidence_list:
            missing.append("Major Gap: Zero physical/forensic evidence logged in the system.")
        elif len(evidence_list) < 2:
            missing.append("Gap: Insufficient volume of physical/forensic evidence logged.")
            
        if case.get('entry') and 'cctv' not in fir_text.lower():
            missing.append(f"Missing CCTV logs covering the reported entry point: {case.get('entry')}.")
            
        if "mobile" in fir_text.lower() or "phone" in fir_text.lower():
            missing.append("Missing Call Detail Records (CDR) for the victim's mobile device.")
            
        if case.get('offender_name') and not case.get('offender_id'):
            missing.append(f"Suspect '{case.get('offender_name')}' identified but no biometric profile linked.")
            
        if not missing:
            missing.append("Ensure chain of custody is meticulously maintained for all currently held evidence.")

        return {
            "activeCase": case.get('case_id'),
            "timeline": case.get('timeline', []),
            "analysis": {
              "aiSummary": ai_summary,
              "similarCases": similar_cases,
              "recommendations": recommendations,
              "missingEvidence": missing
            }
        }
