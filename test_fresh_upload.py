#!/usr/bin/env python3
"""
Test fresh document upload and AI responses
"""

import requests
import json
import asyncio
import aiohttp
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
import os

def create_test_pdf():
    """Create a test PDF with specific content"""
    filename = "test_ai_research.pdf"
    
    c = canvas.Canvas(filename, pagesize=letter)
    width, height = letter
    
    # Page 1
    c.setFont("Helvetica-Bold", 16)
    c.drawString(50, height - 50, "AI Research Report 2024")
    
    c.setFont("Helvetica", 12)
    y = height - 100
    
    content = [
        "Executive Summary:",
        "",
        "This research examines artificial intelligence implementation in healthcare.",
        "Our study analyzed 500 hospitals and found significant improvements in",
        "diagnostic accuracy and patient outcomes.",
        "",
        "Key Findings:",
        "• AI diagnostic systems achieve 96% accuracy in medical imaging",
        "• Patient diagnosis time reduced by 60% with AI assistance", 
        "• Healthcare costs decreased by 30% through AI optimization",
        "• 85% of doctors report improved decision-making with AI tools",
        "",
        "Methodology:",
        "We conducted a 12-month study across major medical centers,",
        "focusing on radiology, pathology, and emergency medicine departments.",
        "",
        "The research methodology included:",
        "1. Data collection from 500 healthcare facilities",
        "2. Analysis of 100,000 patient cases",
        "3. Comparison of AI-assisted vs traditional diagnosis",
        "4. Cost-benefit analysis of AI implementation"
    ]
    
    for line in content:
        c.drawString(50, y, line)
        y -= 20
        if y < 50:
            c.showPage()
            y = height - 50
    
    # Page 2
    c.showPage()
    c.setFont("Helvetica-Bold", 14)
    c.drawString(50, height - 50, "Detailed Results")
    
    c.setFont("Helvetica", 12)
    y = height - 100
    
    results = [
        "Diagnostic Accuracy Results:",
        "",
        "The AI system demonstrated superior performance across all",
        "medical imaging categories:",
        "",
        "• X-ray analysis: 94% accuracy (vs 87% human baseline)",
        "• MRI interpretation: 97% accuracy (vs 89% human baseline)", 
        "• CT scan analysis: 95% accuracy (vs 88% human baseline)",
        "",
        "Cost Analysis:",
        "Implementation of AI systems resulted in:",
        "• $2.3 million average annual savings per hospital",
        "• 40% reduction in diagnostic errors",
        "• 25% faster patient throughput",
        "",
        "Conclusion:",
        "AI technology has proven to be a valuable tool for healthcare",
        "providers, offering significant improvements in both accuracy",
        "and efficiency while reducing costs."
    ]
    
    for line in results:
        c.drawString(50, y, line)
        y -= 20
    
    c.save()
    return filename

async def test_streaming_response(query):
    """Test streaming chat response"""
    url = "http://localhost:8000/api/chat"
    
    async with aiohttp.ClientSession() as session:
        async with session.post(
            url,
            json={"message": query, "stream": True},
            headers={"Accept": "text/event-stream"}
        ) as response:
            if response.status == 200:
                print(f"📝 AI Response for '{query}':")
                full_response = ""
                citations = []
                
                async for line in response.content:
                    line = line.decode('utf-8').strip()
                    if line.startswith('data: '):
                        data = line[6:]
                        if data == '[DONE]':
                            break
                        try:
                            chunk = json.loads(data)
                            if chunk.get('type') == 'text':
                                content = chunk.get('content', '')
                                full_response += content
                                print(content, end='', flush=True)
                            elif chunk.get('type') == 'citation':
                                citations.append(chunk.get('content', {}))
                        except json.JSONDecodeError:
                            continue
                
                print(f"\n📚 Citations ({len(citations)}):")
                for i, citation in enumerate(citations, 1):
                    doc_name = citation.get('document_name', 'Unknown')
                    page = citation.get('page_number', 1)
                    print(f"   [{i}] {doc_name} - Page {page}")
                
                return full_response, citations
            else:
                print(f"❌ Error: {response.status}")
                return None, []

def main():
    print("🧪 TESTING FRESH DOCUMENT UPLOAD AND AI RESPONSES")
    print("=" * 60)
    
    # Create test PDF
    print("📄 Creating test PDF...")
    pdf_file = create_test_pdf()
    
    try:
        # Upload the PDF
        print("📤 Uploading PDF...")
        with open(pdf_file, 'rb') as f:
            files = {'file': (pdf_file, f, 'application/pdf')}
            response = requests.post(
                "http://localhost:8000/api/documents/upload",
                files=files
            )
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Upload successful: {result.get('message', 'OK')}")
            doc_id = result.get('document_id')
            print(f"📋 Document ID: {doc_id}")
        else:
            print(f"❌ Upload failed: {response.status_code}")
            print(response.text)
            return
        
        # Wait a moment for processing
        print("⏳ Waiting for document processing...")
        import time
        time.sleep(2)
        
        # Test queries
        test_queries = [
            "What is this research about?",
            "What are the key findings about AI accuracy?",
            "How much cost savings does AI provide?",
            "What was the methodology used?",
            "What are the conclusions?"
        ]
        
        print("\n🤖 Testing AI Responses:")
        print("=" * 60)
        
        for query in test_queries:
            print(f"\n🔍 Query: '{query}'")
            print("-" * 50)
            
            # Test the streaming response
            try:
                response, citations = asyncio.run(test_streaming_response(query))
                if response:
                    print(f"\n✅ Response length: {len(response)} characters")
                    if citations:
                        print(f"✅ Citations: {len(citations)} found")
                    else:
                        print("⚠️ No citations found")
                else:
                    print("❌ No response received")
            except Exception as e:
                print(f"❌ Error testing query: {e}")
            
            print("\n" + "=" * 40)
    
    finally:
        # Clean up
        if os.path.exists(pdf_file):
            os.remove(pdf_file)
            print(f"🗑️ Cleaned up {pdf_file}")

if __name__ == "__main__":
    main()