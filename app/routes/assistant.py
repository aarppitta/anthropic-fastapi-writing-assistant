import anthropic

from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    ChatRequest, ChatResponse
)

from app.services.anthropic_service import (
    generate_ai_response
)
router = APIRouter()

@router.post("/chat", response_model=ChatResponse)

async def chat_with_ai(request: ChatRequest):
    try:
        result = await generate_ai_response(
            request.message
        )
        
        return ChatResponse(
            success=True,
            model='qwen3:1.1b',
            response=result
        )
        
    except anthropic.APIConnectionError:
        raise HTTPException(
            status_code=503,
            detail='Can not connect to ollama. Chcek weather ollama is running.'
            
        )
        
    except anthropic.APIStatusError as error:

        print("Ollama Error Status:", error.status_code)
        print("Ollama Error Details:", error.response.text)

        raise HTTPException(
            status_code=502,
            detail=error.response.text
        )