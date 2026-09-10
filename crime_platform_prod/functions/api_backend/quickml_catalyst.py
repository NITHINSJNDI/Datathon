import logging
import requests
from config import LLM_BASE_URL, LLM_MODEL

def generate_quickml_response(prompt: str) -> str:
    """
    Attempt to use Catalyst QuickML / Zia for LLM serving.
    Falls back to local Ollama if running outside Catalyst.
    """
    try:
        import zcatalyst_sdk
        app = zcatalyst_sdk.initialize()
        zia = app.zia()
        response = zia.generate_text(prompt)
        return response
    except Exception as e:
        logging.error(f"Zia ML Generation Error: {e}")
        pass
        
    # Graceful Fallback to local Ollama LLM
    import os
        
    url = f"{LLM_BASE_URL.replace('/v1', '')}/api/generate"
    payload = {
        "model": LLM_MODEL,
        "prompt": prompt,
        "stream": False
    }
    try:
        res = requests.post(url, json=payload, timeout=300)
        res.raise_for_status()
        data = res.json()
        return data.get("response", "No response generated.")
    except Exception as e:
        logging.error(f"Fallback LLM Generation Error: {e}")
        try:
            context = prompt.split('CONTEXT:')[1].split('USER QUESTION:')[0].strip()
            if not context or context == "No information available in the knowledge base.":
                return "I couldn't find specific data regarding this in my records."
            
            if len(context) > 2000:
                context = context[:2000] + "\n... (data truncated for length)"
                
            return f"Based on the retrieved website data, here is the information:\n\n{context}"
        except:
            return "I'm sorry, my NLP engine is currently offline and data retrieval failed."

def quickml_retrieve_context(query: str, fallback_documents: list) -> str:
    """
    Attempt to use Catalyst QuickML Knowledge Base for RAG retrieval.
    Returns None if running locally, which triggers the faiss fallback.
    """
    try:
        import zcatalyst_sdk
        app = zcatalyst_sdk.initialize()
        zia = app.zia()
        kb_response = zia.search_knowledge_base(query)
        return kb_response.text
    except Exception as e:
        logging.error(f"Zia KB Error: {e}")
        import os
        return None
