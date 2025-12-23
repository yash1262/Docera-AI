'use client'

import { ChatMessage as ChatMessageType } from '@/types/chat'
import { useChatStore } from '@/lib/stores/chat-store'
import { formatTimestamp } from '@/lib/utils'
import { CitationBadge } from './citation-badge'
import { SourceCard } from './source-card'
import { UIComponentRenderer } from '../ui/ui-component-renderer'
import { User, Bot } from 'lucide-react'
import { motion } from 'framer-motion'

interface ChatMessageProps {
  message: Partial<ChatMessageType>
  isStreaming?: boolean
}

export function ChatMessage({ message, isStreaming = false }: ChatMessageProps) {
  const isUser = message.role === 'user'
  const isAssistant = message.role === 'assistant'

  return (
    <div className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}

      {/* Message Content */}
      <div className={`flex-1 max-w-3xl ${isUser ? 'text-right' : 'text-left'}`}>
        {/* Message Bubble */}
        <div
          className={`inline-block px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          {message.content ? (
            <div className="whitespace-pre-wrap break-words">
              <MessageContent 
                content={message.content} 
                citations={message.citations || []}
                isStreaming={isStreaming}
              />
            </div>
          ) : isStreaming ? (
            <div className="flex items-center gap-2 text-gray-500">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-sm">AI is thinking...</span>
            </div>
          ) : (
            <div className="text-gray-500 italic">No content available</div>
          )}
        </div>

        {/* Timestamp */}
        {message.timestamp && (
          <div className={`text-xs text-gray-500 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
            {formatTimestamp(message.timestamp)}
          </div>
        )}

        {/* UI Components */}
        {isAssistant && message.uiComponents && message.uiComponents.length > 0 && (
          <div className="mt-4 space-y-3">
            {message.uiComponents.map((component, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <UIComponentRenderer component={component} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-white" />
        </div>
      )}
    </div>
  )
}

interface MessageContentProps {
  content: string
  citations: ChatMessageType['citations']
  isStreaming?: boolean
}

function MessageContent({ content, citations = [], isStreaming }: MessageContentProps) {
  // Enhanced content parsing for better formatting
  const formatContent = (text: string) => {
    // Handle bold text **text**
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    
    // Handle bullet points
    text = text.replace(/^• (.+)$/gm, '<div class="flex items-start gap-2 my-1"><span class="text-blue-600 font-bold">•</span><span>$1</span></div>')
    
    // Handle line breaks and preserve spacing
    text = text.replace(/\n\n/g, '<br><br>')
    text = text.replace(/\n/g, '<br>')
    
    return text
  }

  // Parse content and replace citation markers with badges
  const parts = content.split(/(\[\*\*\d+\*\*\]|\[\d+\])/g)
  
  return (
    <div className="prose prose-sm max-w-none">
      {parts.map((part, index) => {
        // Handle both [**1**] and [1] citation formats
        const citationMatch = part.match(/\[\*\*(\d+)\*\*\]|\[(\d+)\]/)
        
        if (citationMatch) {
          const citationNumber = parseInt(citationMatch[1] || citationMatch[2])
          const citation = citations.find(c => c.id === citationNumber.toString())
          
          if (citation) {
            return (
              <CitationBadge
                key={index}
                citation={citation}
                number={citationNumber}
              />
            )
          }
        }
        
        // Format the text content
        const formattedContent = formatContent(part)
        
        return (
          <span 
            key={index}
            dangerouslySetInnerHTML={{ __html: formattedContent }}
            className="leading-relaxed"
          />
        )
      })}
      
      {isStreaming && (
        <span className="inline-block w-2 h-5 bg-current ml-1 animate-pulse" />
      )}
    </div>
  )
}