import sys
sys.path.append('c:/Users/NITHIN S J/OneDrive/Desktop/datathon/crime_platform_prod/backend')
import json
from router_agent import RouterAgent

agent = RouterAgent(None) 
agent.vector_store.custom_data_dir = 'c:/Users/NITHIN S J/OneDrive/Desktop/datathon/crime_platform_prod/backend/custom_data'
agent.vector_store._build_index(None) # Make sure it loads the documents

original_text = "ಯಾವ ಲಿಂಗದವರು ಅತಿ ಹೆಚ್ಚು ಅಪರಾಧಗಳನ್ನು ಎಸಗುತ್ತಾರೆ?"
res = agent.process_incoming_text(original_text)

with open('test_router_output.json', 'w', encoding='utf-8') as f:
    json.dump(res, f, ensure_ascii=False, indent=2)
