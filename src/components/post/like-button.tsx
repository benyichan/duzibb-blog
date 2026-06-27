'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'

interface LikeButtonProps {
  postId: string
  initialCount: number
}

export function LikeButton({ postId, initialCount }: LikeButtonProps) {
  const [count, setCount] = useState(initialCount)
  const [liked, setLiked] = useState(false)
  const [animating, setAnimating] = useState(false)

  const handleLike = async () => {
    if (liked) return

    setLiked(true)
    setAnimating(true)
    setCount(prev => prev + 1)

    try {
      const res = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      })
      const data = await res.json()
      if (data.likeCount !== undefined) {
        setCount(data.likeCount)
      }
    } catch {
      // 静默失败，不影响体验
    }

    setTimeout(() => setAnimating(false), 600)
  }

  return (
    <div className="flex justify-center py-10">
      <button
        onClick={handleLike}
        disabled={liked}
        className={`
          group flex items-center gap-2 px-5 py-2.5 rounded-full
          border transition-all duration-300
          ${liked
            ? 'border-accent/30 bg-accent/5 cursor-default'
            : 'border-border hover:border-accent/40 hover:bg-accent/5 cursor-pointer'
          }
        `}
        aria-label="点赞"
      >
        <Heart
          className={`w-4 h-4 transition-all duration-300 ${
            liked
              ? 'fill-accent text-accent'
              : 'fill-none text-muted group-hover:text-accent'
          } ${animating ? 'scale-125' : 'scale-100'}`}
          style={animating ? { transition: 'transform 0.3s ease-out' } : undefined}
        />
        <span
          className={`text-sm transition-colors duration-300 ${
            liked ? 'text-accent-dark' : 'text-muted group-hover:text-ink'
          }`}
        >
          {count > 0 ? count : '赞'}
        </span>
      </button>
    </div>
  )
}
