'use client'

import { UIComponent } from '@/types/chat'
import { BarChart3, Table, FileText, List } from 'lucide-react'
import { motion } from 'framer-motion'

interface UIComponentRendererProps {
  component: UIComponent
}

export function UIComponentRenderer({ component }: UIComponentRendererProps) {
  switch (component.type) {
    case 'chart':
      return <ChartComponent data={component.data} props={component.props} />
    case 'table':
      return <TableComponent data={component.data} props={component.props} />
    case 'card':
      return <CardComponent data={component.data} props={component.props} />
    case 'list':
      return <ListComponent data={component.data} props={component.props} />
    default:
      return null
  }
}

function ChartComponent({ data, props }: { data: any; props?: any }) {
  const { title, type, data: chartData } = data
  const maxValue = Math.max(...chartData.map((item: any) => item.value))

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm"
    >
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      
      <div className="space-y-3">
        {chartData.map((item: any, index: number) => (
          <motion.div
            key={item.label}
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            className="flex items-center gap-3"
          >
            <span className="text-sm font-medium text-gray-700 w-20 text-right">
              {item.label}
            </span>
            <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(item.value / maxValue) * 100}%` }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="h-full bg-blue-600 rounded-lg flex items-center justify-end pr-2"
              >
                <span className="text-xs font-medium text-white">
                  {item.value}
                </span>
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

function TableComponent({ data, props }: { data: any; props?: any }) {
  const { title, headers, rows } = data

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
    >
      <div className="flex items-center gap-2 mb-4">
        <Table className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              {headers.map((header: string, index: number) => (
                <th
                  key={index}
                  className="text-left py-2 px-3 font-medium text-gray-700"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row: any[], rowIndex: number) => (
              <motion.tr
                key={rowIndex}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: rowIndex * 0.05 }}
                className="border-b border-gray-100 hover:bg-gray-50"
              >
                {row.map((cell: any, cellIndex: number) => (
                  <td key={cellIndex} className="py-2 px-3 text-gray-600">
                    {cell}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  )
}

function CardComponent({ data, props }: { data: any; props?: any }) {
  const { title, items } = data
  const variant = props?.variant || 'default'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className={`p-6 border rounded-xl shadow-sm ${
        variant === 'summary' 
          ? 'bg-blue-50 border-blue-200' 
          : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <FileText className={`w-5 h-5 ${
          variant === 'summary' ? 'text-blue-600' : 'text-gray-600'
        }`} />
        <h3 className={`text-lg font-semibold ${
          variant === 'summary' ? 'text-blue-900' : 'text-gray-900'
        }`}>
          {title}
        </h3>
      </div>
      
      <ul className="space-y-2">
        {items.map((item: string, index: number) => (
          <motion.li
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className={`flex items-start gap-2 text-sm ${
              variant === 'summary' ? 'text-blue-800' : 'text-gray-600'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 ${
              variant === 'summary' ? 'bg-blue-600' : 'bg-gray-400'
            }`} />
            {item}
          </motion.li>
        ))}
      </ul>
    </motion.div>
  )
}

function ListComponent({ data, props }: { data: any; props?: any }) {
  const { title, items } = data

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm"
    >
      <div className="flex items-center gap-2 mb-4">
        <List className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      
      <ol className="space-y-2">
        {items.map((item: string, index: number) => (
          <motion.li
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="flex items-start gap-3 text-sm text-gray-600"
          >
            <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium">
              {index + 1}
            </span>
            {item}
          </motion.li>
        ))}
      </ol>
    </motion.div>
  )
}