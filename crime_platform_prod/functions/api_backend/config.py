import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# ======================================================================
# 100% FREE AND LOCALLY EXECUTABLE ENVIRONMENT CONFIGURATION
# ======================================================================

# 1. Local Conversational LLM Route
# Defaulting to Ollama (http://localhost:11434/v1) running open-source models.
# To transition to a cloud-based setup, replace 'LLM_BASE_URL' in .env with the cloud API URL 
# and supply a valid API key instead of the bypass string.
LLM_BASE_URL = os.getenv("LLM_BASE_URL", "http://localhost:11434/v1")
LLM_MODEL = os.getenv("LLM_MODEL", "phi3")
LLM_API_KEY = os.getenv("LLM_API_KEY", "ollama-local-free")

# 2. Local In-Memory Embeddings
# Uses HuggingFace sentence-transformers via python natively. Zero network requests required.
# To transition to a cloud setup, change the EMBEDDING_PROVIDER flag to "cloud" and initialize cloud wrappers.
EMBEDDING_PROVIDER = os.getenv("EMBEDDING_PROVIDER", "local_huggingface")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")

# 3. Local Translation Infrastructure
# Pipeline tracking endpoints for Kannada-English translation tasks completely free offline.
# To transition to a cloud translation setup, change TRANSLATION_ENGINE to "google_cloud" or "azure_cognitive".
TRANSLATION_ENGINE = os.getenv("TRANSLATION_ENGINE", "local_indictrans2")
TRANSLATION_MODEL_PATH = os.getenv("TRANSLATION_MODEL_PATH", "./local_weights")

# 4. Memory Cache (Removed - Using Catalyst Cache)
# 5. Database (Removed - Using Catalyst Data Store)

ENVIRONMENT = os.getenv("ENVIRONMENT", "local_free_tier")
DEBUG_MODE = ENVIRONMENT in ["local_free_tier", "development"]
ABAC_STRICT_MASKING = True
