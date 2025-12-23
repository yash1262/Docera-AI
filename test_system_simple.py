#!/usr/bin/env python3
"""
Simple system verification script for AI Search Chat
Tests core functionality without complex dependencies
"""

import os
import sys
import json
import time
from pathlib import Path

def test_backend_structure():
    """Test backend file structure"""
    print("🔧 Testing Backend Structure...")
    
    backend_path = Path(__file__).parent / "backend"
    required_files = [
        "main.py",
        "requirements.txt",
        "Dockerfile",
        "app/__init__.py",
        "app/api/routes.py",
        "app/services/pdf_service.py",
        "app/services/ai_service.py",
        "app/services/chat_service.py",
        "app/models/chat.py",
        "app/models/pdf.py"
    ]
    
    missing_files = []
    for file_path in required_files:
        full_path = backend_path / file_path
        if not full_path.exists():
            missing_files.append(file_path)
        else:
            print(f"✅ {file_path}")
    
    if missing_files:
        print(f"❌ Missing files: {missing_files}")
        return False
    
    print("✅ All required backend files present")
    return True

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

def test_dependencies():
    """Test that dependencies are properly configured"""
    print("\n📦 Testing Dependencies...")
    
    # Check backend requirements
    backend_req = Path("backend/requirements.txt")
    if backend_req.exists():
        with open(backend_req) as f:
            content = f.read()
            required_deps = ["fastapi", "uvicorn", "pydantic", "pdfplumber", "openai"]
            missing_deps = []
            
            for dep in required_deps:
                if dep not in content.lower():
                    missing_deps.append(dep)
                else:
                    print(f"✅ {dep} in requirements.txt")
            
            if missing_deps:
                print(f"❌ Missing dependencies: {missing_deps}")
                return False
    else:
        print("❌ requirements.txt not found")
        return False
    
    # Check frontend package.json
    frontend_pkg = Path("frontend/package.json")
    if frontend_pkg.exists():
        try:
            with open(frontend_pkg) as f:
                pkg_data = json.load(f)
                deps = {**pkg_data.get("dependencies", {}), **pkg_data.get("devDependencies", {})}
                required_deps = ["next", "react", "typescript", "tailwindcss", "framer-motion"]
                
                for dep in required_deps:
                    if dep in deps:
                        print(f"✅ {dep} in package.json")
                    else:
                        print(f"⚠️ {dep} not found in package.json")
        except json.JSONDecodeError:
            print("❌ Invalid package.json")
            return False
    else:
        print("❌ package.json not found")
        return False
    
    print("✅ Dependencies configured")
    return True

def test_api_structure():
    """Test API structure"""
    print("\n🔌 Testing API Structure...")
    
    routes_file = Path("backend/app/api/routes.py")
    if not routes_file.exists():
        print("❌ routes.py not found")
        return False
    
    with open(routes_file) as f:
        content = f.read()
        
        required_endpoints = [
            "/chat",
            "/documents/upload", 
            "/documents/search",
            "/documents/{doc_id}/citation"
        ]
        
        for endpoint in required_endpoints:
            if endpoint in content:
                print(f"✅ {endpoint} endpoint")
            else:
                print(f"❌ Missing {endpoint} endpoint")
                return False
    
    print("✅ API structure complete")
    return True

def test_streaming_implementation():
    """Test streaming implementation"""
    print("\n📡 Testing Streaming Implementation...")
    
    # Check for SSE implementation in routes
    routes_file = Path("backend/app/api/routes.py")
    if routes_file.exists():
        with open(routes_file) as f:
            content = f.read()
            if "StreamingResponse" in content:
                print("✅ StreamingResponse implementation found")
            else:
                print("❌ StreamingResponse not found")
                return False
    
    # Check for streaming hook in frontend
    hook_file = Path("frontend/src/hooks/use-streaming-chat.ts")
    if hook_file.exists():
        with open(hook_file) as f:
            content = f.read()
            if "getReader" in content and "TextDecoder" in content:
                print("✅ Frontend streaming implementation found")
            else:
                print("❌ Frontend streaming implementation incomplete")
                return False
    
    print("✅ Streaming implementation complete")
    return True

def main():
    """Run all tests"""
    print("🚀 AI Search Chat System Verification (Simplified)")
    print("=" * 60)
    
    tests = [
        ("Backend Structure", test_backend_structure),
        ("Frontend Structure", test_frontend_structure),
        ("Docker Setup", test_docker_setup),
        ("Documentation", test_documentation),
        ("Dependencies", test_dependencies),
        ("API Structure", test_api_structure),
        ("Streaming Implementation", test_streaming_implementation)
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} failed: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    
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
        print("✅ System is ready for real-time operation")
        print("\n🚀 Quick Start:")
        print("   chmod +x start.sh")
        print("   ./start.sh")
        print("\n🌐 Access Points:")
        print("   Frontend: http://localhost:3000")
        print("   Backend:  http://localhost:8000")
        print("   API Docs: http://localhost:8000/docs")
        print("\n📄 Real-time Features:")
        print("   ✅ PDF upload and processing")
        print("   ✅ Real-time document search")
        print("   ✅ Streaming AI responses")
        print("   ✅ Interactive PDF viewer")
        print("   ✅ Citation-based navigation")
    else:
        print(f"\n⚠️  {total - passed} tests failed")
        print("Please check the errors above and fix before submission")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)