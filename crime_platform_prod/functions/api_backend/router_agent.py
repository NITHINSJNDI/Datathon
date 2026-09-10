import logging
import requests
from config import LLM_BASE_URL, LLM_MODEL
from vector_store import UnifiedVectorStore
from translator import UnifiedTranslator
import quickml_catalyst

logger = logging.getLogger(__name__)

class RouterAgent:
    """
    Stateful conversational routing layer managing multi-turn follow-ups
    with RAG (Retrieval-Augmented Generation) and multilingual capabilities.
    """
    def __init__(self, data_frame):
        self.df = data_frame
        self.dialogue_memory = {
            "focus_major_head": None,
            "focus_minor_head": None
        }
        
        # Initialize RAG and Translation components
        try:
            self.translator = UnifiedTranslator()
            self.vector_store = UnifiedVectorStore(df=self.df)
            logger.info("RAG Vector Store and Translator successfully initialized.")
        except Exception as e:
            logger.error(f"Failed to initialize AI components: {e}")
            self.translator = None
            self.vector_store = None

    def process_incoming_text(self, text_string: str, extra_context: str = "") -> dict:
        """
        Process user query using LLM + RAG.
        """
        original_text = text_string
        detected_lang = 'en'
        
        # Use English query directly
        english_query = original_text

        # Extract and preserve exact IDs (e.g. OFF-2026-7458, CASE-123) from original text
        import re
        ids = re.findall(r'[A-Za-z]+-\d+(?:-\d+)*', original_text)
        if ids:
            english_query += " " + " ".join(ids)

        # 2. Retrieve Context from Vector Store
        context = extra_context + "\n"
        if self.vector_store:
            context += self.vector_store.search(english_query, top_k=5)

        # 3. Prompt the LLM
        prompt = f"""You are a helpful crime analytics assistant. 
Reply based on details about the website, using the provided data from the database and ML model context.
CRITICALLY IMPORTANT: Answer ONLY the specific data requested. If asked for a specific value (like a score), output ONLY that value. Do not include conversational filler, IDs, names, or other unsolicited attributes.

If the user asks "how many" or asks for a count, you MUST count the occurrences in the provided CONTEXT data. You are fully allowed to aggregate, count, and infer direct answers from the raw JSON chunks provided. 
If the requested information is truly NOT in the CONTEXT at all, you must reply exactly with "No data available."

CONTEXT (Database & ML Model Data):
{context}

USER QUESTION:
{english_query}

ANSWER (in English, direct and minimal):"""

        response_text = self._call_llm(prompt)

        final_response = response_text

        # 5. Return JSON payload
        # Note: We return type 'summary' to ensure ABAC masking works properly in main.py
        return {
            "status": "success", 
            "type": "summary", 
            "target": "LLM_RAG_Response", 
            "response": final_response
        }

    def _call_llm(self, prompt: str) -> str:
        """
        Calls the Catalyst QuickML wrapper (with local LLM fallback).
        """
        return quickml_catalyst.generate_quickml_response(prompt)
