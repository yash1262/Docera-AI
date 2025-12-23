from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class PDFDocument(BaseModel):
    id: str
    filename: str
    title: Optional[str] = None
    author: Optional[str] = None
    page_count: int
    file_size: int
    upload_date: datetime = Field(default_factory=datetime.now)
    processed: bool = False

class PDFPage(BaseModel):
    page_number: int
    text_content: str
    word_count: int
    coordinates: Optional[Dict[str, Any]] = None  # Text positioning data

class PDFSearchResult(BaseModel):
    document_id: str
    document_name: str
    page_number: int
    text_snippet: str
    relevance_score: float
    coordinates: Optional[Dict[str, float]] = None

class PDFUploadRequest(BaseModel):
    filename: str

class PDFUploadResponse(BaseModel):
    document_id: Optional[str] = None
    filename: str
    status: str
    message: str