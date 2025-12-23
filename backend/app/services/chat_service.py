import asyncio
import json
import uuid
from typing import AsyncGenerator, Dict, Any, List
from datetime import datetime

from ..models.chat import StreamChunk, ToolCall, Citation, UIComponent
from .pdf_service import PDFService
from .ai_service import AIService

class ChatService:
    def __init__(self, pdf_service: PDFService = None):
        self.pdf_service = pdf_service or PDFService()
        self.ai_service = AIService(pdf_service=self.pdf_service)  # Pass PDF service to AI service
        self.conversations: Dict[str, List[Dict]] = {}

    async def process_message(
        self, 
        message: str, 
        conversation_id: str = None
    ) -> AsyncGenerator[StreamChunk, None]:
        """Process a chat message and yield streaming chunks"""
        
        if not conversation_id:
            conversation_id = str(uuid.uuid4())
        
        # Initialize conversation if new
        if conversation_id not in self.conversations:
            self.conversations[conversation_id] = []
        
        # Add user message to conversation
        user_message = {
            "role": "user",
            "content": message,
            "timestamp": datetime.now().isoformat()
        }
        self.conversations[conversation_id].append(user_message)
        
        # Start processing with tool calls
        yield StreamChunk(
            type="tool_call",
            content=ToolCall(
                id=str(uuid.uuid4()),
                name="thinking",
                status="executing",
                description="Analyzing your question..."
            ).dict()
        )
        
        await asyncio.sleep(0.5)
        
        # Always search documents for every query
        yield StreamChunk(
            type="tool_call",
            content=ToolCall(
                id=str(uuid.uuid4()),
                name="search_documents",
                status="executing",
                description="Searching through uploaded documents..."
            ).dict()
        )
        
        # Debug: Check available documents
        available_docs = self.pdf_service.list_documents()
        print(f"🔍 Available documents: {len(available_docs)}")
        for doc in available_docs:
            print(f"   - {doc.get('filename', 'Unknown')} (ID: {doc.get('id', 'Unknown')})")
        
        search_results = await self.pdf_service.search_documents(message)
        print(f"🔍 Search results for '{message}': {len(search_results)} found")
        
        yield StreamChunk(
            type="tool_call",
            content=ToolCall(
                id=str(uuid.uuid4()),
                name="search_documents",
                status="completed",
                description=f"Found {len(search_results)} relevant document chunks",
                result={"chunks_found": len(search_results)}
            ).dict()
        )
        
        # Generate AI response
        yield StreamChunk(
            type="tool_call",
            content=ToolCall(
                id=str(uuid.uuid4()),
                name="generating_response",
                status="executing",
                description="Generating response with citations..."
            ).dict()
        )
        
        # Stream the AI response
        response_text = ""
        citations = []
        
        async for chunk in self.ai_service.generate_response(
            message, 
            search_results, 
            self.conversations[conversation_id]
        ):
            if chunk["type"] == "text":
                response_text += chunk["content"]
                yield StreamChunk(
                    type="text",
                    content=chunk["content"]
                )
            elif chunk["type"] == "citation":
                citation = Citation(**chunk["content"])
                citations.append(citation)
                yield StreamChunk(
                    type="citation",
                    content=citation.dict()
                )
            elif chunk["type"] == "ui_component":
                yield StreamChunk(
                    type="ui_component",
                    content=UIComponent(**chunk["content"]).dict()
                )
        
        # Add assistant message to conversation
        assistant_message = {
            "role": "assistant",
            "content": response_text,
            "timestamp": datetime.now().isoformat(),
            "citations": [c.dict() for c in citations]
        }
        self.conversations[conversation_id].append(assistant_message)
        
        # Signal completion
        yield StreamChunk(
            type="done",
            content={"conversation_id": conversation_id}
        )
    
    def get_conversation(self, conversation_id: str) -> List[Dict]:
        """Get conversation history"""
        return self.conversations.get(conversation_id, [])