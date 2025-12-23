#!/usr/bin/env python3
"""
Simple test to check if AI responses are document-specific
"""

import requests
import json
import time

def test_document_responses():
    print("🧪 TESTING DOCUMENT-SPECIFIC AI RESPONSES")
    print("=" * 60)
    
    base_url = "http://localhost:8000/api"
    
    # Check what documents are available
    try:
        response = requests.get(f"{base_url}/documents")
        if response.status_code == 200:
            docs = response.json().get("documents", [])
            print(f"📚 Available documents: {len(docs)}")
            for doc in docs:
                print(f"   - {doc['filename']} ({doc['page_count']} pages)")
        else:
            print("❌ Could not fetch documents")
            return
    except Exception as e:
        print(f"❌ Error: {e}")
        return
    
    if not docs:
        print("❌ No documents available for testing")
        return
    
    # Test with specific queries
    test_queries = [
        "What is this document about?",
        "What are the main findings?",
        "Tell me about the methodology",
        "What are the key results?",
        "Summarize the conclusions"
    ]
    
    for query in test_queries:
        print(f"\n🤖 Testing Query: '{query}'")
        print("-" * 50)
        
        try:
            # Test search first
            search_response = requests.get(f"{base_url}/documents/search", params={"q": query})
            if search_response.status_code == 200:
                search_data = search_response.json()
                results = search_data.get("results", [])
                print(f"🔍 Search found {len(results)} results")
                
                if results:
                    for i, result in enumerate(results[:2], 1):
                        print(f"   [{i}] Page {result['page_number']}: {result['text_snippet'][:100]}...")
                else:
                    print("   No search results found")
            
            # Test chat response
            chat_response = requests.post(
                f"{base_url}/chat",
                json={"message": query, "stream": False},
                timeout=30
            )
            
            if chat_response.status_code == 200:
                print("✅ Chat response received")
            else:
                print(f"❌ Chat failed: {chat_response.status_code}")
                
        except Exception as e:
            print(f"❌ Error: {e}")
        
        time.sleep(1)  # Brief pause between queries
    
    print("\n" + "=" * 60)
    print("✅ Test completed")

if __name__ == "__main__":
    test_document_responses()