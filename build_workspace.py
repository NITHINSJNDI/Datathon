import os
import subprocess
import sys

workspace = "crime_platform_prod"

def create_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content.strip() + "\n")
    print(f"Created: {path}")

# docker-compose.yml
create_file(f"{workspace}/docker-compose.yml", r'''
version: '3.8'
services:
  web-ui:
    image: node:18-alpine
    working_dir: /app
    volumes:
      - ./frontend:/app
    command: sh -c "npm install && npm start"
    ports:
      - "3000:3000"
  api-backend:
    image: python:3.10-slim
    working_dir: /app
    volumes:
      - ./backend:/app
    command: sh -c "pip install fastapi uvicorn pandas pydantic && uvicorn main:app --host 0.0.0.0 --port 8000"
    ports:
      - "8000:8000"
''')

# config.py
create_file(f"{workspace}/backend/config.py", r'''
import os
DB_URL = os.getenv("DB_URL", "postgresql://admin:securepassword123@db-relational:5432/crime_db")
VECTOR_URL = os.getenv("VECTOR_URL", "http://vector-db:19530")
REDIS_URL = os.getenv("REDIS_URL", "redis://cache-memory:6379/0")
''')

# pipeline.py
create_file(f"{workspace}/backend/pipeline.py", r'''
import pandas as pd
import glob
import re
class DataIngestor:
    def __init__(self, pattern="../CRIME_REVIEW*.csv"):
        self.files = glob.glob(pattern)
        self.df = self.clean()
    def clean(self):
        records = []
        mapping = {
            'Heads Crime': 'heads_of_crime', 'Heads of Crime': 'heads_of_crime',
            'Major Heads': 'major_heads', 'Minor Heads': 'minor_heads',
            'During the current year upto the end of month under review': 'ytd_count',
            'During the corresponding month of previous year': 'prev_year_month_count',
            'During the previous month': 'prev_month_count', 'During the current month': 'current_month_count'
        }
        for f in self.files:
            m = re.search(r'MONTH_OF_([A-Z]+)', f.upper())
            m_name = m.group(1) if m else 'UNKNOWN'
            df = pd.read_csv(f)
            df = df.loc[:, ~df.columns.str.contains('^Unnamed')]
            df = df.rename(columns=mapping)
            t_cols = list(set(mapping.values()))
            a_cols = [c for c in t_cols if c in df.columns]
            df = df[a_cols].dropna(subset=['major_heads'])
            for fld in ['ytd_count', 'prev_year_month_count', 'prev_month_count', 'current_month_count']:
                if fld in df.columns:
                    df[fld] = pd.to_numeric(df[fld], errors='coerce').fillna(0).astype(int)
            df['reporting_month'] = m_name
            df['reporting_year'] = 2025
            mo = {'SEPTEMBER': 9, 'OCTOBER': 10, 'NOVEMBER': 11, 'DECEMBER': 12}
            df['month_index'] = df['reporting_month'].map(mo).fillna(0).astype(int)
            records.append(df)
        return pd.concat(records, ignore_index=True) if records else pd.DataFrame()
''')

# router_agent.py
create_file(f"{workspace}/backend/router_agent.py", r'''
class RouterAgent:
    def __init__(self, df):
        self.df = df
        self.context = {"major": None, "minor": None}
    def route(self, query):
        q = query.lower()
        if 'pocso' in q: self.context['major'] = 'POCSO Act 2012'
        elif 'murder' in q:
            self.context['major'] = 'Murder (Sec.302/303 IPC/103,104 BNS)'
            self.context['minor'] = 'For gain' if 'gain' in q else None
        
        maj, min_ = self.context['major'], self.context['minor']
        if not maj: return "Specify crime head (POCSO, Murder)."
        
        subset = self.df[self.df['major_heads'].str.contains(maj, case=False, na=False)]
        if min_: subset = subset[subset['minor_heads'].str.contains(min_, case=False, na=False)]
        
        if 'trend' in q:
            grp = subset.groupby('reporting_month')['current_month_count'].sum().reset_index()
            return "Trend Data:\n" + "\n".join(f"- {r['reporting_month']}: {int(r['current_month_count'])}" for _, r in grp.iterrows())
        else:
            dec = subset[subset['reporting_month'] == 'DECEMBER']
            return f"Summary (Dec): {int(dec['current_month_count'].sum())} cases"
''')

# analytics.py
create_file(f"{workspace}/backend/analytics.py", r'''
def compute_mom_shift(current, prev):
    if prev == 0: return 0.0
    return round(((current - prev) / prev) * 100, 2)
def calculate_risk_score(ytd):
    if ytd > 100: return 'HIGH'
    if ytd > 50: return 'MEDIUM'
    return 'LOW'
''')

# main.py
create_file(f"{workspace}/backend/main.py", r'''
from fastapi import FastAPI
from pydantic import BaseModel
from pipeline import DataIngestor
from router_agent import RouterAgent
import re
app = FastAPI()
ingestor = DataIngestor()
agent = RouterAgent(ingestor.df)

class ChatReq(BaseModel):
    query: str
    role: str = "Investigator"

def redact(text, role):
    if role == "Policymaker":
        return re.sub(r"(FIR No)\s*\d+/\d+", r"\1: [REDACTED]", text, flags=re.IGNORECASE)
    return text

@app.post("/api/v1/chat")
def chat(req: ChatReq):
    ans = agent.route(req.query)
    return {"response": redact(ans, req.role)}

@app.get("/api/v1/analytics/trends")
def trends():
    return {"status": "ok"}

@app.post("/api/v1/auth/roles")
def roles():
    return {"role": "Investigator"}
''')

# package.json
create_file(f"{workspace}/frontend/package.json", r'''
{
  "name": "frontend",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.2.0", "react-dom": "^18.2.0",
    "jspdf": "^2.5.1", "html2canvas": "^1.4.1"
  }
}
''')

# App.js
create_file(f"{workspace}/frontend/src/App.js", r'''
import React from 'react';
import ChatConsole from './components/ChatConsole';
import HotspotMap from './components/HotspotMap';
import NetworkGraph from './components/NetworkGraph';
export default function App() {
  return <div><ChatConsole /><HotspotMap /><NetworkGraph /></div>;
}
''')

# ChatConsole.js
create_file(f"{workspace}/frontend/src/components/ChatConsole.js", r'''
import React, { useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
export default function ChatConsole() {
  const ref = useRef(null);
  const exp = async () => {
    const c = await html2canvas(ref.current);
    const p = new jsPDF();
    p.addImage(c.toDataURL('image/png'), 'PNG', 0, 0);
    p.save('export.pdf');
  };
  return <div ref={ref}>Chat <button onClick={exp}>Export</button></div>;
}
''')

# HotspotMap.js
create_file(f"{workspace}/frontend/src/components/HotspotMap.js", r'''
import React from 'react';
export default function HotspotMap() { return <div>Leaflet Placeholder</div>; }
''')

# NetworkGraph.js
create_file(f"{workspace}/frontend/src/components/NetworkGraph.js", r'''
import React from 'react';
export default function NetworkGraph() { return <div>Cytoscape Placeholder</div>; }
''')

print("Compiling backend components...")
for f in ["main.py", "config.py", "pipeline.py", "router_agent.py", "analytics.py"]:
    subprocess.run([sys.executable, "-m", "py_compile", f"{workspace}/backend/{f}"], check=True)

print("Backend syntax verification passed.")
print("\nFinal Provisioned Workspace Structure:")
subprocess.run(["tree", "/F", workspace], shell=True)
