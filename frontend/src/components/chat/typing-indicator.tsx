'use client'

import { Bot } from 'lucide-react'

export function TypingIndicator() {
  return (
    <div className="flex gap-4 justify-start">
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
        <Bot className="w-4 h-4 text-white" />
      </div>

      {/* Typing Animation */}
      <div className="inline-block px-4 py-3 bg-gray-100 rounded-2xl">
        <div className="flex items-center space-x-1">
          <span className="text-sm text-gray-600">AI is thinking</span>
          <div className="loading-dots ml-2">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </div>
  )
}