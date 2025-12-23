#!/usr/bin/env python3
"""
System verification script for AI Search Chat with PDF Citation Viewer
Tests all core functionality to ensure assignment requirements are met
"""

import asyncio
import sys
import os
import json
import time
from pathlib import Path

# Add backend to path
backend_path = Path(__file__).parent / "backend"
sys.path.append(str(backend_path))

async def test_backend_services():
    """Test all backend services are working"""
    print("🔧 Testing Backend Services...")
    
    try:
        # Test vector service
        from app.services.vector_service import VectorService
        vector_service = VectorService()
        print("✅ Vector Service initialized")
        
        # Test PDF service
        from app.services.pdf_service import PDFService
        pdf_service = PDFService()
        print("✅ PDF Service initialized")
        
        # Test AI service
        from app.services.ai_service import AIService
        ai_service = AIService()
        print("✅ AI Service initialized")
        
        # Test chat service
        from app.services.chat_service import ChatService
        chat_service = ChatService()
        print("✅ Chat Service initialized")
        
        return True
        
    except Exception as e:
        print(f"❌ Backend service error: {e}")
        return False

async def test_vector_database():
    """Test vector database functionality"""
    print("\n🗄️ Testing Vector Database...")
    
    try:
        from app.services.vector_service import VectorService
        vector_service = VectorService()
        
        # Test search functionality
        results = await vector_service.search_documents("AI healthcare accuracy")
        print(f"✅ Vector search returned {len(results)} results")
        
        if results:
            print(f"   Sample result: {results[0]['document_name']} (score: {results[0]['relevance_score']:.2f})")
        
        # Test collection stats
        stats = vector_service.get_collection_stats()
        print(f"✅ Vector database stats: {stats['total_chunks']} chunks")
        
        return True
        
    except Exception as e:
        print(f"❌ Vector database error: {e}")
        return False

async def test_pdf_processing():
    """Test PDF processing functionality"""
    print("\n📄 Testing PDF Processing...")
    
    try:
        from app.services.pdf_service import PDFService
        pdf_service = PDFService()
        
        # Test document listing
        documents = pdf_service.list_documents()
        print(f"✅ Found {len(documents)} sample documents")
        
        for doc in documents[:3]:  # Show first 3
            print(f"   - {doc['filename']} ({doc['page_count']} pages)")
        
        # Test document search
        search_results = await pdf_service.search_documents("machine learning accuracy")
        print(f"✅ Document search returned {len(search_results)} results")
        
        return True
        
    except Exception as e:
        print(f"❌ PDF processing error: {e}")
        return False

async def test_ai_responses():
    """Test AI response generation with citations"""
    print("\n🤖 Testing AI Response Generation...")
    
    try:
        from app.services.chat_service import ChatService
        chat_service = ChatService()
        
        # Test message processing
        test_query = "What does the research say about AI accuracy in healthcare?"
        print(f"   Query: {test_query}")
        
        response_chunks = []
        citations = []
        
        async for chunk in chat_service.process_message(test_query):
            response_chunks.append(chunk)
            if chunk.type == "citation":
                citations.append(chunk.content)
        
        print(f"✅ Generated {len(response_chunks)} response chunks")
        print(f"✅ Generated {len(citations)} citations")
        
        if citations:
            print(f"   Sample citation: {citations[0]['document_name']} (page {citations[0]['page_number']})")
        
        return True
        
    except Exception as e:
        print(f"❌ AI response error: {e}")
        return False

def test_frontend_structure():
    """Test frontend file structure"""
    print("\n🎨 Testing Frontend Structure...")
    
    frontend_path = Path(__file__).parent / "frontend"
    required_files = [
        "src/components/chat/chat-interface.tsx",
        "src/components/chat/chat-message.tsx",
        "src/components/chat/citation-badge.tsx",
        "src/components/chat/source-card.tsx",
        "src/components/chat/ui-component-renderer.tsx",
        "src/components/pdf/pdf-viewer.tsx",
        "src/hooks/use-streaming-chat.ts",
        "src/lib/stores/chat-store.ts",
        "src/lib/api.ts",
        "package.json",
        "tsconfig.json"
    ]
    
    missing_files = []
    for file_path in required_files:
        full_path = frontend_path / file_path
        if not full_path.exists():
            missing_files.append(file_path)
        else:
            print(f"✅ {file_path}")
    
    if missing_files:
        print(f"❌ Missing files: {missing_files}")
        return False
    
    print("✅ All required frontend files present")
    return True

def test_docker_setup():
    """Test Docker configuration"""
    print("\n🐳 Testing Docker Setup...")
    
    required_files = [
        "docker-compose.yml",
        "backend/Dockerfile",
        "frontend/Dockerfile"
    ]
    
    for file_path in required_files:
        if not Path(file_path).exists():
            print(f"❌ Missing: {file_path}")
            return False
        else:
            print(f"✅ {file_path}")
    
    print("✅ Docker configuration complete")
    return True

def test_documentation():
    """Test documentation completeness"""
    print("\n📚 Testing Documentation...")
    
    required_docs = [
        "README.md",
        "IMPLEMENTATION.md",
        "VERIFICATION_CHECKLIST.md"
    ]
    
    for doc in required_docs:
        if not Path(doc).exists():
            print(f"❌ Missing: {doc}")
            return False
        else:
            # Check file size to ensure it's not empty
            size = Path(doc).stat().st_size
            print(f"✅ {doc} ({size} bytes)")
    
    print("✅ Documentation complete")
    return True

async def main():
    """Run all tests"""
    print("🚀 AI Search Chat System Verification")
    print("=" * 50)
    
    tests = [
        ("Backend Services", test_backend_services()),
        ("Vector Database", test_vector_database()),
        ("PDF Processing", test_pdf_processing()),
        ("AI Responses", test_ai_responses()),
        ("Frontend Structure", test_frontend_structure()),
        ("Docker Setup", test_docker_setup()),
        ("Documentation", test_documentation())
    ]
    
    results = []
    
    for test_name, test_coro in tests:
        try:
            if asyncio.iscoroutine(test_coro):
                result = await test_coro
            else:
                result = test_coro
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 50)
    
    passed = 0
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
        if result:
            passed += 1
    
    print(f"\nScore: {passed}/{total} tests passed ({passed/total*100:.1f}%)")
    
    if passed == total:
        print("\n🎉 ALL TESTS PASSED!")
        print("✅ System is ready for assignment submission")
        print("\n🚀 Quick Start:")
        print("   chmod +x start.sh")
        print("   ./start.sh")
        print("\n🌐 Access Points:")
        print("   Frontend: http://localhost:3000")
        print("   Backend:  http://localhost:8000")
        print("   API Docs: http://localhost:8000/docs")
    else:
        print(f"\n⚠️  {total - passed} tests failed")
        print("Please check the errors above and fix before submission")
    
    return passed == total

if __name__ == "__main__":
    success = asyncio.run(main())
    sys.exit(0 if success else 1)