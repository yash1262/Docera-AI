import json
import uuid
from typing import Optional
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from fastapi.encoders import jsonable_encoder

from ..models.chat import ChatRequest, ChatResponse, StreamChunk
from ..models.pdf import PDFUploadResponse
from ..services.chat_service import ChatService
from ..services.pdf_service import PDFService
from ..services.queue_service import task_queue

router = APIRouter()

# Initialize services - use shared PDF service instance
pdf_service = PDFService()
chat_service = ChatService(pdf_service=pdf_service)

@router.post("/documents/clear")
async def clear_all_documents():
    """Clear all documents from memory - for testing"""
    pdf_service.clear_all_documents()
    return {"message": "All documents cleared", "status": "success"}

@router.post("/chat", response_model=ChatResponse)
async def create_chat(request: ChatRequest):
    """Create a new chat conversation"""
    conversation_id = request.conversation_id or str(uuid.uuid4())
    
    if request.stream:
        # Return streaming response
        async def generate_stream():
            async for chunk in chat_service.process_message(
                request.message, 
                conversation_id
            ):
                chunk_data = jsonable_encoder(chunk)
                yield f"data: {json.dumps(chunk_data)}\n\n"
            
            # Send final event
            yield "data: [DONE]\n\n"
        
        return StreamingResponse(
            generate_stream(),
            media_type="text/plain",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "Content-Type": "text/event-stream",
            }
        )
    else:
        # Non-streaming response (for testing)
        response_chunks = []
        async for chunk in chat_service.process_message(request.message, conversation_id):
            response_chunks.append(chunk)
        
        return ChatResponse(
            conversation_id=conversation_id,
            message={
                "id": str(uuid.uuid4()),
                "role": "assistant",
                "content": "Response completed",
                "timestamp": response_chunks[-1].timestamp if response_chunks else None
            }
        )

@router.get("/chat/{conversation_id}")
async def get_conversation(conversation_id: str):
    """Get conversation history"""
    conversation = chat_service.get_conversation(conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return {"conversation_id": conversation_id, "messages": conversation}

@router.post("/documents/upload", response_model=PDFUploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """Upload a PDF document"""
    if not file.filename or not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    # Create uploads directory if it doesn't exist
    import os
    uploads_dir = "uploads"
    os.makedirs(uploads_dir, exist_ok=True)
    
    # Save uploaded file
    file_path = f"{uploads_dir}/{file.filename}"
    try:
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Process the PDF
        result = await pdf_service.upload_pdf(file_path, file.filename)
        
        if result["status"] == "error":
            # Clean up file on error
            if os.path.exists(file_path):
                os.remove(file_path)
            # Return error response instead of raising exception
            return PDFUploadResponse(
                document_id=None,
                filename=file.filename,
                status="error",
                message=result["message"]
            )
        
        return PDFUploadResponse(**result)
        
    except Exception as e:
        # Clean up file on error
        if os.path.exists(file_path):
            os.remove(file_path)
        # Return error response instead of raising exception
        return PDFUploadResponse(
            document_id=None,
            filename=file.filename,
            status="error",
            message=f"Error processing file: {str(e)}"
        )

@router.get("/documents/search")
async def search_documents(q: str):
    """Search through documents"""
    if not q:
        raise HTTPException(status_code=400, detail="Query parameter 'q' is required")
    
    results = await pdf_service.search_documents(q)
    return {"query": q, "results": results}

@router.get("/documents")
async def list_documents():
    """List all uploaded documents"""
    documents = pdf_service.list_documents()
    return {"documents": documents}

@router.get("/documents/{doc_id}")
async def get_document(doc_id: str):
    """Get document details"""
    document = pdf_service.get_document(doc_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return document

@router.get("/documents/{doc_id}/pages/{page_number}")
async def get_document_page(doc_id: str, page_number: int):
    """Get specific page from document"""
    page = pdf_service.get_document_page(doc_id, page_number)
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    
    return page

@router.get("/documents/{doc_id}/citation")
async def get_citation_context(doc_id: str, page: int, text: str = ""):
    """Get citation context for PDF viewer highlighting"""
    document = pdf_service.get_document(doc_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    page_data = pdf_service.get_document_page(doc_id, page)
    if not page_data:
        raise HTTPException(status_code=404, detail="Page not found")
    
    # Find text position in page (simplified)
    page_text = page_data.get("text_content", "")
    text_position = page_text.find(text) if text else 0
    
    return {
        "document_id": doc_id,
        "page_number": page,
        "text_content": page_text,
        "highlight_text": text,
        "text_position": text_position,
        "coordinates": page_data.get("coordinates")
    }

@router.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "PLEXI - The Knowledge Network"}


@router.get("/queue/stats")
async def get_queue_stats():
    """Get queue system statistics"""
    return task_queue.get_queue_stats()

@router.get("/queue/task/{task_id}")
async def get_task_status(task_id: str):
    """Get status of a specific task"""
    status = task_queue.get_task_status(task_id)
    if status.get("status") == "not_found":
        raise HTTPException(status_code=404, detail="Task not found")
    return status
