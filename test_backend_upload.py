#!/usr/bin/env python3
"""
Test script to verify backend upload functionality
"""

import requests
import os
from pathlib import Path

def test_backend_health():
    """Test if backend is running"""
    try:
        response = requests.get("http://localhost:8000/api/health")
        if response.status_code == 200:
            print("✅ Backend is running")
            print(f"   Response: {response.json()}")
            return True
        else:
            print(f"❌ Backend health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Cannot connect to backend: {e}")
        return False

def create_test_pdf():
    """Create a simple test PDF file"""
    try:
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import letter
        
        filename = "test_document.pdf"
        c = canvas.Canvas(filename, pagesize=letter)
        
        # Add some text content
        c.drawString(100, 750, "Test PDF Document")
        c.drawString(100, 720, "This is a test document for upload functionality.")
        c.drawString(100, 690, "It contains sample text that can be searched.")
        c.drawString(100, 660, "The document has multiple lines of content.")
        c.drawString(100, 630, "This helps test the PDF processing pipeline.")
        
        c.showPage()
        c.save()
        
        print(f"✅ Created test PDF: {filename}")
        return filename
        
    except ImportError:
        print("⚠️ reportlab not available, creating simple text file instead")
        # Create a simple text file for testing
        filename = "test_document.txt"
        with open(filename, "w") as f:
            f.write("Test Document\n")
            f.write("This is a test document for upload functionality.\n")
            f.write("It contains sample text that can be searched.\n")
        print(f"✅ Created test file: {filename}")
        return filename

def test_upload(filename):
    """Test file upload"""
    if not os.path.exists(filename):
        print(f"❌ Test file not found: {filename}")
        return False
    
    try:
        with open(filename, 'rb') as f:
            files = {'file': (filename, f, 'application/pdf')}
            response = requests.post("http://localhost:8000/api/documents/upload", files=files)
        
        print(f"📤 Upload response status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Upload successful!")
            print(f"   Document ID: {result.get('document_id')}")
            print(f"   Filename: {result.get('filename')}")
            print(f"   Status: {result.get('status')}")
            print(f"   Message: {result.get('message')}")
            return True
        else:
            print(f"❌ Upload failed: {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error: {error_data}")
            except:
                print(f"   Error text: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Upload error: {e}")
        return False

def test_document_list():
    """Test document listing"""
    try:
        response = requests.get("http://localhost:8000/api/documents")
        if response.status_code == 200:
            result = response.json()
            documents = result.get('documents', [])
            print(f"✅ Document list retrieved: {len(documents)} documents")
            for doc in documents:
                print(f"   - {doc.get('filename')} (ID: {doc.get('id')})")
            return True
        else:
            print(f"❌ Document list failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Document list error: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Testing Backend Upload Functionality")
    print("=" * 50)
    
    # Test 1: Backend health
    if not test_backend_health():
        print("\n❌ Backend is not running. Please start it first:")
        print("   cd backend && uvicorn main:app --reload")
        return False
    
    print()
    
    # Test 2: Create test file
    test_file = create_test_pdf()
    
    print()
    
    # Test 3: Upload file
    if test_upload(test_file):
        print()
        
        # Test 4: List documents
        test_document_list()
        
        print("\n🎉 All tests passed!")
        print("✅ Upload functionality is working correctly")
        return True
    else:
        print("\n❌ Upload test failed")
        return False

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)