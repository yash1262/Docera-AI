'use client'

import { motion } from 'framer-motion'
import { UIComponent } from '@/types/chat'
import { CheckCircle } from 'lucide-react'

interface CardComponentProps {
  component: UIComponent
}

export function CardComponent({ component }: CardComponentProps) {
  const { data } = component

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="my-4 p-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-900 rounded-lg shadow-lg border border-blue-200 dark:border-gray-700"
    >
      <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
        {data.title}
      </h3>
      
      <div className="space-y-3">
        {data.items?.map((item: string, index: number) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="flex items-start gap-3"
          >
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <span className="text-gray-700 dark:text-gray-300">{item}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}