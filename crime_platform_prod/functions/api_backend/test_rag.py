import sys
sys.path.append('c:/Users/NITHIN S J/OneDrive/Desktop/datathon/crime_platform_prod/backend')
from vector_store import UnifiedVectorStore

vs = UnifiedVectorStore(custom_data_dir='c:/Users/NITHIN S J/OneDrive/Desktop/datathon/crime_platform_prod/backend/custom_data')
res = vs.search("Which gender commits the most crimes?")
print("SEARCH RESULT LENGTH:", len(res))
if "genderData" in res:
    print("SUCCESS: Found gender data!")
else:
    print("FAILURE: Did not find gender data.")
