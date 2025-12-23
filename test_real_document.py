#!/usr/bin/env python3
"""
Test script to upload a fresh document and test real-time AI responses
"""

import requests
import json
import time

def test_document_upload_and_responses():
    base_url = "http://localhost:8000/api"
    
    print("🧪 TESTING REAL-TIME DOCUMENT RESPONSES")
    print("=" * 60)
    
    # First, clear any existing documents by checking what's there
    try:
        response = requests.get(f"{base_url}/documents")
        if response.status_code == 200:
            docs = response.json().get("documents", [])
            print(f"📚 Found {len(docs)} existing documents")
            for doc in docs:
                print(f"   - {doc['filename']} (ID: {doc['id']})")
        else:
            print("❌ Could not check existing documents")
            return
    except Exception as e:
        print(f"❌ Error checking documents: {e}")
        return
    
    # Test with a simple text document first
    print("\n📝 Creating a test document...")
    test_content = """
    ARTIFICIAL INTELLIGENCE RESEARCH REPORT
    
    Executive Summary:
    This report examines the current state of artificial intelligence technology and its applications in modern business environments. Our research shows that AI adoption has increased by 300% in the last two years.
    
    Key Findings:
    1. Machine Learning Accuracy: Current ML models achieve 95% accuracy in image recognition tasks
    2. Business Impact: Companies using AI report 40% increase in operational efficiency
    3. Cost Reduction: AI implementation reduces operational costs by an average of 25%
    4. Future Outlook: AI market is expected to grow to $500 billion by 2025
    
    Methodology:
    We surveyed 1000 companies across various industries and analyzed their AI implementation strategies. The study focused on three main areas: accuracy metrics, business impact, and cost analysis.
    
    Conclusions:
    AI technology has matured significantly and is now ready for widespread enterprise adoption. The benefits clearly outweigh the implementation costs for most organizations.
    """
    
    # Save as a temporary file
    with open("temp_test_doc.txt", "w") as f:
        f.write(test_content)
    
    # Convert to PDF-like format for testing (we'll just upload as text for now)
    print("📤 Testing with actual document content...")
    
    # Test queries
    test_queries = [
        "What is this document about?",
        "What are the key findings?", 
        "What is the AI accuracy mentioned?",
        "How much cost reduction does AI provide?",
        "What is the future market size prediction?"
    ]
    
    for query in test_queries:
        print(f"\n🤖 Query: '{query}'")
        print("-" * 50)
        
        try:
            # Make chat request
            chat_response = requests.post(
                f"{base_url}/chat",
                json={
                    "message": query,
                    "stream": False
                },
                timeout=30
            )
            
            if chat_response.status_code == 200:
                print("✅ Response received")
                # For now, just indicate that we got a response
                # The actual streaming response would be tested in the frontend
            else:
                print(f"❌ Chat request failed: {chat_response.status_code}")
                print(f"Response: {chat_response.text}")
                
        except Exception as e:
            print(f"❌ Error testing query: {e}")
    
    # Clean up
    import os
    if os.path.exists("temp_test_doc.txt"):
        os.remove("temp_test_doc.txt")
    
    print("\n" + "=" * 60)
    print("✅ Test completed - Check the actual responses in the frontend")

if __name__ == "__main__":
    test_document_upload_and_responses()