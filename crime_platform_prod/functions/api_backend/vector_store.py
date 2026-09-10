import os
import glob
import pandas as pd
import logging

import numpy as np
import quickml_catalyst

logger = logging.getLogger(__name__)

class DummySentenceTransformer:
    def __init__(self, model_name):
        self.model_name = model_name
        
    def encode(self, texts):
        return np.random.rand(len(texts), 384).astype('float32')

class UnifiedVectorStore:
    def __init__(self, df: pd.DataFrame = None, custom_data_dir: str = "./custom_data"):
        self.custom_data_dir = custom_data_dir
        
        logger.info("Loading sentence-transformers model (MOCKED)...")
        self.model = DummySentenceTransformer("all-MiniLM-L6-v2")
        
        self.index = None
        self.documents = []
        
        self._build_index(df)

    def _build_index(self, df: pd.DataFrame):
        # 1. Ingest Structured Data
        if df is not None and not df.empty:
            for _, row in df.iterrows():
                content = (
                    f"Crime Category: {row.get('major_heads', '')} - {row.get('minor_heads', '')}. "
                    f"In {row.get('reporting_month', '')} {row.get('reporting_year', '')}, "
                    f"there were {row.get('current_month_count', 0)} incidents. "
                    f"Year-to-date total is {row.get('ytd_count', 0)}."
                )
                self.documents.append(content)

        # 2. Ingest Unstructured Custom Data
        if os.path.exists(self.custom_data_dir):
            for file_path in glob.glob(os.path.join(self.custom_data_dir, "*.*")):
                if file_path.endswith(".txt"):
                    try:
                        with open(file_path, "r", encoding="utf-8") as f:
                            content = f.read()
                            # simple chunking by paragraphs
                            chunks = [c.strip() for c in content.split("\n\n") if c.strip()]
                            self.documents.extend(chunks)
                    except Exception as e:
                        logger.error(f"Failed to load txt {file_path}: {e}")
                elif file_path.endswith(".json"):
                    try:
                        import json
                        with open(file_path, "r", encoding="utf-8") as f:
                            data = json.load(f)
                            if isinstance(data, list):
                                for item in data:
                                    content = json.dumps(item)
                                    self.documents.append(f"Data from {os.path.basename(file_path)}: {content}")
                            elif isinstance(data, dict):
                                # check for common list wrappers like "crimes" or "logs"
                                scalars_only = {}
                                for k, v in data.items():
                                    if isinstance(v, list):
                                        for item in v:
                                            content = json.dumps(item)
                                            self.documents.append(f"Data from {os.path.basename(file_path)} ({k}): {content}")
                                    else:
                                        scalars_only[k] = v
                                if scalars_only:
                                    content = json.dumps(scalars_only)
                                    self.documents.append(f"Data from {os.path.basename(file_path)} (summary): {content}")
                            else:
                                content = json.dumps(data)
                                self.documents.append(f"Data from {os.path.basename(file_path)}: {content}")
                    except Exception as e:
                        logger.error(f"Failed to load json {file_path}: {e}")
                        
        if self.documents:
            logger.info(f"Loaded {len(self.documents)} documents.")
        else:
            logger.warning("No documents found to build vector index.")

    def add_document(self, text: str):
        """Dynamically inject new text into the knowledge base."""
        self.documents.append(text)
        logger.info("Successfully added new document.")

    def search(self, query: str, top_k: int = 3) -> str:
        if not self.documents:
            return "No information available in the knowledge base."
            
        # 1. Attempt Catalyst QuickML RAG Retrieval First
        catalyst_context = quickml_catalyst.quickml_retrieve_context(query, self.documents)
        if catalyst_context:
            return catalyst_context
            
        # 2. Local Fallback Retrieval (Keyword Matching)
        import os
            
        import re
        # Clean query: lower, remove punctuation (preserve hyphens for IDs), split
        clean_query = re.sub(r'[^\w\s-]', '', query.lower())
        query_words = set(clean_query.split())
        
        # Filter out common stop words and short words
        stopwords = {"is", "am", "are", "was", "were", "be", "being", "been",
                     "a", "an", "the", "and", "but", "if", "or", "because", "as",
                     "what", "which", "who", "whom", "this", "that", "these", "those",
                     "then", "just", "so", "than", "such", "both", "through", "about",
                     "for", "is", "of", "while", "during", "to", "from", "in", "out",
                     "on", "off", "over", "under", "again", "further", "then", "once",
                     "any", "some", "most", "all", "few", "many", "lot"}
        important_words = {w for w in query_words if w not in stopwords and len(w) > 2}
        
        scored_docs = []
        for doc in self.documents:
            doc_lower = doc.lower()
            # Tokenize document roughly for word boundary checks
            doc_tokens = set(re.findall(r'\b\w+\b', doc_lower))
            
            # Score based on important words appearing in document tokens or as substrings
            score = sum(3 for w in important_words if w in doc_tokens) + sum(1 for w in important_words if w in doc_lower)
            scored_docs.append((score, doc))
            
        # Sort by score descending
        scored_docs.sort(key=lambda x: x[0], reverse=True)
        
        results = []
        for score, doc in scored_docs[:top_k]:
            if score > 0:
                results.append(doc)
                
        if not results:
            return "No information available in the knowledge base."
            
        return "\n\n".join(results)
