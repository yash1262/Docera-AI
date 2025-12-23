#!/usr/bin/env python3
"""
Test script to verify PDF viewer functionality
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_document_upload():
    """Test document upload"""
    print("🔄 Testing document upload...")
    
    # Upload a test document
    with open("uploads/Final Report.pdf", "rb") as f:
        files = {"file": ("Final Report.pdf", f, "application/pdf")}
        response = requests.post(f"{BASE_URL}/api/documents/upload", files=files)
    
    if response.status_code == 200:
        result = response.json()
        print(f"✅ Document uploaded successfully: {result}")
        return result.get("document_id")
    else:
        print(f"❌ Upload failed: {response.status_code} - {response.text}")
        return None

def test_document_retrieval(doc_id):
    """Test document retrieval"""
    print(f"🔄 Testing document retrieval for ID: {doc_id}")
    
    response = requests.get(f"{BASE_URL}/api/documents/{doc_id}")
    
    if response.status_code == 200:
        document = response.json()
        print(f"✅ Document retrieved successfully")
        print(f"   - Title: {document.get('title', 'N/A')}")
        print(f"   - Pages: {document.get('page_count', 'N/A')}")
        return document
    else:
        print(f"❌ Retrieval failed: {response.status_code} - {response.text}")
        return None

def test_document_search():
    """Test document search"""
    print("🔄 Testing document search...")
    
    response = requests.get(f"{BASE_URL}/api/documents/search?q=report")
    
    if response.status_code == 200:
        results = response.json()
        print(f"✅ Search completed successfully")
        print(f"   - Found {len(results.get('results', []))} results")
        return results
    else:
        print(f"❌ Search failed: {response.status_code} - {response.text}")
        return None

def main():
    print("🚀 Starting PDF Viewer Tests\n")
    
    # Test 1: Upload document
    doc_id = test_document_upload()
    if not doc_id:
        print("❌ Cannot continue without document ID")
        return
    
    print()
    
    # Test 2: Retrieve document
    document = test_document_retrieval(doc_id)
    if not document:
        print("❌ Cannot continue without document data")
        return
    
    print()
    
    # Test 3: Search documents
    search_results = test_document_search()
    
    print("\n✅ All tests completed!")

if __name__ == "__main__":
    main()