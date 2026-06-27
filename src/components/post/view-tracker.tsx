'use client'

import { useEffect } from 'react'

const VIEW_COOLDOWN_MS = 30 * 60 * 1000 // 30 分钟冷却期

function hasRecentlyViewed(postId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const key = `viewed:${postId}`
    const expiry = sessionStorage.getItem(key)
    if (expiry && Date.now() < parseInt(expiry, 10)) return true
    return false
  } catch {
    return false
  }
}

function markViewed(postId: string) {
  if (typeof window === 'undefined') return
  try {
    const key = `viewed:${postId}`
    sessionStorage.setItem(key, String(Date.now() + VIEW_COOLDOWN_MS))
  } catch {
    // sessionStorage 不可用时静默失败
  }
}

export function ViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    if (hasRecentlyViewed(postId)) return

    fetch('/api/views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.counted) markViewed(postId)
      })
      .catch(() => {
        // 静默失败，不影响阅读体验
      })
  }, [postId])

  return null
}
