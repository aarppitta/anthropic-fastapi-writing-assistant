Local AI Chat Assistant

A local AI chat application built with FastAPI, the Anthropic Python SDK, Ollama, and Qwen3 1.7B. The frontend will use React + Vite.
Important model clarification: The application uses the Anthropic Python SDK as a client for Ollama's Anthropic-compatible Messages API. The model generating the answers is Qwen3 1.7B running locally, not Claude hosted by Anthropic. Local inference does not use paid Anthropic API credits.

Project status
Complete
- [x] Created a Python 3.11 virtual environment.
- [x] Installed FastAPI, Uvicorn, the Anthropic Python SDK, python-dotenv, and Pydantic.
- [x] Installed Ollama and downloaded qwen3:1.7b (about 1.4 GB on disk in this setup).
- [x] Confirmed Qwen3 generates real responses locally.
- [x] Confirmed Ollama's Anthropic-compatible POST /v1/messages endpoint returns 200 OK.
- [x] Connected AsyncAnthropic to the local Ollama server.
- [x] Created FastAPI routes, Pydantic schemas, a system prompt, and an AI service.
- [x] Fixed the max_tokens configuration so it is passed as an integer.
- [x] Started FastAPI and verified the Swagger documentation.
- [x] Successfully received an AI-generated answer through the FastAPI endpoint.

In progress / planned
- [ ] Implement multi-turn conversation context in the backend.
- [ ] Add CORS configuration for the React development server.
- [ ] Create the React + Vite frontend.
- [ ] Connect React to the FastAPI chat endpoint.
- [ ] Add a ChatGPT-inspired responsive chat layout.
- [ ] Add new-chat and browser-side conversation history.
- [ ] Persist chat history after refresh.
- [ ] Add streaming responses (show text while the model generates it).
- [ ] Add automated backend and frontend tests.
- [ ] Deploy the frontend and a continuously available backend/model service.

Technology stack
Backend
- Python 3.11
- FastAPI
- Uvicorn
- Anthropic Python SDK (AsyncAnthropic)
- Ollama
- Qwen3 1.7B
- Pydantic
- python-dotenv

Frontend
- React
- Vite
- JavaScript
- CSS
- Browser Fetch API

Intended repository structure
Keep the existing backend in its current location. Create frontend/ beside app/; do not move the working Python backend into another folder.
anthropic-fastapi-writing-assistant/
│
├── app/                              # FastAPI backend
│   ├── __init__.py
│   ├── main.py
│   ├── core/
│   │   └── config.py
│   ├── routes/
│   │   └── assistant.py
│   ├── models/
│   │   └── schemas.py
│   ├── services/
│   │   └── anthropic_service.py
│   └── prompts/
│       └── templates.py
│
├── frontend/                         # React + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── .env                           # Local frontend URL; do not commit
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── App.css
│       └── index.css
│
├── tests/                            # Backend tests (to be added)
├── test_anthropic.py                 # Direct SDK connection test
├── requirements.txt
├── .env                              # Backend settings; never commit
├── .env.example
├── .gitignore
└── README.md

How the application works
1. The user types a message in the React chat screen.
2. React sends a JSON POST request to FastAPI using fetch().
3. FastAPI validates the request using Pydantic.
4. The route calls the AI service.
5. The service uses AsyncAnthropic with Ollama's local base URL.
6. Ollama runs the Qwen3 model and generates a response.
7. FastAPI returns JSON to React.
8. React displays the answer as an assistant message.

Current API request
The development server log showed this endpoint:
POST http://127.0.0.1:8000/api/v1/chat
Request body:
{
  "message": "Explain what an LLM is in simple English."
}
Expected response shape:
{
  "success": true,
  "model": "qwen3:1.7b",
  "response": "An LLM is ..."
}

The generated text will vary. Check the actual route in http://127.0.0.1:8000/docs. If your Swagger page shows a different path, update VITE_API_URL in the frontend environment file to match it.
Current limitation: The current backend accepts one message at a time. The first React version can show messages in the browser, but Qwen3 will not remember earlier turns until multi-turn conversation history is implemented in the backend. That is a planned next backend stage.

Local setup
Prerequisites
- macOS (the steps below use a Mac terminal)
- Python 3.11
- Node.js 20.19+ or 22.12+ for the current Vite release
- npm (included with Node.js)
- Ollama installed and running
- The qwen3:1.7b model downloaded

Check Node and npm:
node -v
npm -v

If Node.js is missing or too old, install a current supported LTS release from nodejs.org.

