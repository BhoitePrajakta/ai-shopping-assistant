"""Chat route for AI Shopping Assistant."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.ai_agent import ShoppingAgent

router = APIRouter()
agent = ShoppingAgent()


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]


class ChatResponse(BaseModel):
    response: str


@router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Send a message to the AI shopping assistant."""
    try:
        messages = [{"role": m.role, "content": m.content} for m in request.messages]
        query = request.messages[-1].content if request.messages else ""
        response = await agent.chat(messages, query)
        return ChatResponse(response=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing chat: {str(e)}")
