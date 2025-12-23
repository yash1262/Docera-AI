'use client'

import { ToolCall } from '@/types/chat'
import { Search, FileText, Brain, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { motion } from 'framer-motion'

interface ToolCallIndicatorProps {
  toolCall: ToolCall
}

const toolIcons = {
  thinking: Brain,
  searching_documents: Search,
  retrieving_pdf: FileText,
  analyzing_content: Brain,
  generating_response: Brain,
}

const statusColors = {
  thinking: 'text-blue-600 bg-blue-50',
  executing: 'text-orange-600 bg-orange-50',
  completed: 'text-green-600 bg-green-50',
  error: 'text-red-600 bg-red-50',
}

export function ToolCallIndicator({ toolCall }: ToolCallIndicatorProps) {
  const Icon = toolIcons[toolCall.name as keyof typeof toolIcons] || Brain
  const colorClass = statusColors[toolCall.status]

  const getStatusIcon = () => {
    switch (toolCall.status) {
      case 'executing':
        return <Loader2 className="w-3 h-3 animate-spin" />
      case 'completed':
        return <CheckCircle className="w-3 h-3" />
      case 'error':
        return <XCircle className="w-3 h-3" />
      default:
        return null
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
    >
      {/* Tool Icon */}
      <div className={`p-2 rounded-lg ${colorClass}`}>
        <Icon className="w-4 h-4" />
      </div>

      {/* Content */}
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900">
            {toolCall.description}
          </span>
          {getStatusIcon()}
        </div>
        
        {toolCall.result && (
          <div className="text-xs text-gray-600 mt-1">
            {typeof toolCall.result === 'string' 
              ? toolCall.result 
              : JSON.stringify(toolCall.result)
            }
          </div>
        )}
      </div>

      {/* Status Badge */}
      <div className={`px-2 py-1 rounded-full text-xs font-medium ${colorClass}`}>
        {toolCall.status}
      </div>
    </motion.div>
  )
}