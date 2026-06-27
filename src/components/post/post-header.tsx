'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { Eye } from 'lucide-react'
import type { PostWithRelations } from '@/types'

interface PostHeaderProps {
  post: PostWithRelations
}

export function PostHeader({ post }: PostHeaderProps) {
  const [mounted, setMounted] = useState(false)
  const [viewCount, setViewCount] = useState<number>(0)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    // 只读取浏览量，不增加计数（计数由 ViewTracker 组件负责）
    if (post.short_id) {
      fetch(`/api/views?shortId=${post.short_id}`)
        .then(res => res.json())
        .then(data => {
          if (data.viewCount !== undefined) setViewCount(data.viewCount)
        })
        .catch(() => {})
    }
  }, [post.short_id])

  // 使用创建日期 created_at，绝不会出现"日期未知"
  const dateSource = post.created_at || post.date_modified || post.updatedAt || post.updated_at
  const date = dateSource ? new Date(dateSource) : new Date()
  const formattedDate = format(date, 'yyyy年MM月dd日', { locale: zhCN })
  const isoDate = mounted ? date.toISOString() : ''

  return (
    <div className="max-w-4xl mx-auto">
      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {post.tags.map((tag, i) => (
            <a
              key={tag.id}
              href={`/tags/${tag.slug}`}
              className="px-3 py-1 text-sm rounded-full bg-accent/10 text-accent-dark transition-all hover:bg-accent/20"
            >
              {tag.name}
            </a>
          ))}
        </div>
      )}
      
      {/* Title */}
      <h1 className="text-4xl md:text-5xl font-serif font-bold text-ink leading-tight mb-6">
        {post.title}
      </h1>
      
      {/* Meta */}
      <div className="flex items-center gap-6 text-sm text-muted pb-8 border-b border-border">
        <div className="w-8 h-px bg-accent" />
        <time dateTime={isoDate}>
          {formattedDate}
        </time>
        <span className="ml-auto flex items-center gap-1.5 text-muted">
          <Eye className="w-4 h-4" />
          {viewCount}
        </span>
      </div>
    </div>
  )
}

export default PostHeader
