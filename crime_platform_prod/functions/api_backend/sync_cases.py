import json
import requests
import os

backend_url = "http://localhost:8080/api/v1/cases/new"
custom_data_path = "c:\\Users\\NITHIN S J\\OneDrive\\Desktop\\datathon\\crime_platform_prod\\backend\\custom_data\\hotspot_map.json"

def sync_cases():
    with open(custom_data_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    crimes = data.get("crimes", [])
    for c in crimes:
        payload = {
            "case_id": f"FIR-{c['id']}",
            "crime_type": c['type'],
            "location": c['name'],
            "description": f"Incident of {c['type']} with MO: {c['mo']} occurred on {c['date']}.",
            "victim_name": "Classified Victim",
            "phone_number": "N/A",
            "address": f"Lat {c['lat']}, Lng {c['lng']}"
        }
        
        try:
            res = requests.post(backend_url, json=payload)
            if res.status_code == 200:
                print(f"Successfully synced {payload['case_id']}")
            else:
                print(f"Failed to sync {payload['case_id']}: {res.text}")
        except Exception as e:
            print(f"Error syncing {payload['case_id']}: {e}")

if __name__ == "__main__":
    sync_cases()
