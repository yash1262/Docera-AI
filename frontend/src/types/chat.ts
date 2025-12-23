export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  citations?: Citation[]
  toolCalls?: ToolCall[]
  uiComponents?: UIComponent[]
}

export interface Citation {
  id: string
  documentId?: string
  documentName?: string
  pageNumber: number
  textSnippet: string
  confidence: number
  coordinates?: {
    x: number
    y: number
    width: number
    height: number
  }
}

export interface ToolCall {
  id: string
  name: string
  status: 'thinking' | 'executing' | 'completed' | 'error'
  description: string
  result?: Record<string, any>
}

export interface UIComponent {
  type: 'chart' | 'table' | 'card' | 'list'
  data: Record<string, any>
  props?: Record<string, any>
}

export interface StreamChunk {
  type: 'text' | 'tool_call' | 'citation' | 'ui_component' | 'done'
  content: any
  timestamp: string
}

export interface ChatRequest {
  message: string
  conversationId?: string
  stream?: boolean
}

export interface Conversation {
  id: string
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}