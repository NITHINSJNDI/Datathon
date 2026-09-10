import logging
import quickml_catalyst

logger = logging.getLogger(__name__)

class UnifiedTranslator:
    """
    Multilingual Translator bridging to local LLM for offline translation.
    """
    def __init__(self):
        logger.info("Initialized LLM-based Translator.")

    def translate_to_english(self, text: str) -> tuple[str, str]:
        """
        Translates text to English and detects source language.
        """
        try:
            # 1. Detect language using Regex instead of LLM (much faster and deterministic)
            # Kannada Unicode block is U+0C80 to U+0CFF
            import re
            if re.search(r'[\u0C80-\u0CFF]', text):
                detected_lang = 'Kannada'
            else:
                detected_lang = 'en'
            
            if detected_lang == 'en':
                return text, 'en'
                
            # 2. Translate to English
            prompt_trans = f"Accurately translate the following Kannada text to English. Preserve the exact meaning and question type. If the text asks about dashboard metrics, ensure you use the exact English terms: 'Top Correlated Indicator', 'Behavioral Risk', 'Hotspot', 'Highest Crime Gender', or 'Total Cases'. Output ONLY the translated English text, nothing else. Text: {text}"
            english_text = quickml_catalyst.generate_quickml_response(prompt_trans).strip()
            
            return english_text, detected_lang
        except Exception as e:
            logger.error(f"LLM Translation to English failed: {e}")
            return text, 'en'

    def translate_from_english(self, text: str, target_lang: str) -> str:
        """
        Translates English text back to the target language.
        """
        if target_lang.lower() in ['en', 'english']:
            return text
            
        try:
            prompt_trans = f"Accurately translate the following English text to {target_lang}. Output ONLY the translated text, nothing else. Text: {text}"
            translated_text = quickml_catalyst.generate_quickml_response(prompt_trans).strip()
            return translated_text
        except Exception as e:
            logger.error(f"LLM Translation from English failed: {e}")
            return text
