'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { Search, X, Loader2, FileText } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { PostWithRelations } from '@/types'

export function SearchModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<PostWithRelations[]>([])
  const [loading, setLoading] = useState(false)

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      const data = await res.json()
      if (data.success) {
        setResults(data.data)
      }
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const debounce = setTimeout(() => {
      search(query)
    }, 300)

    return () => clearTimeout(debounce)
  }, [query, search])

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setResults([])
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl mx-4 bg-[white] rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
        {/* Search Input */}
        <div className="flex items-center gap-3 p-4 border-b border-[gray-200]">
          <Search className="w-5 h-5 text-[gray-400] shrink-0" />
          <input
            type="text"
            placeholder="搜索文章..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="flex-1 bg-transparent text-[gray-900] placeholder:text-[gray-400] outline-none text-lg"
          />
          {loading && <Loader2 className="w-5 h-5 text-[gray-400] animate-spin shrink-0" />}
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[white] transition-colors"
          >
            <X className="w-5 h-5 text-[gray-400]" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[50vh] overflow-y-auto p-4">
          {results.length > 0 ? (
            <div className="space-y-4">
              {results.map((post: PostWithRelations) => (
                <Link
                  key={post.id}
                  href={`/post/${post.slug}`}
                  onClick={onClose}
                  className="flex gap-4 p-3 rounded-lg hover:bg-[white] transition-colors group"
                >
                  {post.cover_image && (
                    <div className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden">
                      <Image
                        src={post.cover_image}
                        alt={post.title}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-[gray-900] group-hover:text-[gray-900] transition-colors line-clamp-1">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="text-sm text-[gray-400] line-clamp-1 mt-1">
                        {post.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      {post.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag.id}
                          className="px-2 py-0.5 text-xs border border-[gray-200] rounded-full text-[gray-400]"
                        >
                          {tag.name}
                        </span>
                      ))}
                      <span className="text-xs text-[gray-400]">
                        {(() => {
                          const ds = post.created_at || post.date_modified || post.updated_at;
                          const d = ds ? new Date(ds) : new Date();
                          return format(d, 'yyyy/MM/dd', { locale: zhCN });
                        })()}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : query && !loading ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-[gray-400] mx-auto mb-3" />
              <p className="text-[gray-400]">未找到相关文章</p>
            </div>
          ) : !query ? (
            <div className="text-center py-8">
              <Search className="w-12 h-12 text-[gray-400] mx-auto mb-3" />
              <p className="text-[gray-400]">输入关键词搜索文章</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default SearchModal
