'use client'

import { motion } from 'framer-motion'
import { UIComponent } from '@/types/chat'

interface ChartComponentProps {
  component: UIComponent
}

export function ChartComponent({ component }: ChartComponentProps) {
  const { data, props } = component
  const maxValue = Math.max(...data.data.map((item: any) => item.value))

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="my-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700"
    >
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
        {data.title}
      </h3>
      
      <div className="space-y-3">
        {data.data.map((item: any, index: number) => (
          <motion.div
            key={index}
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.8, delay: index * 0.1 }}
            className="space-y-1"
          >
            <div className="flex justify-between text-sm">
              <span className="text-gray-700 dark:text-gray-300">{item.label}</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">{item.value}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(item.value / maxValue) * 100}%` }}
                transition={{ duration: 1, delay: index * 0.1 }}
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600"
                style={{ backgroundColor: props?.color || '#3b82f6' }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}