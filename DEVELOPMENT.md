# Development Guide

## Quick Start

### Option 1: Docker (Recommended)
```bash
# Clone and navigate to project
cd ai-search-chat

# Copy environment files
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local

# Edit .env files with your API keys
# Add your OpenAI API key to backend/.env

# Start all services
docker-compose up --build
```

### Option 2: Manual Setup

#### Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env
# Edit .env and add your OpenAI API key

# Start Redis (in another terminal)
redis-server

# Start backend
python main.py
```

#### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Start frontend
npm run dev
```

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │     Redis       │
│   (Next.js)     │◄──►│   (FastAPI)     │◄──►│    (Queue)      │
│                 │    │                 │    │                 │
│ • Chat UI       │    │ • SSE Streaming │    │ • Job Queue     │
│ • PDF Viewer    │    │ • PDF Processing│    │ • Session Store │
│ • Animations    │    │ • AI Integration│    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Key Features Implementation

### Real-time Streaming
- Server-Sent Events (SSE) for real-time communication
- Chunked response streaming with multiple content types
- Progressive UI component rendering

### PDF Citation System
- Click citations to open PDF viewer with smooth transitions
- Automatic highlighting of referenced text sections
- Responsive split-view layout

### Generative UI Components
- Dynamic chart rendering from AI responses
- Interactive tables and data visualizations
- Smooth animations with Framer Motion

## Development Tips

### Backend Development
- API documentation available at `http://localhost:8000/docs`
- Use `uvicorn main:app --reload` for hot reloading
- Mock AI service included for development without API keys

### Frontend Development
- TypeScript strict mode enabled
- Tailwind CSS for styling
- Zustand for state management
- React Query for server state

### Testing the Streaming
1. Start the application
2. Ask: "What are the key findings in the research papers?"
3. Watch for:
   - Tool call indicators
   - Streaming text with typing effect
   - Citation badges appearing
   - Source cards with PDF links
   - Generative UI components

## Troubleshooting

### Common Issues

**Backend won't start:**
- Check if Redis is running
- Verify Python dependencies are installed
- Check environment variables

**Frontend build errors:**
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run type-check`

**Streaming not working:**
- Check browser console for errors
- Verify backend SSE endpoint is accessible
- Test with curl: `curl -N http://localhost:8000/api/chat`

**PDF viewer not opening:**
- Check citation data structure
- Verify Framer Motion animations
- Check browser console for errors

## Performance Optimization

### Backend
- Redis for caching and queue management
- Async/await for non-blocking operations
- Streaming responses to reduce perceived latency

### Frontend
- Code splitting with Next.js App Router
- Lazy loading of PDF viewer components
- Optimized animations with Framer Motion
- Efficient state management with Zustand

## Deployment

### Production Build
```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000

# Frontend
cd frontend
npm run build
npm start
```

### Docker Production
```bash
docker-compose -f docker-compose.prod.yml up --build
```

## Contributing

1. Follow TypeScript strict typing
2. Use Prettier for code formatting
3. Add proper error handling
4. Include loading states for better UX
5. Test streaming functionality thoroughly
6. Ensure responsive design works on mobile