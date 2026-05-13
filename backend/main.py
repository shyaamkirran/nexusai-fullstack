from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import random

app = FastAPI()

# Allow React frontend to talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Shape of messages received from React
class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]


# Simulated AI responses (no API key needed)
AI_REPLIES = [
    "That's a great question!\n\nBased on what you asked, here's my take: this is a really interesting topic with many layers. I'd recommend breaking it down step by step.",
    "Sure! Here's a simple explanation:\n\n1. First, understand the basics\n2. Then build on top of that\n3. Practice regularly\n\nThis approach works for almost anything you want to learn!",
    "Great topic! Here's what I know:\n\nThis seems complex at first but becomes clear once you see the pattern. Focus on fundamentals before moving to advanced concepts.",
    "Interesting question!\n\nThere are multiple ways to approach this. Starting simple and iterating is always a good strategy.",
    "I can help with that!\n\nHere's a quick breakdown:\n- Start with what you know\n- Identify the gaps\n- Fill them one by one\n\nRemember: every expert was once a beginner. Keep going!",
]


@app.get("/")
def root():
    return {"message": "NexusAI backend is running!"}


@app.post("/chat")
def chat(request: ChatRequest):
    last_message = request.messages[-1].content if request.messages else ""

    reply = random.choice(AI_REPLIES)

    if any(word in last_message.lower() for word in ["python", "code", "function", "programming"]):
        reply = "Here's a simple Python example:\n\n```python\ndef greet(name):\n    return f'Hello, {name}!'\n\nprint(greet('World'))\n```\n\nOnce connected to a real AI, you'll get detailed code explanations!"

    elif any(word in last_message.lower() for word in ["hello", "hi", "hey"]):
        reply = "Hey there! I'm NexusAI, your assistant.\n\nI'm currently running in demo mode. Ask me anything!"

    elif any(word in last_message.lower() for word in ["who are you", "what are you", "your name"]):
        reply = "I'm NexusAI — an AI assistant built with React and FastAPI.\n\nRight now I'm in demo mode, but once connected to a real AI model, I'll answer anything!"

    return {"reply": reply}