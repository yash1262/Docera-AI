#!/usr/bin/env python3
"""
Test the demo document with various queries
"""

import requests
import json

def test_demo_queries():
    print("🧪 TESTING DOCERA AI DEMO DOCUMENT")
    print("=" * 60)
    
    base_url = "http://localhost:8000/api"
    
    # Test queries that showcase different features
    test_queries = [
        "What is Docera AI?",
        "What are the key technical components?",
        "How does the citation system work?", 
        "What performance metrics are mentioned?",
        "What are the main use cases for researchers?",
        "Summarize the security features",
        "What makes Docera AI different from traditional document viewers?"
    ]
    
    for i, query in enumerate(test_queries, 1):
        print(f"\n🤖 Query {i}: '{query}'")
        print("-" * 50)
        
        try:
            response = requests.post(
                f"{base_url}/chat",
                json={"message": query, "stream": True},
                headers={"Accept": "text/event-stream"},
                stream=True,
                timeout=30
            )
            
            if response.status_code == 200:
                full_response = ""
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
                                if chunk.get('type') == 'text':
                                    content = chunk.get('content', '')
                                    full_response += content
                                    print(content, end='', flush=True)
                                elif chunk.get('type') == 'citation':
                                    citations.append(chunk.get('content', {}))
                            except json.JSONDecodeError:
                                continue
                
                print(f"\n📚 Citations: {len(citations)} found")
                print(f"📊 Response length: {len(full_response)} characters")
                
                if citations:
                    print("✅ Document-specific response with proper citations")
                else:
                    print("⚠️ No citations found")
                    
            else:
                print(f"❌ Error: {response.status_code}")
                
        except Exception as e:
            print(f"❌ Error: {e}")
        
        print("=" * 40)
    
    print("\n✅ Demo document testing completed!")
    print("\n📋 UPLOAD INSTRUCTIONS:")
    print("1. Go to http://localhost:3000/chat")
    print("2. Click the upload button")
    print("3. Upload 'Docera_AI_Demo_Document.pdf'")
    print("4. Try the test queries above")
    print("5. Click citations to view PDF content")

if __name__ == "__main__":
    test_demo_queries()