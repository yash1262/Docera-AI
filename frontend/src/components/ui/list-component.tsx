'use client'

import { motion } from 'framer-motion'
import { UIComponent } from '@/types/chat'

interface ListComponentProps {
  component: UIComponent
}

export function ListComponent({ component }: ListComponentProps) {
  const { data } = component

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="my-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700"
    >
      {data.title && (
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          {data.title}
        </h3>
      )}
      
      <ul className="space-y-2">
        {data.items?.map((item: string, index: number) => (
          <motion.li
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="flex items-start gap-2 text-gray-700 dark:text-gray-300"
          >
            <span className="text-blue-500 font-bold">•</span>
            <span>{item}</span>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  )
}