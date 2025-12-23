#!/usr/bin/env python3
"""
Test AI responses to show they're now Perplexity-style
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_ai_response(query):
    """Test AI response for a specific query"""
    print(f"\n🤖 Testing Query: '{query}'")
    print("-" * 60)
    
    payload = {
        "message": query,
        "conversation_id": f"test-{hash(query)}",
        "stream": True
    }
    
    response = requests.post(f"{BASE_URL}/api/chat", json=payload, stream=True)
    
    if response.status_code != 200:
        print(f"❌ Failed: {response.status_code}")
        return
    
    text_parts = []
    citations = []
    
    for line in response.iter_lines():
        if line:
            line_str = line.decode('utf-8')
            if line_str.startswith('data: '):
                data_str = line_str[6:]
                if data_str == '[DONE]':
                    break
                
                try:
                    chunk = json.loads(data_str)
                    if chunk.get('type') == 'text':
                        text_parts.append(chunk.get('content', ''))
                    elif chunk.get('type') == 'citation':
                        citations.append(chunk.get('content', {}))
                except json.JSONDecodeError:
                    continue
    
    full_response = ''.join(text_parts)
    
    print("📝 AI Response:")
    print(full_response)
    
    if citations:
        print(f"\n📚 Citations ({len(citations)}):")
        for i, citation in enumerate(citations, 1):
            doc_name = citation.get('document_name', 'Unknown')
            page = citation.get('page_number', 'Unknown')
            print(f"   [{i}] {doc_name} - Page {page}")
    
    print("\n" + "="*60)

def main():
    print("🧪 TESTING AI RESPONSES - PERPLEXITY STYLE")
    print("="*60)
    
    # Upload a document first
    print("📤 Uploading test document...")
    with open("uploads/Final Report.pdf", "rb") as f:
        files = {"file": ("Final Report.pdf", f, "application/pdf")}
        response = requests.post(f"{BASE_URL}/api/documents/upload", files=files)
    
    if response.status_code == 200:
        print("✅ Document uploaded successfully")
    else:
        print("❌ Upload failed")
        return
    
    # Test different types of queries
    queries = [
        "What is this document about?",
        "What are the main findings?",
        "How does the methodology work?",
        "Why is this research important?",
        "Summarize the key results"
    ]
    
    for query in queries:
        test_ai_response(query)

if __name__ == "__main__":
    main()