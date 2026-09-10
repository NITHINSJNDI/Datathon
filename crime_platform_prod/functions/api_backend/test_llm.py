import sys
sys.path.append(r'c:\Users\NITHIN S J\OneDrive\Desktop\datathon\crime_platform_prod\backend')
from router_agent import RouterAgent
import pandas as pd

df = pd.DataFrame()
agent = RouterAgent(data_frame=df)
res = agent.process_incoming_text("HOW MANY CRIMES DOES OFF-2026-7458 DID")
print("LLM RESPONSE:", res)
