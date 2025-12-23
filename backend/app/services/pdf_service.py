import os
import uuid
import PyPDF2
import pdfplumber
from typing import List, Dict, Any, Optional
from datetime import datetime

class PDFService:
    def __init__(self):
        self.documents: Dict[str, Dict] = {}
        self.upload_dir = "uploads"
        os.makedirs(self.upload_dir, exist_ok=True)
        print(f"🔄 PDFService initialized - Current documents: {len(self.documents)}")

    def clear_all_documents(self):
        """Clear all documents from memory"""
        self.documents.clear()
        print("🗑️ All documents cleared from memory")

    async def search_documents(self, query: str) -> List[Dict[str, Any]]:
        """Search through documents using simple text matching"""
        results = []
        query_lower = query.lower()
        
        print(f"🔍 Searching documents for: '{query}'")
        print(f"📚 Available documents: {len(self.documents)}")
        
        if not self.documents:
            print("⚠️ No documents available for search")
            return []
        
        for doc_id, doc in self.documents.items():
            print(f"   - Document: {doc['filename']} (ID: {doc_id})")
            
            for page in doc.get("pages", []):
                text_lower = page["text_content"].lower()
                
                # Simple relevance scoring based on keyword matches
                relevance_score = 0
                query_words = query_lower.split()
                
                for word in query_words:
                    if word in text_lower:
                        relevance_score += text_lower.count(word)
                
                # Boost score for pages with substantial content (avoid header/footer pages)
                if len(page["text_content"]) > 200:
                    relevance_score *= 1.5
                
                # Boost score for pages with key terms like "executive summary", "introduction", etc.
                if any(term in text_lower for term in ["executive summary", "introduction", "methodology", "results", "conclusion"]):
                    relevance_score *= 2.0
                
                # Penalize pages with mostly formatting/metadata
                if any(term in text_lower for term in ["integrity overview", "submission id", "page x of y"]):
                    relevance_score *= 0.3
                
                if relevance_score > 0:
                    # Calculate normalized relevance score
                    normalized_score = min(relevance_score / len(query_words), 1.0)
                    
                    results.append({
                        "chunk_id": f"{doc_id}_{page['page_number']}_0",
                        "document_id": doc_id,
                        "document_name": doc["filename"],
                        "page_number": page["page_number"],
                        "chunk_index": 0,
                        "text_snippet": self._extract_snippet(page["text_content"], query_words),
                        "relevance_score": normalized_score,
                        "coordinates": page.get("coordinates"),
                        "token_count": len(page["text_content"].split())
                    })
        
        # Sort by relevance score
        results.sort(key=lambda x: x["relevance_score"], reverse=True)
        print(f"✅ Found {len(results)} search results")
        
        return results[:5]  # Return top 5 results

    def _extract_snippet(self, text: str, query_words: List[str]) -> str:
        """Extract relevant snippet from text based on query words"""
        if not text or not query_words:
            return text[:200] + "..." if len(text) > 200 else text
        
        sentences = text.split('. ')
        best_sentences = []
        
        # Find sentences that contain query words
        for sentence in sentences:
            sentence_lower = sentence.lower()
            word_count = sum(1 for word in query_words if word in sentence_lower)
            if word_count > 0:
                best_sentences.append((sentence, word_count))
        
        if best_sentences:
            # Sort by relevance (number of query words found)
            best_sentences.sort(key=lambda x: x[1], reverse=True)
            
            # Take the most relevant sentence and add context
            main_sentence = best_sentences[0][0].strip()
            
            # Add some context from surrounding sentences if available
            main_index = sentences.index(best_sentences[0][0])
            context_sentences = []
            
            # Add previous sentence for context
            if main_index > 0:
                context_sentences.append(sentences[main_index - 1].strip())
            
            context_sentences.append(main_sentence)
            
            # Add next sentence for context
            if main_index < len(sentences) - 1:
                context_sentences.append(sentences[main_index + 1].strip())
            
            result = '. '.join(context_sentences)
            return result + "." if not result.endswith('.') else result
        
        # Fallback to first 200 characters
        return text[:200] + "..." if len(text) > 200 else text

    async def upload_pdf(self, file_path: str, filename: str) -> Dict[str, Any]:
        """Upload and process a PDF file - CLEARS ALL OLD DOCUMENTS FIRST"""
        try:
            # CLEAR ALL OLD DOCUMENTS BEFORE UPLOADING NEW ONE
            print(f"🗑️ Clearing {len(self.documents)} old documents before upload")
            self.documents.clear()
            
            doc_id = str(uuid.uuid4())
            
            # Extract text from PDF using pdfplumber for better text extraction
            pages = []
            with pdfplumber.open(file_path) as pdf:
                for page_num, page in enumerate(pdf.pages, 1):
                    text_content = page.extract_text() or ""
                    
                    # Get text coordinates for highlighting
                    coordinates = None
                    try:
                        words = page.extract_words()
                        if words:
                            # Calculate bounding box for all text
                            x_coords = [w['x0'] for w in words] + [w['x1'] for w in words]
                            y_coords = [w['top'] for w in words] + [w['bottom'] for w in words]
                            coordinates = {
                                "x": min(x_coords),
                                "y": min(y_coords),
                                "width": max(x_coords) - min(x_coords),
                                "height": max(y_coords) - min(y_coords)
                            }
                    except:
                        pass
                    
                    pages.append({
                        "page_number": page_num,
                        "text_content": text_content,
                        "coordinates": coordinates
                    })
            
            # Store document metadata
            document = {
                "id": doc_id,
                "filename": filename,
                "title": filename.replace('.pdf', '').replace('_', ' ').title(),
                "page_count": len(pages),
                "pages": pages,
                "upload_date": datetime.now().isoformat(),
                "processed": True
            }
            
            self.documents[doc_id] = document
            
            print(f"✅ NEW DOCUMENT UPLOADED: {filename}")
            print(f"📚 Total documents in system: {len(self.documents)} (should be 1)")
            
            return {
                "document_id": doc_id,
                "filename": filename,
                "status": "success",
                "message": f"Successfully processed {len(pages)} pages. Old documents cleared."
            }
            
        except Exception as e:
            return {
                "document_id": None,
                "filename": filename,
                "status": "error",
                "message": f"Error processing PDF: {str(e)}"
            }
    
    def get_document(self, doc_id: str) -> Optional[Dict[str, Any]]:
        """Get document by ID"""
        return self.documents.get(doc_id)
    
    def get_document_page(self, doc_id: str, page_number: int) -> Optional[Dict[str, Any]]:
        """Get specific page from document"""
        document = self.documents.get(doc_id)
        if not document:
            return None
        
        for page in document.get("pages", []):
            if page["page_number"] == page_number:
                return page
        
        return None
    
    def list_documents(self) -> List[Dict[str, Any]]:
        """List all available documents"""
        return [
            {
                "id": doc["id"],
                "filename": doc["filename"],
                "title": doc.get("title", doc["filename"]),
                "page_count": doc["page_count"],
                "upload_date": doc.get("upload_date"),
                "processed": doc.get("processed", False)
            }
            for doc in self.documents.values()
        ]