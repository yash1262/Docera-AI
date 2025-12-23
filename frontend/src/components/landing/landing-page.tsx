'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, FileText, MessageCircle, Search, Zap, ArrowLeft, Upload, Plus, X, User, Bot } from 'lucide-react'
import Link from 'next/link'
import { ChatMessage } from '@/components/chat/chat-message'
import { DocumentUpload } from '@/components/chat/document-upload'
import { PDFViewer } from '@/components/pdf/pdf-viewer'
import { SourceCard } from '@/components/chat/source-card'
import { ToolCallIndicator } from '@/components/chat/tool-call-indicator'
import { TypingIndicator } from '@/components/chat/typing-indicator'
import { useStreamingChat } from '@/hooks/use-streaming-chat'
import { useChatStore } from '@/lib/stores/chat-store'
import { ChatMessage as ChatMessageType } from '@/types/chat'

interface LandingPageProps {
  onGoBack: () => void
}

export function LandingPage({ onGoBack }: LandingPageProps) {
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

  const quickActions = [
    { icon: FileText, text: "Upload documents", action: () => setShowUpload(true) },
    { icon: MessageCircle, text: "Ask questions", action: () => handleQuickMessage("What can you tell me about the uploaded documents?") },
    { icon: Search, text: "Search content", action: () => handleQuickMessage("Search through the document content") },
    { icon: Zap, text: "Get insights", action: () => handleQuickMessage("Give me key insights from the documents") }
  ]

  const hasMessages = messages.length > 0 || currentStreamingMessage || activeToolCalls.length > 0

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 font-poppins">
      {/* Main Chat Area */}
      <div className={`flex flex-col transition-all duration-300 ${isPdfViewerOpen ? 'w-1/2' : 'w-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700/50">
          <div className="flex items-center gap-3">
            <Link href="/">
              <button className="flex items-center gap-2 px-3 py-1.5 text-gray-400 hover:text-white transition-colors duration-300 font-poppins">
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            </Link>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white font-poppins">AI Search Chat</h1>
                {uploadedDocuments.length > 0 && (
                  <p className="text-sm text-gray-400 font-poppins">
                    {uploadedDocuments.length} document{uploadedDocuments.length > 1 ? 's' : ''} uploaded
                  </p>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-400 hover:text-blue-300 hover:bg-gray-800/50 rounded-md transition-colors font-poppins"
            >
              {showUpload ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showUpload ? 'Cancel' : 'Upload PDF'}
            </button>
            
            {hasMessages && (
              <button
                onClick={clearMessages}
                className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-300 hover:bg-gray-800/50 rounded-md transition-colors font-poppins"
              >
                Clear Chat
              </button>
            )}
          </div>
        </div>

        {/* Upload Section */}
        <AnimatePresence>
          {showUpload && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="border-b border-gray-700/50 bg-gray-800/30 overflow-hidden"
            >
              <div className="p-4">
                <DocumentUpload onUploadComplete={handleUploadComplete} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {!hasMessages ? (
            // Welcome Screen - Centered like Gemini
            <div className="flex items-center justify-center h-full p-4">
              <div className="w-full max-w-2xl text-center">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="mb-12"
                >
                  <h2 className="text-4xl md:text-5xl font-light text-white mb-4 font-poppins">
                    Hi Yash
                  </h2>
                  <p className="text-xl text-gray-300 font-light font-poppins">
                    Ready to explore your documents with AI?
                  </p>
                </motion.div>

                {/* Centered Chat Input - Like Gemini */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="mb-8"
                >
                  <form onSubmit={handleSubmit} className="relative">
                    <div className="relative">
                      <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Ask me anything about your documents..."
                        disabled={isStreaming}
                        className="w-full px-6 py-4 text-lg bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 disabled:opacity-50 font-poppins"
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
                </motion.div>

                {/* Quick Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                >
                  {quickActions.map((action, index) => (
                    <motion.button
                      key={index}
                      onClick={action.action}
                      className="group p-4 bg-gray-800/30 backdrop-blur-sm border border-gray-700/30 rounded-xl hover:bg-gray-700/40 hover:border-gray-600/50 transition-all duration-300"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <action.icon className="w-6 h-6 text-gray-400 group-hover:text-white mx-auto mb-2 transition-colors duration-300" />
                      <span className="text-sm text-gray-300 group-hover:text-white transition-colors duration-300 font-poppins">
                        {action.text}
                      </span>
                    </motion.button>
                  ))}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                  className="text-center"
                >
                  <p className="text-gray-400 text-sm mb-4 font-poppins">
                    Upload PDFs • Ask questions • Get instant answers with citations
                  </p>
                  <div className="flex items-center justify-center gap-6 text-xs text-gray-500">
                    <span className="flex items-center gap-1 font-poppins">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      Real-time processing
                    </span>
                    <span className="flex items-center gap-1 font-poppins">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      AI-powered search
                    </span>
                    <span className="flex items-center gap-1 font-poppins">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      Interactive citations
                    </span>
                  </div>
                </motion.div>
              </div>
            </div>
          ) : (
            // Chat Messages - Full Perplexity-style Interface
            <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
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
                          <h4 className="text-sm font-medium text-gray-300 mb-2 font-poppins">Sources</h4>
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
          )}
        </div>

        {/* Input Area - Only show when there are messages */}
        {hasMessages && (
          <div className="border-t border-gray-700/50 bg-gray-900/50 backdrop-blur-sm">
            <div className="max-w-4xl mx-auto px-4 py-4">
              <form onSubmit={handleSubmit} className="relative">
                <div className="relative">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask me anything about your documents..."
                    disabled={isStreaming}
                    className="w-full px-6 py-4 text-lg bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all duration-300 disabled:opacity-50 font-poppins"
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
        )}
      </div>

      {/* PDF Viewer Panel */}
      <AnimatePresence>
        {isPdfViewerOpen && selectedCitation && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '50%', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-l border-gray-700/50 bg-gray-900 overflow-hidden"
          >
            <PDFViewer citation={selectedCitation} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}