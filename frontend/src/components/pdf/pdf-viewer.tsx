'use client'

import { useState, useEffect, useRef } from 'react'
import { Citation } from '@/types/chat'
import { useChatStore } from '@/lib/stores/chat-store'
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { motion } from 'framer-motion'

interface PDFViewerProps {
  citation: Citation
}

export function PDFViewer({ citation }: PDFViewerProps) {
  const [currentPage, setCurrentPage] = useState(citation.pageNumber || 1)
  const [zoom, setZoom] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [documentContent, setDocumentContent] = useState<Record<number, { title: string; content: string }>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [searchResults, setSearchResults] = useState<{page: number, matches: {start: number, end: number}[]}[]>([])
  const highlightRef = useRef<HTMLDivElement>(null)

  // Fetch document content
  useEffect(() => {
    const loadDocument = async () => {
      console.log('Loading document:', citation.documentId, citation.documentName)
      setIsLoading(true)
      
      // If no document ID, just use citation content
      if (!citation.documentId) {
        console.warn('No document ID provided, using citation content only')
        setDocumentContent({
          [citation.pageNumber || 1]: {
            title: citation.documentName?.replace('.pdf', '') || 'Document',
            content: citation.textSnippet || 'Citation content'
          }
        })
        setIsLoading(false)
        return
      }

      try {
        console.log(`Fetching document from: http://localhost:8000/api/documents/${citation.documentId}`)
        const response = await fetch(`http://localhost:8000/api/documents/${citation.documentId}`)
        
        console.log('Response status:', response.status)
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }

        const doc = await response.json()
        console.log('Document loaded successfully:', {
          filename: doc.filename,
          title: doc.title,
          pageCount: doc.page_count,
          pagesAvailable: doc.pages?.length || 0
        })

        const pages: Record<number, { title: string; content: string }> = {}
        
        if (doc.pages && doc.pages.length > 0) {
          doc.pages.forEach((page: any) => {
            pages[page.page_number] = {
              title: doc.title || doc.filename?.replace('.pdf', '') || 'Document',
              content: page.text_content || 'No content available for this page'
            }
          })
          console.log(`Loaded ${Object.keys(pages).length} pages`)
        } else {
          console.warn('No pages found in document, using citation content')
          pages[citation.pageNumber || 1] = {
            title: citation.documentName?.replace('.pdf', '') || 'Document',
            content: citation.textSnippet || 'Document content not available'
          }
        }

        setDocumentContent(pages)
        
        // Set current page to the citation page if available
        if (citation.pageNumber && pages[citation.pageNumber]) {
          setCurrentPage(citation.pageNumber)
        }
        
      } catch (error: any) {
        console.error('Error loading document:', error)
        
        // Fallback: Always use citation content if document fetch fails
        setDocumentContent({
          [citation.pageNumber || 1]: {
            title: citation.documentName?.replace('.pdf', '') || 'Document',
            content: citation.textSnippet || 'Content from citation'
          }
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadDocument()
  }, [citation.documentId, citation.documentName, citation.pageNumber, citation.textSnippet])

  // Search functionality
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults([])
      return
    }

    const results: {page: number, matches: {start: number, end: number}[]}[] = []
    const searchLower = searchTerm.toLowerCase()

    Object.entries(documentContent).forEach(([pageNum, pageData]) => {
      if (!pageData.content) return
      
      const content = pageData.content.toLowerCase()
      const matches: {start: number, end: number}[] = []
      
      let index = 0
      while ((index = content.indexOf(searchLower, index)) !== -1) {
        matches.push({ start: index, end: index + searchTerm.length })
        index += searchTerm.length
      }

      if (matches.length > 0) {
        results.push({ page: parseInt(pageNum), matches })
      }
    })

    setSearchResults(results)
  }, [searchTerm, documentContent])

  const totalPages = Object.keys(documentContent).length || 1
  const currentPageContent = documentContent[currentPage]

  const handleClose = () => {
    useChatStore.setState({ selectedCitation: null, isPdfViewerOpen: false })
  }

  const highlightText = (text: string, highlight: string, searchTerm: string = '') => {
    if (!text) return text
    
    const patterns: Array<{term: string, className: string, isRef?: boolean}> = []
    
    if (highlight) {
      patterns.push({
        term: highlight,
        className: "bg-yellow-200 px-1 rounded",
        isRef: true
      })
    }
    
    if (searchTerm && searchTerm !== highlight) {
      patterns.push({
        term: searchTerm,
        className: "bg-yellow-300 px-1 rounded font-semibold"
      })
    }
    
    if (patterns.length === 0) return text
    
    patterns.sort((a, b) => b.term.length - a.term.length)
    
    const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regexPattern = patterns.map(p => escapeRegExp(p.term)).join('|')
    const regex = new RegExp(`(${regexPattern})`, 'gi')
    
    const parts = text.split(regex)
    return parts.map((part, index) => {
      const matchedPattern = patterns.find(p => 
        part.toLowerCase() === p.term.toLowerCase()
      )
      
      if (matchedPattern) {
        return (
          <span
            key={index}
            ref={matchedPattern.isRef && currentPage === citation.pageNumber ? highlightRef : null}
            className={matchedPattern.className}
          >
            {part}
          </span>
        )
      }
      
      return part
    })
  }

  return (
    <div className="flex flex-col h-full bg-white font-poppins">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900 truncate font-poppins">
            {citation.documentName || 'Document'}
          </h2>
          <span className="text-sm text-gray-500 font-poppins">
            Page {currentPage} of {totalPages}
          </span>
        </div>
        
        <button onClick={handleClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="text-sm text-gray-600 px-2">{currentPage} / {totalPages}</span>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom(prev => Math.max(0.5, prev - 0.25))}
            disabled={zoom <= 0.5}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          
          <span className="text-sm text-gray-600 px-2 min-w-[60px] text-center">{Math.round(zoom * 100)}%</span>
          
          <button
            onClick={() => setZoom(prev => Math.min(2, prev + 0.25))}
            disabled={zoom >= 2}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="p-3">
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Search className="w-4 h-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search in document..."
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-poppins"
            />
          </div>
          
          {searchResults.length > 0 && (
            <div className="mt-2 text-xs text-gray-600 font-poppins">
              Found {searchResults.reduce((total, result) => total + result.matches.length, 0)} matches 
              across {searchResults.length} page{searchResults.length > 1 ? 's' : ''}
              {searchResults.map(result => (
                <button
                  key={result.page}
                  onClick={() => setCurrentPage(result.page)}
                  className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200 transition-colors"
                >
                  Page {result.page} ({result.matches.length})
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* PDF Content */}
      <div className="flex-1 overflow-auto p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: zoom }}
          transition={{ duration: 0.2 }}
          className="max-w-none mx-auto bg-white shadow-lg rounded-lg p-8 min-h-[800px]"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
        >
          <div className="text-center mb-8 pb-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {currentPageContent?.title || 'Document'}
            </h1>
            <p className="text-sm text-gray-500">Page {currentPage}</p>
          </div>

          <div className="prose prose-gray max-w-none">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="text-lg font-medium">Loading document...</p>
              </div>
            ) : currentPageContent ? (
              <div className="text-gray-800 leading-relaxed">
                <div className="whitespace-pre-wrap font-poppins text-base leading-7 text-justify bg-white p-6 rounded-lg shadow-sm">
                  {highlightText(currentPageContent.content, citation.textSnippet || '', searchTerm)}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <p className="text-lg font-medium text-red-600">Content not available</p>
                <p className="text-sm text-gray-600 mt-2">Page {currentPage} could not be loaded</p>
              </div>
            )}
          </div>

          {currentPage === (citation.pageNumber || 1) && citation.textSnippet && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg"
            >
              <h4 className="text-sm font-semibold text-yellow-800 mb-2">Referenced Section</h4>
              <p className="text-sm text-yellow-700">{citation.textSnippet}</p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Footer with Mini Chat */}
      <div className="border-t border-gray-200 bg-gray-50">
        <div className="px-3 py-2 border-b border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500 font-poppins">
            <span>Confidence: {Math.round((citation.confidence || 0.85) * 100)}%</span>
            <span>Click citations in chat to view source</span>
          </div>
        </div>
        
        <div className="p-3">
          <div className="text-xs font-semibold text-gray-700 mb-2 font-poppins">Ask about this document:</div>
          <form 
            onSubmit={async (e) => {
              e.preventDefault()
              const input = e.currentTarget.querySelector('input') as HTMLInputElement
              if (input.value.trim()) {
                const message = `Regarding "${citation.documentName}" (Page ${currentPage}): ${input.value.trim()}`
                window.dispatchEvent(new CustomEvent('pdfMiniChat', { detail: { message } }))
                input.value = ''
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              placeholder="Ask a question about this page..."
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-poppins"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-poppins"
            >
              Ask
            </button>
          </form>
          <div className="mt-2 text-xs text-gray-500 font-poppins">
            Questions will be sent to the main chat with document context
          </div>
        </div>
      </div>
    </div>
  )
}