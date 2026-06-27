'use client'

import { cn } from '@/lib/utils'

interface MarkdownRendererProps {
  content?: string
  html?: string
  className?: string
}

export function MarkdownRenderer({ content, html, className }: MarkdownRendererProps) {
  const htmlContent = html || content || ''
  
  return (
    <div
      className={cn(
        'prose-magazine',
        className
      )}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  )
}

export default MarkdownRenderer
