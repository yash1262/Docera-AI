'use client'

import { useState, useRef } from 'react'
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '@/lib/api'

interface DocumentUploadProps {
  onUploadComplete?: (document: any) => void
}

export function DocumentUpload({ onUploadComplete }: DocumentUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [uploadMessage, setUploadMessage] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const [uploadProgress, setUploadProgress] = useState(0)

  const handleFile = async (file: File) => {
    console.log('📁 File selected:', file.name, file.type, file.size)
    
    if (!file.type.includes('pdf')) {
      setUploadStatus('error')
      setUploadMessage('Please upload a PDF file only')
      return
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setUploadStatus('error')
      setUploadMessage('File size must be less than 10MB')
      return
    }

    setIsUploading(true)
    setUploadStatus('idle')
    setUploadMessage('')
    setUploadProgress(0)

    try {
      console.log('🚀 Starting upload...')
      
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + Math.random() * 20
        })
      }, 200)
      
      const result = await api.uploadDocument(file)
      console.log('✅ Upload result:', result)
      
      clearInterval(progressInterval)
      setUploadProgress(100)
      
      if (result.status === 'success') {
        setUploadStatus('success')
        setUploadMessage(`Successfully processed: ${file.name} (${result.message})`)
        onUploadComplete?.(result)
      } else {
        setUploadStatus('error')
        setUploadMessage(`Upload failed: ${result.message}`)
      }
    } catch (error) {
      console.error('❌ Upload error:', error)
      setUploadStatus('error')
      setUploadMessage(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsUploading(false)
      setTimeout(() => setUploadProgress(0), 2000) // Reset progress after delay
    }
  }

  const openFileDialog = () => {
    fileInputRef.current?.click()
  }

  const clearStatus = () => {
    setUploadStatus('idle')
    setUploadMessage('')
  }

  return (
    <div className="w-full">
      {/* Upload Area */}
      <motion.div
        className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 cursor-pointer ${
          dragActive
            ? 'border-blue-500 bg-blue-50'
            : isUploading
            ? 'border-gray-300 bg-gray-50'
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={!isUploading ? openFileDialog : undefined}
        whileHover={!isUploading ? { scale: 1.02 } : {}}
        whileTap={!isUploading ? { scale: 0.98 } : {}}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={handleFileInput}
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex flex-col items-center gap-3">
          {isUploading ? (
            <>
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm font-medium text-gray-700">Processing PDF...</p>
              <div className="w-full max-w-xs">
                <div className="bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1 text-center">
                  {uploadProgress < 90 ? 'Uploading...' : 'Extracting text and processing...'}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Upload className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Drop your PDF here or click to browse
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Supports PDF files up to 10MB
                </p>
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* Status Messages */}
      <AnimatePresence>
        {uploadStatus !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`mt-3 p-3 rounded-lg flex items-center gap-2 ${
              uploadStatus === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {uploadStatus === 'success' ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span className="text-sm flex-1">{uploadMessage}</span>
            <button
              onClick={clearStatus}
              className="text-current hover:bg-black hover:bg-opacity-10 rounded p-1 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}