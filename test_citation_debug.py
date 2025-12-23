#!/usr/bin/env python3
"""
Debug citation generation to check document_id
"""

import requests
import json

def test_citation_debug():
    print("🧪 DEBUGGING CITATION GENERATION")
    print("=" * 50)
    
    base_url = "http://localhost:8000/api"
    query = "What is this document about?"
    
    print(f"🤖 Query: '{query}'")
    print("-" * 30)
    
    try:
        response = requests.post(
            f"{base_url}/chat",
            json={"message": query, "stream": True},
            headers={"Accept": "text/event-stream"},
            stream=True,
            timeout=30
        )
        
        if response.status_code == 200:
            citations = []
            
            for line in response.iter_lines():
                if line:
                    line = line.decode('utf-8')
                    if line.startswith('data: '):
                        data = line[6:]
                        if data == '[DONE]':
                            break
                        try:
                            chunk = json.loads(data)
                            if chunk.get('type') == 'citation':
                                citation = chunk.get('content', {})
                                citations.append(citation)
                                print(f"📚 Citation found:")
                                print(f"   ID: {citation.get('id', 'MISSING')}")
                                print(f"   Document ID: {citation.get('document_id', 'MISSING')}")
                                print(f"   Document Name: {citation.get('document_name', 'MISSING')}")
                                print(f"   Page: {citation.get('page_number', 'MISSING')}")
                                print(f"   Snippet: {citation.get('text_snippet', 'MISSING')[:100]}...")
                                print("-" * 30)
                        except json.JSONDecodeError:
                            continue
            
            print(f"✅ Total citations: {len(citations)}")
            
            if citations:
                # Test document fetch with first citation
                first_citation = citations[0]
                doc_id = first_citation.get('document_id')
                if doc_id:
                    print(f"\n🔍 Testing document fetch with ID: {doc_id}")
                    doc_response = requests.get(f"{base_url}/documents/{doc_id}")
                    if doc_response.status_code == 200:
                        doc_data = doc_response.json()
                        print(f"✅ Document fetch successful: {doc_data.get('filename')}")
                        print(f"   Pages: {len(doc_data.get('pages', []))}")
                    else:
                        print(f"❌ Document fetch failed: {doc_response.status_code}")
                else:
                    print("❌ No document_id in citation")
            else:
                print("❌ No citations found")
                
        else:
            print(f"❌ Chat request failed: {response.status_code}")
            
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_citation_debug()