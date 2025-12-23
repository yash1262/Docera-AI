'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Shuffle, Search, Image, Mic, User, Upload, X, Bot, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { ChatMessage } from '@/components/chat/chat-message'
import { DocumentUpload } from '@/components/chat/document-upload'
import { PDFViewer } from '@/components/pdf/pdf-viewer'
import { SourceCard } from '@/components/chat/source-card'
import { ToolCallIndicator } from '@/components/chat/tool-call-indicator'
import { TypingIndicator } from '@/components/chat/typing-indicator'
import { useStreamingChat } from '@/hooks/use-streaming-chat'
import { useChatStore } from '@/lib/stores/chat-store'

export function GeminiChatInterface() {
  const [inputValue, setInputValue] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const { sendMessage } = useStreamingChat()
  const { 
    messages, 
    currentStreamingMessage, 
    activeToolCalls, 
    isStreaming, 
    isTyping,
    selectedCitation, 
    isPdfViewerOpen, 
    clearMessages 
  } = useChatStore()

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, currentStreamingMessage, activeToolCalls])

  // Listen for mini chat messages from PDF viewer
  useEffect(() => {
    const handlePdfMiniChat = (event: CustomEvent) => {
      const { message } = event.detail
      if (message && !isStreaming) {
        sendMessage(message)
      }
    }

    window.addEventListener('pdfMiniChat', handlePdfMiniChat as EventListener)
    return () => {
      window.removeEventListener('pdfMiniChat', handlePdfMiniChat as EventListener)
    }
  }, [sendMessage, isStreaming])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || isStreaming) return
    
    setInputValue('')
    await sendMessage(inputValue.trim())
  }

  const handleUploadComplete = (document: any) => {
    setUploadedDocuments(prev => [...prev, document])
    setShowUpload(false)
    
    // Send a message about the uploaded document
    const uploadMessage = `I've uploaded "${document.filename}". You can now ask questions about this document.`
    handleQuickMessage(uploadMessage)
  }

  const handleQuickMessage = async (message: string) => {
    if (isStreaming) return
    await sendMessage(message)
  }

  const hasMessages = messages.length > 0 || currentStreamingMessage || activeToolCalls.length > 0

  return (
    <div className="flex h-screen bg-gradient-to-b from-blue-50 to-purple-50 dark:from-black dark:to-black font-poppins">
      {/* Main Content Area */}
      <div className={`flex flex-col transition-all duration-300 ${isPdfViewerOpen ? 'w-1/2' : 'w-full'}`}>
        {/* Navigation Bar */}
        <nav className="bg-white/60 dark:bg-black/80 backdrop-blur-sm py-5">
          <div className="container mx-auto px-6">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-700 transform rotate-45 translate-x-2"></div>
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-800 transform -rotate-45 -translate-x-2"></div>
                </div>
                <span className="text-xl font-bold text-blue-600 font-poppins">Docera AI</span>
              </div>

              {/* Navigation Links */}
              <div className="hidden md:flex items-center gap-8">
                <Link href="/" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white font-medium transition-colors">Home</Link>
                <a href="#about" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white font-medium transition-colors">About</a>
                <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white font-medium transition-colors">How It Works</a>
                <a href="#blog" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white font-medium transition-colors">Blog</a>
                <a href="#teams" className="text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white font-medium transition-colors">Teams</a>
              </div>

              {/* Get Started Button */}
              <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium transition-all duration-300 hover:scale-105">
                Get Started
              </button>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <div className="flex-1 relative overflow-hidden">
          {/* Wave Decoration at bottom */}
          <div className="absolute bottom-0 left-0 right-0 z-10">
            <svg viewBox="0 0 1200 120" className="w-full h-24 fill-white dark:fill-gray-900">
              <path d="M0,60 C300,120 900,0 1200,60 L1200,120 L0,120 Z"></path>
            </svg>
          </div>

          {/* 3D Objects */}
          <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 z-10">
            <div className="flex gap-8">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-400/40 to-purple-400/40 rounded-full backdrop-blur-sm border border-white/30"></div>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-400/40 to-pink-400/40 rounded-full backdrop-blur-sm border border-white/30 mt-12"></div>
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500/40 to-blue-600/40 rounded-full backdrop-blur-sm border border-white/30 -mt-8"></div>
            </div>
          </div>

          {/* 3D Objects */}
          <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 z-10">
            <div className="flex gap-8">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-400/40 to-purple-400/40 rounded-full backdrop-blur-sm border border-white/30"></div>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-400/40 to-pink-400/40 rounded-full backdrop-blur-sm border border-white/30 mt-12"></div>
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500/40 to-blue-600/40 rounded-full backdrop-blur-sm border border-white/30 -mt-8"></div>
            </div>
          </div>

          <div className="relative z-20 flex flex-col h-full">
            {!hasMessages ? (
              // Hero Content - Initial State (No Chat Card)
              <div className="flex-1 flex flex-col justify-center px-6">
                <div className="text-center max-w-4xl mx-auto">
                  {/* Badge */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 mb-8"
                  >
                    <span className="text-gray-600 dark:text-gray-300 text-sm font-medium font-poppins">AI-Powered Document Intelligence Platform</span>
                  </motion.div>

                  {/* Main Headline */}
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-6xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6 leading-tight"
                  >
                    Transform Your Documents with AI
                  </motion.h1>

                  {/* Subheadline */}
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed"
                  >
                    Upload PDFs, ask questions, and get instant AI-powered answers with precise citations. Experience intelligent document analysis like never before.
                  </motion.p>

                  {/* CTA Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    className="mb-16"
                  >
                    <button
                      onClick={() => setShowUpload(true)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-10 py-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
                    >
                      Upload Document to Start
                    </button>
                  </motion.div>
                </div>
              </div>
            ) : (
              // Chat Messages Area
              <div className="flex-1 overflow-y-auto px-6 py-8">
                <div className="max-w-4xl mx-auto space-y-6">
                  {/* Existing Messages */}
                  <AnimatePresence>
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="flex gap-4"
                      >
                        {/* Avatar */}
                        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center">
                          {message.role === 'user' ? (
                            <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-white" />
                            </div>
                          ) : (
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                              <Bot className="w-4 h-4 text-white" />
                            </div>
                          )}
                        </div>

                        {/* Message Content */}
                        <div className="flex-1">
                          <ChatMessage message={message} />
                          
                          {/* Source Cards */}
                          {message.role === 'assistant' && message.citations && message.citations.length > 0 && (
                            <div className="mt-4">
                              <h4 className="text-sm font-medium text-gray-700 mb-2 font-poppins">Sources</h4>
                              <div className="flex flex-wrap gap-2">
                                {message.citations.map((citation, index) => (
                                  <motion.div
                                    key={citation.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: index * 0.1 }}
                                  >
                                    <SourceCard citation={citation} />
                                  </motion.div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {/* Active Tool Calls */}
                  <AnimatePresence>
                    {activeToolCalls.map((toolCall) => (
                      <motion.div
                        key={toolCall.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ToolCallIndicator toolCall={toolCall} />
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {/* Streaming Message */}
                  {currentStreamingMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex gap-4"
                    >
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <ChatMessage message={currentStreamingMessage as any} isStreaming={true} />
                      </div>
                    </motion.div>
                  )}

                  {/* Typing Indicator */}
                  {isTyping && !currentStreamingMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-4"
                    >
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <TypingIndicator />
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              </div>
            )}

            {/* Chat Interface Card - Only show when no messages */}
            {!hasMessages && (
              <div className="relative z-30 px-6 pb-8">
                <div className="max-w-4xl mx-auto">
                  {/* Upload Section */}
                  <AnimatePresence>
                    {showUpload && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="mb-4 overflow-hidden"
                      >
                        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white font-poppins">Upload Document</h3>
                            <button
                              onClick={() => setShowUpload(false)}
                              className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                          <DocumentUpload onUploadComplete={handleUploadComplete} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Main Chat Card - Only when no messages */}
                  <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden max-w-4xl mx-auto">
                    {/* Chat Input */}
                    <form onSubmit={handleSubmit} className="p-6">
                      <div className="relative">
                        <input
                          type="text"
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder="Ask Any Things..."
                          disabled={isStreaming}
                          className="w-full px-4 py-4 text-lg bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50 font-poppins"
                        />
                      </div>
                    </form>

                    {/* Bottom Toolbar */}
                    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                      {/* Left Side Icons */}
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => setShowUpload(!showUpload)}
                          className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          title="Upload Document"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                        
                        <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                          <Shuffle className="w-5 h-5" />
                        </button>
                        
                        <button 
                          type="submit"
                          onClick={handleSubmit}
                          className="flex items-center gap-2 px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                          <Search className="w-4 h-4" />
                          <span className="text-sm font-medium font-poppins">Search</span>
                        </button>
                        
                        <button className="flex items-center gap-2 px-3 py-2 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                          <Image className="w-4 h-4" />
                          <span className="text-sm font-medium font-poppins">Create Image</span>
                        </button>
                      </div>

                      {/* Right Side Icons */}
                      <div className="flex items-center gap-3">
                        <button className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                          <Mic className="w-5 h-5" />
                        </button>
                        
                        <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Document Status */}
                  {uploadedDocuments.length > 0 && (
                    <div className="mt-4 text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-poppins">
                        {uploadedDocuments.length} document{uploadedDocuments.length > 1 ? 's' : ''} uploaded
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Chat Input for Messages - Only show when there are messages */}
            {hasMessages && (
              <div className="relative z-30 px-6 pb-8">
                <div className="max-w-4xl mx-auto">
                  <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-6">
                      <div className="relative">
                        <input
                          type="text"
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder="Continue the conversation..."
                          disabled={isStreaming}
                          className="w-full px-4 py-4 text-lg bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50 font-poppins"
                        />
                        <button
                          type="submit"
                          disabled={!inputValue.trim() || isStreaming}
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50"
                        >
                          <Search className="w-5 h-5" />
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PDF Viewer Panel */}
      <AnimatePresence>
        {isPdfViewerOpen && selectedCitation && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '50%', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-l border-gray-200 bg-white overflow-hidden"
          >
            <PDFViewer citation={selectedCitation} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}