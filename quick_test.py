#!/usr/bin/env python3
import requests
import json

print("🔍 CHECKING CURRENT DOCUMENTS")
response = requests.get("http://localhost:8000/api/documents")
if response.status_code == 200:
    docs = response.json().get("documents", [])
    print(f"📚 Current documents: {len(docs)}")
    for doc in docs:
        print(f"   - {doc['filename']} (ID: {doc['id'][:8]}...)")
else:
    print("❌ Failed to get documents")

if docs:
    print(f"\n🤖 Testing query with latest document...")
    query = "What is this document about?"
    
    response = requests.post(
        "http://localhost:8000/api/chat",
        json={"message": query, "stream": True},
        headers={"Accept": "text/event-stream"},
        stream=True,
        timeout=15
    )
    
    if response.status_code == 200:
        print("📝 AI Response:")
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
                            print(chunk.get('content', ''), end='', flush=True)
                    except:
                        pass
        print("\n✅ Response completed")
    else:
        print(f"❌ Chat failed: {response.status_code}")
else:
    print("⚠️ No documents to test with")