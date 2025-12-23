#!/usr/bin/env python3
"""
Test streaming chat responses to see actual AI output
"""

import requests
import json
import time

def test_streaming_chat():
    print("🧪 TESTING STREAMING CHAT RESPONSES")
    print("=" * 60)
    
    base_url = "http://localhost:8000/api"
    
    # Test query
    query = "What is this document about?"
    
    print(f"🤖 Query: '{query}'")
    print("-" * 50)
    
    try:
        # Make streaming request
        response = requests.post(
            f"{base_url}/chat",
            json={"message": query, "stream": True},
            headers={"Accept": "text/event-stream"},
            stream=True,
            timeout=30
        )
        
        if response.status_code == 200:
            print("📝 AI Response:")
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
            
            print(f"\n\n📚 Citations ({len(citations)}):")
            for i, citation in enumerate(citations, 1):
                doc_name = citation.get('document_name', 'Unknown')
                page = citation.get('page_number', 1)
                snippet = citation.get('text_snippet', '')[:100]
                print(f"   [{i}] {doc_name} - Page {page}")
                print(f"       {snippet}...")
            
            print(f"\n✅ Total response length: {len(full_response)} characters")
            
        else:
            print(f"❌ Error: {response.status_code}")
            print(response.text)
            
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_streaming_chat()