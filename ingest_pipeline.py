import pandas as pd
import glob
import json

# Target all matching month review files
files = glob.glob("CRIME_REVIEW_FOR_THE_MONTH_OF_*.csv")

all_records = []

# Mapping dictionary to fix data structural anomalies across months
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
    # Extract the reporting month name systematically from the file name
    month_name = file.split("_")[-2].upper()
    
    # Read raw CSV
    df = pd.read_csv(file)
    
    # Prune trailing unmapped "Unnamed" column slots present in the data structures
    df = df.loc[:, ~df.columns.str.contains('^Unnamed')]
    
    # Apply global column mapping conventions
    df = df.rename(columns=column_mapping)
    
    # Filter to isolate target analytics fields and drop empty spacing rows
    target_cols = list(set(column_mapping.values()))
    df = df[[c for c in target_cols if c in df.columns]].dropna(subset=['major_heads'])
    
    # Cast count tracking variables safely to clean operational integers
    metric_fields = ['ytd_count', 'prev_year_month_count', 'prev_month_count', 'current_month_count']
    for field in metric_fields:
        if field in df.columns:
            df[field] = pd.to_numeric(df[field], errors='coerce').fillna(0).astype(int)
            
    # Inject spatial-temporal context anchors
    df['reporting_month'] = month_name
    df['reporting_year'] = 2025
    
    all_records.extend(df.to_dict(orient='records'))

# Export the text payload in a clean text layout for prompt compatibility
# Splitting down to a dense operational matrix (first 100 rows per month to preserve window sizes)
with open("antigravity_ingest_payload.txt", "w") as f:
    json.dump(all_records[:350], f, indent=2)

print("Ingestion file generated! Open 'antigravity_ingest_payload.txt' and copy its entire content.")