1. Check Ollama and the model
ollama list
Make sure qwen3:1.7b appears. If it is missing:
ollama pull qwen3:1.7b
Ollama must be running while you use the local AI application.

2. Set up the Python environment
Run these commands from the repository root (the folder containing requirements.txt):
python3.11 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt

3. Configure the backend environment
Create the root .env file:
ANTHROPIC_API_KEY=ollama
ANTHROPIC_BASE_URL=http://localhost:11434
MODEL_NAME=qwen3:1.7b
MAX_TOKENS=512
ollama is a local placeholder value for the Anthropic SDK client. It is not a paid Anthropic API key. Keep the root .env out of Git.

4. Run the FastAPI backend
From the repository root:
source venv/bin/activate
python -m uvicorn app.main:app --reload
Open Swagger:
- http://127.0.0.1:8000/docs
Keep this terminal running while testing the frontend.
Create the React frontend with Vite
Open a second terminal. Make sure you are in the repository root (the same level as app/).

1. Check Node.js
node -v
npm -v
Vite currently requires Node.js 20.19+ or 22.12+. If your installed version is older, update Node before continuing.

2. Create the React app
If the frontend/ folder does not exist yet, run:
npm create vite@latest frontend -- --template react
Then:
cd frontend
npm install
npm run dev
Open the local Vite URL shown in the terminal. It is usually:
- http://localhost:5173
To stop the frontend development server, press Ctrl + C in its terminal.

3. Simple frontend file structure
We will begin with just three React files. Keep the first version simple; more components can be separated later when the app grows.
frontend/
├── .env
├── index.html
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    └── index.css

4. Configure the frontend API URL
Create frontend/.env:
VITE_API_URL=http://127.0.0.1:8000/api/v1/chat
This URL matches the route shown in the current backend development log. Confirm it in Swagger. Vite exposes variables prefixed with VITE_ to browser code, so only put public configuration such as the API URL here. Never put an Anthropic key, password, or other secret in a VITE_ variable.

Restart npm run dev after changing a Vite environment file.


5. Configure FastAPI CORS
The React development server (http://localhost:5173) and FastAPI (http://127.0.0.1:8000) have different origins. Add CORS middleware to app/main.py so the browser is allowed to call the backend.

Add this import:
from fastapi.middleware.cors import CORSMiddleware
After creating app = FastAPI(...), add:
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)
For deployment, add the exact deployed frontend origin to the backend's allowed origins. Do not leave a broad wildcard in production without understanding the security implications.

6. Run the complete application locally
Use three terminals:

Terminal 1 — Ollama

Make sure the Ollama app/server is running and that the model is installed:
ollama list

Terminal 2 — FastAPI backend (from the repository root)
source venv/bin/activate
python -m uvicorn app.main:app --reload

Terminal 3 — React frontend (from the repository root)
cd frontend
npm run dev
Open the Vite URL shown in the terminal, usually http://localhost:5173. Type a message and send it. The browser sends the request to FastAPI, and FastAPI asks the local Qwen3 model to generate the answer.

Important: how conversation memory will work
The first React code above displays the messages in the browser, but it sends only the latest message to the current backend. Therefore, the model does not yet receive earlier turns as context.

To make the conversation genuinely multi-turn:
1. Update the Pydantic request model to accept a list of {role, content} messages.
2. Validate that each role is user or assistant.
3. Send the full conversation list to the Anthropic-compatible Messages API.
4. Update React to send the full message history instead of { message: text }.
5. Test follow-up prompts such as “What did I just ask you?”

This backend change should be completed before calling the app a ChatGPT-style conversational assistant.
Development sequence
Build and test one stage at a time. Do not move to the next stage until the current stage works.
1. Working local model and SDK: already completed. Confirm Ollama and Qwen3 are running.
2. Working FastAPI single-message endpoint: already completed. Verify it in Swagger.
3. Multi-turn backend: add conversation message lists and test follow-up questions.
4. CORS: allow the local Vite origin and confirm browser requests are accepted.
5. React setup: create the Vite app and run the starter page.
6. Basic chat UI: build the message list, input area, send button, loading state, and error message.
7. API integration: connect React to the FastAPI endpoint and display actual model responses.
8. Chat history: add New Chat and save conversations in localStorage.
9. Streaming: display the response as it is generated, after confirming the local compatibility layer supports the required streaming behavior.
10. Testing and polish: validate empty input, long input, network errors, mobile layout, and refresh behavior.
11. Deployment: deploy the frontend and separately arrange an always-on backend/model service.


