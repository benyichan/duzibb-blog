'use client'

import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { PostWithRelations } from '@/types'

interface PostCardProps {
  post: PostWithRelations
  variant?: 'default' | 'featured' | 'compact' | 'list'
  index?: number
}

export function PostCard({ post, variant = 'default', index = 0 }: PostCardProps) {
  // 使用创建日期 created_at，绝不会出现"日期未知"
  const dateStr = post.created_at || post.date_modified || post.updated_at
  const date = dateStr ? new Date(dateStr) : new Date()
  const formattedDate = format(date, 'yyyy年MM月dd日', { locale: zhCN })
  const coverImage = post.cover_image
  const excerpt = post.excerpt

  if (variant === 'featured') {
    return (
      <article className="group relative overflow-hidden rounded-xl bg-white border border-border animate-fade-in">
        <Link href={`/post/${post.short_id || post.slug}`} className="block">
          {coverImage && (
            <div className="aspect-[16/9] relative overflow-hidden">
              <Image
                src={coverImage}
                alt={post.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
            </div>
          )}
          <div className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="px-3 py-1 text-xs font-medium bg-ink text-white rounded">
                精选
              </span>
              {post.tags.slice(0, 2).map((tag, i) => (
                <span
                  key={tag.id}
                  className="px-2 py-0.5 text-xs rounded-full bg-accent/10 text-accent-dark"
                >
                  {tag.name}
                </span>
              ))}
            </div>
            <h2 className="font-serif text-2xl font-bold text-ink mb-3 group-hover:text-accent-dark transition-colors">
              {post.title}
            </h2>
            {excerpt && (
              <p className="text-muted line-clamp-2 mb-4">
                {excerpt}
              </p>
            )}
            <div className="flex items-center justify-between text-sm text-muted-light">
              <span>{formattedDate}</span>
            </div>
          </div>
        </Link>
      </article>
    )
  }

  if (variant === 'list') {
    return (
      <article className="group flex gap-6 py-6 border-b border-border">
        {coverImage && (
          <div className="relative w-40 h-28 shrink-0 rounded-lg overflow-hidden">
            <Image
              src={coverImage}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="160px"
            />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            {post.tags.slice(0, 2).map((tag, i) => (
              <span
                key={tag.id}
                className="px-2 py-0.5 text-xs rounded-full bg-accent/10 text-accent-dark"
              >
                {tag.name}
              </span>
            ))}
            <span className="text-xs text-muted-light">{formattedDate}</span>
          </div>
          <Link href={`/post/${post.short_id || post.slug}`}>
            <h3 className="font-serif text-lg font-medium text-ink group-hover:text-accent-dark transition-colors mb-2">
              {post.title}
            </h3>
          </Link>
          {excerpt && (
            <p className="text-sm text-muted line-clamp-2">
              {excerpt}
            </p>
          )}
        </div>
      </article>
    )
  }

  if (variant === 'compact') {
    return (
      <article className="group flex gap-4 py-4 border-b border-border">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            {post.tags.slice(0, 1).map((tag, i) => (
              <span
                key={tag.id}
                className="px-2 py-0.5 text-xs rounded-full bg-accent/10 text-accent-dark"
              >
                {tag.name}
              </span>
            ))}
            <span className="text-xs text-muted-light">{formattedDate}</span>
          </div>
          <Link href={`/post/${post.short_id || post.slug}`}>
            <h3 className="font-serif font-medium text-ink group-hover:text-accent-dark transition-colors truncate">
              {post.title}
            </h3>
          </Link>
        </div>
        {coverImage && (
          <div className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden">
            <Image
              src={coverImage}
              alt={post.title}
              fill
              className="object-cover"
              sizes="80px"
            />
          </div>
        )}
      </article>
    )
  }

  // Default card
  return (
    <article className="group overflow-hidden rounded-xl bg-white border border-border animate-fade-in">
      <Link href={`/post/${post.short_id || post.slug}`} className="block">
        {coverImage && (
          <div className="aspect-[3/2] relative overflow-hidden">
            <Image
              src={coverImage}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>
        )}
        <div className="p-5">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {post.tags.slice(0, 3).map((tag, i) => (
              <span
                key={tag.id}
                className="px-2 py-0.5 text-xs rounded-full bg-accent/10 text-accent-dark"
              >
                {tag.name}
              </span>
            ))}
          </div>
          <h2 className="font-serif text-xl font-bold text-ink mb-2 group-hover:text-accent-dark transition-colors line-clamp-2">
            {post.title}
          </h2>
          {excerpt && (
            <p className="text-sm text-muted line-clamp-2 mb-4">
              {excerpt}
            </p>
          )}
          <div className="text-xs text-muted-light">
            <span>{formattedDate}</span>
          </div>
        </div>
      </Link>
    </article>
  )
}

export default PostCard
