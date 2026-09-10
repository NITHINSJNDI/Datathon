import pandas as pd
import glob
import re
import sys

class DataIngestor:
    """
    Handles robust, zero-hallucination parsing of Karnataka Monthly Crime Review CSVs.
    Strictly maps column anomalies and eliminates trailing corruption.
    """
    def __init__(self, file_pattern="*CRIME_REVIEW*.csv"):
        self.file_pattern = file_pattern
        self.df = self._load_and_clean_data()

    def _load_and_clean_data(self):
        # Targeting exact structural files specified in constraints
        files = glob.glob(self.file_pattern)
        if not files:
            print(f"[!] Warning: No files found matching {self.file_pattern}")
            return pd.DataFrame()

        all_records = []
        
        # Strict mapping rules resolving formatting variances across Sept-Dec files
        column_mapping = {
            'Heads Crime': 'heads_of_crime',
            'Heads of Crime': 'heads_of_crime',
            'Major Heads': 'major_heads',
            'Minor Heads': 'minor_heads',
            'During the current year upto the end of month under review': 'ytd_count',
            'During the corresponding month of previous year': 'prev_year_month_count',
            'During the previous month': 'prev_month_count',
            'During the current month': 'current_month_count'
        }

        for file in files:
            # Extract month identifier natively from filename string
            month_match = re.search(r'MONTH_OF_([A-Z]+)_', file.upper())
            if not month_match:
                # Fallback if the user renamed the file, e.g., MONTH_OF_SEPTEMBER.csv
                month_match = re.search(r'MONTH_OF_([A-Z]+)', file.upper())
            
            month_name = month_match.group(1) if month_match else 'UNKNOWN'

            df = pd.read_csv(file)
            
            # Prune trailing unmapped "Unnamed" columns safely
            df = df.loc[:, ~df.columns.str.contains('^Unnamed')]
            
            # Unify disparate header names under a single index
            df = df.rename(columns=column_mapping)
            
            # Ensure strict existence of operational columns
            target_cols = list(set(column_mapping.values()))
            available_cols = [c for c in target_cols if c in df.columns]
            df = df[available_cols].dropna(subset=['major_heads'])
            
            # Transform aggregate metrics to operational integers
            metric_fields = ['ytd_count', 'prev_year_month_count', 'prev_month_count', 'current_month_count']
            for field in metric_fields:
                if field in df.columns:
                    df[field] = pd.to_numeric(df[field], errors='coerce').fillna(0).astype(int)
                    
            # Inject temporal anchors
            df['reporting_month'] = month_name
            df['reporting_year'] = 2025
            
            # Map chronology for accurate time-series aggregations
            month_order = {'SEPTEMBER': 9, 'OCTOBER': 10, 'NOVEMBER': 11, 'DECEMBER': 12}
            df['month_index'] = df['reporting_month'].map(month_order).fillna(0).astype(int)
            
            all_records.append(df)
            
        if all_records:
            final_df = pd.concat(all_records, ignore_index=True)
            return final_df.sort_values(by=['month_index', 'major_heads'])
        return pd.DataFrame()


