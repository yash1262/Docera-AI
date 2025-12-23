'use client'

import { Citation } from '@/types/chat'
import { useChatStore } from '@/lib/stores/chat-store'
import { FileText, ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'

interface SourceCardProps {
  citation: Citation
}

export function SourceCard({ citation }: SourceCardProps) {
  const { selectCitation } = useChatStore()

  const handleClick = () => {
    selectCitation(citation)
  }

  return (
    <motion.button
      onClick={handleClick}
      className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-full text-sm transition-all duration-200 group"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Icon */}
      <div className="flex-shrink-0 w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
        <FileText className="w-3 h-3 text-blue-600" />
      </div>

      {/* Content */}
      <div className="flex items-center gap-2">
        <span className="font-medium text-gray-700 group-hover:text-blue-700 transition-colors">
          {citation.documentName?.replace('.pdf', '') || 'Document'}
        </span>
        <span className="text-gray-500">•</span>
        <span className="text-gray-500">
          Page {citation.pageNumber}
        </span>
        {citation.confidence && (
          <>
            <span className="text-gray-500">•</span>
            <span className="text-gray-500">
              {Math.round(citation.confidence * 100)}%
            </span>
          </>
        )}
        <ExternalLink className="w-3 h-3 text-gray-400 group-hover:text-blue-600 transition-colors" />
      </div>
    </motion.button>
  )
}