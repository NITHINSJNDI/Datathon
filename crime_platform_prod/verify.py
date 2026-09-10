import os
import sys
import asyncio

sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))
from pipeline import DataIngestor
from router_agent import RouterAgent
from main import process_chat, ChatRequest, evaluate_access_roles

async def run_tests():
    try:
        # 1. Pipeline
        ingestor = DataIngestor(file_pattern="../CRIME_REVIEW*.csv")
        df = ingestor.df
        print(f"PIPELINE_ROWS:{len(df)}")
        
        # 2. Router
        agent = RouterAgent(df)
        pocso = agent.process_incoming_text("Generate Q4 analytical trends for POCSO Act")
        if pocso.get('status') == 'success':
            print("ROUTER_POCSO_OK")
            
        murder = agent.process_incoming_text("Summary for Murder")
        if murder.get('status') == 'success':
            print("ROUTER_MURDER_OK")
        
        # 3. FastAPI Core
        chat_req = ChatRequest(query="Calculate POCSO trend", role_token="Policymaker")
        res = await process_chat(chat_req)
        print("API_GATEWAY_OK")
        
        # 4. Frontend
        if os.path.exists("frontend/src/components/ChatConsole.js") and os.path.exists("frontend/src/components/HotspotMap.js"):
            print("FRONTEND_OK")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    asyncio.run(run_tests())
