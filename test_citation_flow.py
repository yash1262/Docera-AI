#!/usr/bin/env python3
import requests
import json

print("🧪 TESTING CITATION FLOW")
print("=" * 50)

response = requests.post(
    "http://localhost:8000/api/chat",
    json={"message": "What is this document about?", "stream": True},
    headers={"Accept": "text/event-stream"},
    stream=True,
    timeout=15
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
                        print(f"\n📚 Citation {len(citations)}:")
                        print(f"   id: {citation.get('id', 'MISSING')}")
                        print(f"   document_id: {citation.get('document_id', 'MISSING')}")
                        print(f"   document_name: {citation.get('document_name', 'MISSING')}")
                        print(f"   page_number: {citation.get('page_number', 'MISSING')}")
                except:
                    pass
    
    print(f"\n✅ Total citations: {len(citations)}")
    if citations and citations[0].get('document_id'):
        print("✅ Citations include document_id")
    else:
        print("❌ Citations missing document_id")
else:
    print(f"❌ Error: {response.status_code}")