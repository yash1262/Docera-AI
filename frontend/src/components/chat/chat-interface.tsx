'use client'

import { useState, useRef, useEffect } from 'react'
import { useChatStore } from '@/lib/stores/chat-store'
import { ChatMessage } from './chat-message'
import { ChatInput } from './chat-input'
import { TypingIndicator } from './typing-indicator'
import { ToolCallIndicator } from './tool-call-indicator'
import { WelcomeScreen } from './welcome-screen'
import { DocumentUpload } from './document-upload'
import { PDFViewer } from '../pdf/pdf-viewer'
import { useStreamingChat } from '@/hooks/use-streaming-chat'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Plus, X } from 'lucide-react'

export function ChatInterface() {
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
  
  const { sendMessage } = useStreamingChat()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [inputValue, setInputValue] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, currentStreamingMessage, activeToolCalls])

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isStreaming) return
    
    setInputValue('')
    await sendMessage(message)
  }

  const handleUploadComplete = (document: any) => {
    setUploadedDocuments(prev => [...prev, document])
    setShowUpload(false)
    
    // Send a message about the uploaded document
    const uploadMessage = `I've uploaded "${document.filename}". You can now ask questions about this document.`
    handleSendMessage(uploadMessage)
  }

  const hasMessages = messages.length > 0 || currentStreamingMessage || activeToolCalls.length > 0

  return (
    <div className="flex h-full bg-white">
      {/* Main Chat Area */}
      <div className={`flex flex-col transition-all duration-300 ${isPdfViewerOpen ? 'w-1/2' : 'w-full'}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-400 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">PLEXI</h1>
              <p className="text-sm text-gray-500">
                The Knowledge Network
                {uploadedDocuments.length > 0 && (
                  <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs">
                    {uploadedDocuments.length} document{uploadedDocuments.length > 1 ? 's' : ''} uploaded
                  </span>
                )}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Upload Button */}
            <button
              onClick={() => setShowUpload(!showUpload)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
            >
              {showUpload ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showUpload ? 'Cancel' : 'Upload PDF'}
            </button>
            
            {hasMessages && (
              <button
                onClick={clearMessages}
                className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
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
              className="border-b border-gray-200 bg-gray-50 overflow-hidden"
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
            <WelcomeScreen onSendMessage={handleSendMessage} />
          ) : (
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
                  >
                    <ChatMessage message={message} />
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
                >
                  <ChatMessage 
                    message={currentStreamingMessage as any} 
                    isStreaming={true}
                  />
                </motion.div>
              )}

              {/* Typing Indicator */}
              {isTyping && !currentStreamingMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <TypingIndicator />
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 bg-white">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <ChatInput
              value={inputValue}
              onChange={setInputValue}
              onSend={handleSendMessage}
              disabled={isStreaming}
              placeholder="Ask me anything about your documents..."
              showUpload={showUpload}
              setShowUpload={setShowUpload}
            />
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