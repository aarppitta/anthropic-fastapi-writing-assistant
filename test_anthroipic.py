import os

from dotenv import load_dotenv
from anthropic import Anthropic

load_dotenv()

# initialize anthropic SDK client
client = Anthropic(
    api_key=os.getenv("ANTHROPIC_API_KEY"),
    base_url=os.getenv("ANTHROPIC_BASE_URL")
)

# send request to ai model
response=client.messages.create(
    model=os.getenv("MODEL_NAME"),
    max_tokens=int(os.getenv("MAX_TOKENS")),
    messages=[
        {
            "role":"user",
            "content":"Explain what an LLM is in simple English"
        }
    ]
)

# AI response

for block in response.content:
    if block.type == 'text':
        print("\nResponse:")
        print(block.text)