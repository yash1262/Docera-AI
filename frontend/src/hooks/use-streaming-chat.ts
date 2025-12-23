import { useState, useCallback } from 'react'
import { useChatStore } from '@/lib/stores/chat-store'
import { api } from '@/lib/api'
import { parseSSEData, generateId } from '@/lib/utils'
import { StreamChunk } from '@/types/chat'

export function useStreamingChat() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  
  const {
    addMessage,
    updateStreamingMessage,
    addCitation,
    addUIComponent,
    updateToolCall,
    setIsStreaming,
    setIsTyping,
    finishStreamingMessage
  } = useChatStore()

  const sendMessage = useCallback(async (message: string, conversationId?: string) => {
    try {
      setIsLoading(true)
      setError(null)
      setIsStreaming(true)
      setIsTyping(true)

      // Add user message immediately
      addMessage({
        id: generateId(),
        role: 'user',
        content: message,
        timestamp: new Date().toISOString()
      })

      // Get streaming response
      const stream = await api.streamMessage(message, conversationId)
      const reader = stream.getReader()
      const decoder = new TextDecoder()

      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) break

        // Decode the chunk
        buffer += decoder.decode(value, { stream: true })
        
        // Process complete lines
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // Keep incomplete line in buffer

        for (const line of lines) {
          if (!line.trim() || line.trim() === 'data: [DONE]') continue
          
          if (line.startsWith('data: ')) {
            const data = line.slice(6) // Remove 'data: ' prefix
            const chunk = parseSSEData(data)
            
            if (!chunk) continue

            await processStreamChunk(chunk)
          }
        }
      }

      // Finish streaming
      finishStreamingMessage()
      setIsStreaming(false)
      setIsTyping(false)
      setIsLoading(false)

    } catch (err) {
      console.error('Streaming error:', err)
      setError(err as Error)
      setIsStreaming(false)
      setIsTyping(false)
      setIsLoading(false)
      
      // Add error message
      addMessage({
        id: generateId(),
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please try again.',
        timestamp: new Date().toISOString()
      })
    }
  }, [
    addMessage,
    updateStreamingMessage,
    addCitation,
    addUIComponent,
    updateToolCall,
    setIsStreaming,
    setIsTyping,
    finishStreamingMessage
  ])

  const processStreamChunk = async (chunk: StreamChunk) => {
    switch (chunk.type) {
      case 'text':
        setIsTyping(false)
        updateStreamingMessage(chunk.content)
        // Add small delay for realistic typing effect
        await new Promise(resolve => setTimeout(resolve, 20))
        break

      case 'tool_call':
        updateToolCall(chunk.content)
        break

      case 'citation':
        // Convert snake_case to camelCase for citation fields
        const citation = chunk.content
        const convertedCitation = {
          id: citation.id,
          documentId: citation.document_id || citation.documentId,
          documentName: citation.document_name || citation.documentName,
          pageNumber: citation.page_number || citation.pageNumber,
          textSnippet: citation.text_snippet || citation.textSnippet,
          confidence: citation.confidence,
          coordinates: citation.coordinates
        }
        addCitation(convertedCitation)
        break

      case 'ui_component':
        addUIComponent(chunk.content)
        break

      case 'done':
        // Streaming complete
        break

      default:
        console.warn('Unknown chunk type:', chunk.type)
    }
  }

  return {
    sendMessage,
    isLoading,
    error
  }
}