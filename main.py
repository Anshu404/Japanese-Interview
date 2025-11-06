from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import requests

"""
Japanese Teacher Chatbot
------------------------

This FastAPI server provides an interactive chat interface, designed to help users learn Japanese from beginner level.
It serves a web UI, supports real-time chatting, and connects to Ollama's Llama2 model for Japanese lessons in concise, teacher style.

Features:
- All setup/configuration in English
- short answer
- 50- 60 words at a time
- Ready for CORS (cross-origin resource sharing)
- Serves static HTML/CSS/JS for chat interface
- POST /api/chat endpoint directly forwards to Ollama
To run: uvicorn main:app --reload
"""

app = FastAPI()

# CORS configuration - allows requests from any origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow requests from any origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount /static for HTML, CSS, JS files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Route for main page
@app.get("/", response_class=HTMLResponse)
async def main():
    with open("static/index.html", "r", encoding="utf-8") as file:
        content = file.read()
    return HTMLResponse(content)

# API endpoint for chatbot (connects to local Ollama)
@app.post("/api/chat")
async def chat(request: Request):
    body = await request.json()
    user_messages = body.get("messages", [])
    model = body.get("model", "llama2")

    # Always add teacher prompt to ask for short answers (edit/remove if you want)
    conversation = user_messages
    if len(conversation) > 0 and conversation[-1]["role"] == "user":
        conversation[-1]["content"] += " Please reply concisely like a Japanese teacher (max 2 sentences, focus on the main point)."

    # Forward to Ollama (local API)
    ollama_url = "http://localhost:11434/api/chat"
    payload = {
        "model": model,
        "messages": conversation,
        "stream": False
    }
    ollama_response = requests.post(ollama_url, json=payload)

    if ollama_response.status_code == 200:
        resp_json = ollama_response.json()
        return JSONResponse(content=resp_json)
    else:
        # Forward error details
        return JSONResponse(content={"error": ollama_response.text}, status_code=ollama_response.status_code)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
