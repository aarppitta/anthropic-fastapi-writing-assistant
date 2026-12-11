import os
from dotenv import load_dotenv

load_dotenv()

ANTHROPIC_API_KEY = os.getenv(
    "ANTHROPIC_API_KEY", "ollama"
)

ANTHROPIC_BASE_URL = os.getenv(
    "ANTHROPIC_BASE_URL",
    "http://localhost:11434"
)

MODEL_NAME = os.getenv(
    "MODEL_NAME",
    "qwen3:1.7b"
)

MAX_TOKENS = os.getenv(
    "MAX_TOKENS",
    "512"
)