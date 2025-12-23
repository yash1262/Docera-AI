'use client'

import { useState, useRef, KeyboardEvent } from 'react'
import { Send, Paperclip } from 'lucide-react'
import { motion } from 'framer-motion'

interface ChatInputProps {
  value: string
  onChange: (value: string) => void
  onSend: (message: string) => void
  disabled?: boolean
  placeholder?: string
  showUpload?: boolean
  setShowUpload?: (show: boolean) => void
}

export function ChatInput({
  value,
  onChange,
  onSend,
  disabled = false,
  placeholder = 'Type your message...',
  showUpload = false,
  setShowUpload
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [isFocused, setIsFocused] = useState(false)

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSend = () => {
    if (value.trim() && !disabled) {
      onSend(value.trim())
    }
  }

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
    adjustTextareaHeight()
  }

  return (
    <motion.div
      className={`relative border rounded-2xl bg-white transition-all duration-200 ${
        isFocused ? 'border-blue-500 shadow-lg' : 'border-gray-300 shadow-sm'
      }`}
      whileTap={{ scale: 0.995 }}
    >
      <div className="flex items-end gap-3 p-3">
        {/* Attachment Button */}
        <button
          type="button"
          onClick={() => setShowUpload?.(!showUpload)}
          className="flex-shrink-0 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          disabled={disabled}
          title="Upload PDF document"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className="w-full resize-none border-0 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-0 text-sm leading-6"
            style={{ maxHeight: '120px' }}
          />
        </div>

        {/* Send Button */}
        <motion.button
          type="button"
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          className={`flex-shrink-0 p-2 rounded-lg transition-all duration-200 ${
            value.trim() && !disabled
              ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
          whileHover={value.trim() && !disabled ? { scale: 1.05 } : {}}
          whileTap={value.trim() && !disabled ? { scale: 0.95 } : {}}
        >
          <Send className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Character count or status */}
      {value.length > 0 && (
        <div className="absolute bottom-1 left-4 text-xs text-gray-400">
          {disabled ? 'Sending...' : `${value.length} characters`}
        </div>
      )}
    </motion.div>
  )
}