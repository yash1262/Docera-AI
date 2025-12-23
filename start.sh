#!/bin/bash

# PLEXI - The Knowledge Network - Development Startup Script

echo "🚀 Starting PLEXI - The Knowledge Network"
echo "========================================"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create environment files if they don't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from example..."
    cp .env.example .env
    echo "⚠️  Please edit .env file and add your OpenAI API key for best experience"
fi

if [ ! -f backend/.env ]; then
    echo "📝 Creating backend/.env file..."
    cp backend/.env.example backend/.env
fi

if [ ! -f frontend/.env.local ]; then
    echo "📝 Creating frontend/.env.local file..."
    cp frontend/.env.local.example frontend/.env.local
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p backend/uploads

echo "🐳 Starting PLEXI services with Docker Compose..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check if services are running
if docker-compose ps | grep -q "Up"; then
    echo "✅ PLEXI started successfully!"
    echo ""
    echo "🌐 PLEXI Access Points:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend API: http://localhost:8000"
    echo "   API Docs: http://localhost:8000/docs"
    echo ""
    echo "📄 How to use PLEXI:"
    echo "   1. Open http://localhost:3000 in your browser"
    echo "   2. Upload a PDF document using the upload button"
    echo "   3. Ask questions about your document"
    echo "   4. Click citation badges [1], [2], [3] to view sources"
    echo ""
    echo "🎉 PLEXI is ready with real-time AI responses!"
    echo ""
    echo "📋 To view logs: docker-compose logs -f"
    echo "🛑 To stop: docker-compose down"
else
    echo "❌ Some PLEXI services failed to start. Check the logs:"
    docker-compose logs
    exit 1
fi