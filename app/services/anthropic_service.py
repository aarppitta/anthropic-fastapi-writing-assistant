from anthropic import AsyncAnthropic

from app.core.config import (
    ANTHROPIC_API_KEY,
    ANTHROPIC_BASE_URL,
    MODEL_NAME,
    MAX_TOKENS
)

from app.prompts.templates import SYSTEM_PROMPT

async def generate_ai_response(user_message:str):
    async with AsyncAnthropic(
        api_key = ANTHROPIC_API_KEY,
        base_url= ANTHROPIC_BASE_URL,
        timeout=120.0
    )as client:
        
        response = await client.messages.create(
            model = MODEL_NAME,
            max_tokens=int(MAX_TOKENS),
            system=SYSTEM_PROMPT,
            messages=[{
                "role":"user",
                "content": user_message
            }]
        )
        
        ai_response = ""
        
        for block in response.content:
            
            if block.type == "text":
                ai_response+= block.text
                
        return ai_response