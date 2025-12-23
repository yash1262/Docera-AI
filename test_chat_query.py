#!/usr/bin/env python3
"""
Test chat query to verify the bug fix
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_chat_query():
    """Test chat query after document upload"""
    print("🔄 Testing chat query...")
    
    # Send a chat message
    payload = {
        "message": "What is this document about?",
        "conversation_id": "test-conversation",
        "stream": False
    }
    
    response = requests.post(f"{BASE_URL}/api/chat", json=payload)
    
    if response.status_code == 200:
        result = response.json()
        print(f"✅ Chat query successful")
        print(f"   - Response: {result}")
        return result
    else:
        print(f"❌ Chat query failed: {response.status_code} - {response.text}")
        return None

def test_streaming_chat():
    """Test streaming chat"""
    print("🔄 Testing streaming chat...")
    
    payload = {
        "message": "Tell me about the main findings in this report",
        "conversation_id": "test-stream",
        "stream": True
    }
    
    response = requests.post(f"{BASE_URL}/api/chat", json=payload, stream=True)
    
    if response.status_code == 200:
        print("✅ Streaming chat started")
        chunk_count = 0
        for line in response.iter_lines():
            if line:
                line_str = line.decode('utf-8')
                if line_str.startswith('data: '):
                    data_str = line_str[6:]
                    if data_str != '[DONE]':
                        try:
                            chunk = json.loads(data_str)
                            chunk_count += 1
                            if chunk_count <= 5:  # Show first 5 chunks
                                print(f"   - Chunk {chunk_count}: {chunk.get('type', 'unknown')} - {chunk.get('content', '')[:50]}...")
                        except json.JSONDecodeError:
                            pass
                    else:
                        break
        print(f"✅ Received {chunk_count} chunks")
        return True
    else:
        print(f"❌ Streaming chat failed: {response.status_code}")
        return False

def main():
    print("🚀 Testing Chat Functionality\n")
    
    # Test regular chat
    test_chat_query()
    print()
    
    # Test streaming chat
    test_streaming_chat()
    
    print("\n✅ Chat tests completed!")

if __name__ == "__main__":
    main()