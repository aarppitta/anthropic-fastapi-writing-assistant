from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.assistant import router


app = FastAPI(
    title="Local AI Writing Assistant",
    description="AI Assistant using Anthropic SDK and Ollama",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    router,
    prefix="/api/v1/assistant",
    tags=["AI Assistant"]
)


@app.get("/")
async def home():
    return {
        "message": "Welcome to Local AI Writing Assistant!"
    }


@app.get("/health")
async def health():
    return {
        "status": "healthy"
    }