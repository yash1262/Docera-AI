'use client'

import { Citation } from '@/types/chat'
import { useChatStore } from '@/lib/stores/chat-store'
import { motion } from 'framer-motion'

interface CitationBadgeProps {
  citation: Citation
  number: number
}

export function CitationBadge({ citation, number }: CitationBadgeProps) {
  const { selectCitation } = useChatStore()

  const handleClick = () => {
    selectCitation(citation)
  }

  return (
    <motion.button
      onClick={handleClick}
      className="citation-badge mx-1"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      title={`${citation.documentName || 'Document'} - Page ${citation.pageNumber}`}
    >
      {number}
    </motion.button>
  )
}