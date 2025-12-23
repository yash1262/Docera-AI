from typing import List, Optional, Dict, Any, Literal
from pydantic import BaseModel, Field
from datetime import datetime

class ChatMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)
    citations: Optional[List[Dict[str, Any]]] = None
    tool_calls: Optional[List[Dict[str, Any]]] = None

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    stream: bool = True

class ChatResponse(BaseModel):
    conversation_id: str
    message: ChatMessage
    job_id: Optional[str] = None

class StreamChunk(BaseModel):
    type: Literal["text", "tool_call", "citation", "ui_component", "done"]
    content: Any
    timestamp: datetime = Field(default_factory=datetime.now)

class ToolCall(BaseModel):
    id: str
    name: str
    status: Literal["thinking", "executing", "completed", "error"]
    description: str
    result: Optional[Dict[str, Any]] = None

class Citation(BaseModel):
    id: str
    document_id: Optional[str] = None  # Add document_id field
    document_name: str
    page_number: int
    text_snippet: str
    confidence: float
    coordinates: Optional[Dict[str, float]] = None  # For PDF highlighting

class UIComponent(BaseModel):
    type: Literal["chart", "table", "card", "list"]
    data: Dict[str, Any]
    props: Optional[Dict[str, Any]] = None