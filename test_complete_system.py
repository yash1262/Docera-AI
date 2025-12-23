#!/usr/bin/env python3
"""
Complete system test to verify all fixes
"""
import requests
import json
import time

BASE_URL = "http://localhost:8000"

def test_document_upload_and_query():
    """Test complete workflow: upload -> query -> verify response"""
    print("🚀 Testing Complete System Workflow\n")
    
    # Step 1: Upload document
    print("📤 Step 1: Uploading document...")
    with open("uploads/Final Report.pdf", "rb") as f:
        files = {"file": ("Final Report.pdf", f, "application/pdf")}
        response = requests.post(f"{BASE_URL}/api/documents/upload", files=files)
    
    if response.status_code != 200:
        print(f"❌ Upload failed: {response.status_code}")
        return False
    
    upload_result = response.json()
    doc_id = upload_result.get("document_id")
    print(f"✅ Document uploaded: {upload_result['filename']} (ID: {doc_id})")
    
    # Step 2: Verify document is accessible
    print("\n🔍 Step 2: Verifying document accessibility...")
    doc_response = requests.get(f"{BASE_URL}/api/documents/{doc_id}")
    if doc_response.status_code != 200:
        print(f"❌ Document not accessible: {doc_response.status_code}")
        return False
    
    document = doc_response.json()
    print(f"✅ Document accessible: {document.get('page_count', 0)} pages")
    
    # Step 3: Test specific query
    print("\n💬 Step 3: Testing AI query...")
    query = "What are the main findings of this report?"
    
    payload = {
        "message": query,
        "conversation_id": "test-workflow",
        "stream": True
    }
    
    response = requests.post(f"{BASE_URL}/api/chat", json=payload, stream=True)
    
    if response.status_code != 200:
        print(f"❌ Chat failed: {response.status_code}")
        return False
    
    print("✅ Chat started, processing response...")
    
    # Process streaming response
    text_chunks = []
    citations = []
    tool_calls = []
    
    for line in response.iter_lines():
        if line:
            line_str = line.decode('utf-8')
            if line_str.startswith('data: '):
                data_str = line_str[6:]
                if data_str == '[DONE]':
                    break
                
                try:
                    chunk = json.loads(data_str)
                    chunk_type = chunk.get('type')
                    
                    if chunk_type == 'text':
                        text_chunks.append(chunk.get('content', ''))
                    elif chunk_type == 'citation':
                        citations.append(chunk.get('content', {}))
                    elif chunk_type == 'tool_call':
                        tool_calls.append(chunk.get('content', {}))
                        
                except json.JSONDecodeError:
                    continue
    
    # Analyze results
    full_response = ''.join(text_chunks)
    
    print(f"\n📊 Results Analysis:")
    print(f"   - Response length: {len(full_response)} characters")
    print(f"   - Citations found: {len(citations)}")
    print(f"   - Tool calls: {len(tool_calls)}")
    
    # Check if response is document-specific
    if "Final Report" in full_response or len(citations) > 0:
        print("✅ Response is document-specific")
    else:
        print("❌ Response is not document-specific")
        print(f"Response preview: {full_response[:200]}...")
    
    # Display citations
    if citations:
        print(f"\n📚 Citations:")
        for i, citation in enumerate(citations, 1):
            doc_name = citation.get('document_name', 'Unknown')
            page_num = citation.get('page_number', 'Unknown')
            print(f"   [{i}] {doc_name} - Page {page_num}")
    
    return len(citations) > 0 and "Final Report" in full_response

def test_pdf_viewer_endpoint():
    """Test PDF viewer data endpoint"""
    print("\n🔍 Testing PDF Viewer Endpoint...")
    
    # Get list of documents
    docs_response = requests.get(f"{BASE_URL}/api/documents")
    if docs_response.status_code != 200:
        print("❌ Cannot get documents list")
        return False
    
    documents = docs_response.json().get('documents', [])
    if not documents:
        print("❌ No documents available")
        return False
    
    doc_id = documents[0]['id']
    print(f"📄 Testing with document: {documents[0]['filename']}")
    
    # Test document endpoint
    doc_response = requests.get(f"{BASE_URL}/api/documents/{doc_id}")
    if doc_response.status_code != 200:
        print(f"❌ Document endpoint failed: {doc_response.status_code}")
        return False
    
    document = doc_response.json()
    pages = document.get('pages', [])
    
    print(f"✅ Document endpoint working: {len(pages)} pages available")
    
    if pages:
        first_page = pages[0]
        content_length = len(first_page.get('text_content', ''))
        print(f"   - First page content: {content_length} characters")
        
        if content_length > 0:
            print("✅ PDF viewer should load successfully")
            return True
        else:
            print("❌ No content in pages")
            return False
    else:
        print("❌ No pages data")
        return False

def main():
    print("🧪 COMPLETE SYSTEM TEST")
    print("=" * 50)
    
    # Test 1: Complete workflow
    workflow_success = test_document_upload_and_query()
    
    # Test 2: PDF viewer endpoint
    pdf_viewer_success = test_pdf_viewer_endpoint()
    
    print("\n" + "=" * 50)
    print("📋 FINAL RESULTS:")
    print(f"   - Document-specific AI responses: {'✅ PASS' if workflow_success else '❌ FAIL'}")
    print(f"   - PDF viewer data loading: {'✅ PASS' if pdf_viewer_success else '❌ FAIL'}")
    
    if workflow_success and pdf_viewer_success:
        print("\n🎉 ALL TESTS PASSED! System is working correctly.")
    else:
        print("\n⚠️ Some tests failed. Check the issues above.")

if __name__ == "__main__":
    main()