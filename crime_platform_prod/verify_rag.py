import sys
import os

# Add backend to path so we can import from it
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from backend.pipeline import DataIngestor
from backend.router_agent import RouterAgent

def test_rag():
    print("Loading data...")
    ingestor = DataIngestor()
    
    print("Initializing Router Agent (this will load vector store and translation)...")
    agent = RouterAgent(ingestor.df)
    
    queries = [
        "What are the rules about factual information on the website?", # Should hit custom_data
        "What is the trend for POCSO cases?", # Should hit structured data
        "वेबसाइट पर तथ्यात्मक जानकारी के नियम क्या हैं?" # Hindi test
    ]
    
    for q in queries:
        print(f"\n--- QUERY: {q} ---")
        res = agent.process_incoming_text(q)
        print("RESPONSE:", res.get('response', res))

if __name__ == "__main__":
    test_rag()
