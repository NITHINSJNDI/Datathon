import sys
sys.path.append(r'c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend')
from vector_store import UnifiedVectorStore
import pandas as pd
import json

df = pd.DataFrame()
store = UnifiedVectorStore(df=df, custom_data_dir=r'c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend\custom_data')
res = store.search("HOW MANY CRIMES DOES OFF-2026-7458 DID")
print("SEARCH RESULT LENGTH:", len(res))
print("SEARCH RESULT TEXT:", res[:500])
