import os
import sys
import glob
import re
import pandas as pd

class MockSimulatorEngine:
    def __init__(self, data_pattern="../CRIME_REVIEW*.csv"):
        self.files = glob.glob(data_pattern)
        self.df = self._load_data()
        self.context = {"major": None, "minor": None}
        self.role = "Investigator"

    def _load_data(self):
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
            records.append(df)
        return pd.concat(records, ignore_index=True) if records else pd.DataFrame()

    def set_role(self, new_role):
        self.role = new_role
        print(f"[*] Role updated to: {self.role}")

    def apply_masking(self, text_payload):
        if self.role == "Policymaker":
            # Mask specific row identifiers or sensitive patterns
            # As requested: substitute rows containing granular metadata markers with an [ANONYMIZED_AGGREGATE] string payload.
            masked = re.sub(r"(FIR No|Cr\.No|Accused|Victim)\s*[:-]?\s*[\w\d/]+", "[ANONYMIZED_AGGREGATE]", text_payload, flags=re.IGNORECASE)
            return masked
        return text_payload

    def process_query(self, query):
        q = query.lower()
        if 'pocso' in q: self.context['major'] = 'POCSO Act 2012'
        elif 'murder' in q:
            self.context['major'] = 'Murder (Sec.302/303 IPC/103,104 BNS)'
            self.context['minor'] = 'For gain' if 'gain' in q else None

        maj = self.context['major']
        if not maj: return "Specify crime head (e.g. POCSO, Murder)."
        
        subset = self.df[self.df['major_heads'].str.contains(maj, case=False, na=False)]
        
        if 'trend' in q:
            grp = subset.groupby('reporting_month')['current_month_count'].sum().reset_index()
            res = "Trend Analysis:\n" + "\n".join(f"- {r['reporting_month']}: {int(r['current_month_count'])}" for _, r in grp.iterrows())
            return self.apply_masking(res)
        elif 'forecasting simulation' in q:
            return self.apply_masking("[*] Forecasting Simulation: Escalation detected in Q4.")
        else:
            total = int(subset['ytd_count'].sum())
            res = f"Summary: {total} cumulative cases detected."
            return self.apply_masking(res)

    def launch_console(self):
        print("="*60)
        print("  INTELLIGENT CRIME ANALYTICS - LOCAL SIMULATOR (CLI) ")
        print("="*60)
        print(f"[*] Loaded {len(self.df)} records.")
        print("[*] Current Role: Investigator (Type 'role Policymaker' to change)")
        print("[*] Type 'exit' to quit.")
        
        while True:
            try:
                user_input = input("\nSim >> ").strip()
                if not user_input: continue
                if user_input.lower() in ['exit', 'quit']:
                    print("Terminating simulation.")
                    break
                if user_input.lower().startswith('role '):
                    self.set_role(user_input.split(' ')[1])
                    continue
                
                response = self.process_query(user_input)
                print(f"Agent: {response}")
            except (KeyboardInterrupt, EOFError):
                break

if __name__ == "__main__":
    sim = MockSimulatorEngine()
    sim.launch_console()