class ConversationalEngine:
    """
    Stateful conversational router. Tracks previous entities to resolve 
    complex multi-turn queries like 'show me the trend evaluation'.
    """
    def __init__(self, data_df):
        self.df = data_df
        # Internal memory dictionary tracking multi-turn query state
        self.context = {
            "current_major_head": None,
            "current_minor_head": None
        }

    def process_query(self, query):
        query_lower = query.lower()
        
        # Determine intent: Macro Summary vs Trend Calculation
        is_trend_query = any(word in query_lower for word in ['trend', 'evaluation', 'change', 'increase', 'decrease', 'mom'])
        
        # Entity Recognition & State Mutation
        if 'pocso' in query_lower:
            self.context['current_major_head'] = 'POCSO Act 2012'
            self.context['current_minor_head'] = None
        elif 'murder' in query_lower:
            self.context['current_major_head'] = 'Murder (Sec.302/303 IPC/103,104 BNS)'
            if 'gain' in query_lower:
                self.context['current_minor_head'] = 'For gain'
            else:
                self.context['current_minor_head'] = None
            
        major_head = self.context['current_major_head']
        minor_head = self.context['current_minor_head']
        
        if not major_head:
            return "❌ I need a specific crime head (e.g., POCSO, Murder) to query the database matrix."
            
        if is_trend_query:
            return self._calculate_trend(major_head, minor_head)
        else:
            return self._generate_summary(major_head, minor_head)

    def _calculate_trend(self, major_head, minor_head):
        # Filter based on active context state
        subset = self.df[self.df['major_heads'].str.contains(major_head, case=False, na=False, regex=False)]
        
        if minor_head:
            subset = subset[subset['minor_heads'].str.contains(minor_head, case=False, na=False, regex=False)]
            
        if subset.empty:
            return f"❌ No trend data found in active matrices for {major_head}."
            
        # Group by temporal index to compute exact counts per month
        trend_data = subset.groupby(['month_index', 'reporting_month'])['current_month_count'].sum().reset_index()
        trend_data = trend_data.sort_values('month_index')
        
        focus_title = f"{major_head}" + (f" ({minor_head})" if minor_head else "")
        response = f"📈 **Trend Evaluation for {focus_title} (2025):**\n"
        
        prev_count = None
        for _, row in trend_data.iterrows():
            month = row['reporting_month']
            count = int(row['current_month_count'])
            
            # Dynamic Month-over-Month calculation
            if prev_count is not None and prev_count > 0:
                mom_pct = ((count - prev_count) / prev_count) * 100
                trend_symbol = "🔺" if mom_pct > 0 else ("🔻" if mom_pct < 0 else "➖")
                response += f"- **{month}**: {count} cases ({trend_symbol} {mom_pct:+.2f}% MoM)\n"
            else:
                response += f"- **{month}**: {count} cases (Baseline)\n"
                
            prev_count = count
            
        return response

    def _generate_summary(self, major_head, minor_head):
        # Isolate target snapshot (December) for macro aggregations
        subset = self.df[
            (self.df['major_heads'].str.contains(major_head, case=False, na=False, regex=False)) & 
            (self.df['reporting_month'] == 'DECEMBER')
        ]
        
        if minor_head:
            subset = subset[subset['minor_heads'].str.contains(minor_head, case=False, na=False, regex=False)]
                         
        if subset.empty:
            return f"❌ No summary data found for {major_head}."
            
        total_ytd = int(subset['ytd_count'].sum())
        dec_cases = int(subset['current_month_count'].sum())
        
        focus_title = f"{major_head}" + (f" ({minor_head})" if minor_head else "")
        response = f"📊 **Macro Summary for {focus_title} (As of Dec 2025):**\n"
        response += f"- **Year-To-Date (YTD):** {total_ytd} cases\n"
        response += f"- **December Incidents:** {dec_cases} cases\n"
        response += "\n*Say 'show me the trend evaluation' to view month-over-month shifts dynamically based on this context.*"
        
        return response


if __name__ == "__main__":
    print("[*] Initializing Phase 6 Data Ingestor...")
    ingestor = DataIngestor(file_pattern="*CRIME_REVIEW_FOR_THE_MONTH_OF_*.csv")
    
    if ingestor.df.empty:
        print("[!] Execution Aborted: No valid structural CSV files found in the active directory.")
        sys.exit(1)
        
    print(f"[*] Memory Load Complete. {len(ingestor.df)} exact rows parsed and mapped.")
    print("[*] Instantiating Stateful Conversational Routing Engine...")
    engine = ConversationalEngine(ingestor.df)
    
    print("-" * 65)
    print(" 🚀 INTELLIGENT CRIME ANALYTICS TERMINAL (STATEFUL MODE) ")
    print(" Type 'exit' to quit. Try asking for 'POCSO' and then 'trend'")
    print("-" * 65)
    
    while True:
        try:
            user_input = input("\nUser >> ").strip()
            if not user_input: continue
            if user_input.lower() in ['exit', 'quit', 'q']:
                print("Terminating Engine...")
                break
            
            output = engine.process_query(user_input)
            print(f"\nAgent:\n{output}")
        except (KeyboardInterrupt, EOFError):
            print("\nTerminating Engine...")
            break
