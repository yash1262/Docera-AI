#!/usr/bin/env python3
"""
Test multiple queries to ensure AI responses are document-specific
"""

import requests
import json
import time

def test_query(query):
    """Test a single query and return the response"""
    base_url = "http://localhost:8000/api"
    
    print(f"\n🤖 Query: '{query}'")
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
            return full_response, citations
            
        else:
            print(f"❌ Error: {response.status_code}")
            return None, []
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return None, []

def main():
    print("🧪 TESTING MULTIPLE DOCUMENT-SPECIFIC QUERIES")
    print("=" * 60)
    
    # Test various types of queries
    test_queries = [
        "What courses are required for this program?",
        "What are the admission requirements?", 
        "Tell me about the capstone requirements",
        "What GPA is required?",
        "What background knowledge is needed?"
    ]
    
    for query in test_queries:
        response, citations = test_query(query)
        
        if response:
            # Check if response is document-specific
            if "computer-science-tandon-ms.pdf" in response.lower() or any("computer-science-tandon-ms.pdf" in str(c) for c in citations):
                print("✅ Document-specific response")
            else:
                print("⚠️ Response may not be document-specific")
            
            print(f"📊 Response length: {len(response)} chars, Citations: {len(citations)}")
        else:
            print("❌ No response received")
        
        print("=" * 40)
        time.sleep(1)  # Brief pause between queries
    
    print("\n✅ All tests completed!")

if __name__ == "__main__":
    main()