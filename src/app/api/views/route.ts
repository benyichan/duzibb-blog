import { NextResponse } from 'next/server'
import { incrementViewCount, getPostByShortId } from '@/lib/db-service'

// 内存防刷缓存：key = "ip:postId"，value = 过期时间戳
const viewCache = new Map<string, number>()
const COOLDOWN_MS = 30 * 60 * 1000 // 30 分钟冷却期

// 定期清理过期条目（每10分钟）
let lastCleanup = Date.now()
function cleanupCache() {
  const now = Date.now()
  if (now - lastCleanup < 10 * 60 * 1000) return
  lastCleanup = now
  for (const [key, expiry] of viewCache) {
    if (now > expiry) viewCache.delete(key)
  }
}

function getClientIp(request: Request): string {
  // 优先从代理头获取真实 IP
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  const realIp = request.headers.get('x-real-ip')
  if (realIp) return realIp
  return 'unknown'
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const shortId = parseInt(searchParams.get('shortId') || '', 10)

    if (isNaN(shortId)) {
      return NextResponse.json({ error: 'shortId is required' }, { status: 400 })
    }

    const post = await getPostByShortId(shortId)
    return NextResponse.json({ viewCount: post?.viewCount ?? 0 })
  } catch {
    return NextResponse.json({ error: 'Failed to get view count' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { postId } = await request.json()

    if (!postId || typeof postId !== 'string') {
      return NextResponse.json({ error: 'postId is required' }, { status: 400 })
    }

    // 防刷检查：同一 IP 对同一文章在冷却期内不重复计数
    const ip = getClientIp(request)
    const cacheKey = `${ip}:${postId}`
    const now = Date.now()
    const existingExpiry = viewCache.get(cacheKey)

    if (existingExpiry && now < existingExpiry) {
      // 冷却期内，不计数，返回当前浏览量
      const shortId = parseInt(postId, 10)
      let viewCount = 0
      if (!isNaN(shortId)) {
        const post = await getPostByShortId(shortId)
        viewCount = post?.viewCount ?? 0
      }
      return NextResponse.json({ success: true, viewCount, counted: false })
    }

    // 通过防刷检查，计数
    await incrementViewCount(postId)
    viewCache.set(cacheKey, now + COOLDOWN_MS)
    cleanupCache()

    // 返回当前浏览量
    const shortId = parseInt(postId, 10)
    let viewCount = 0
    if (!isNaN(shortId)) {
      const post = await getPostByShortId(shortId)
      viewCount = post?.viewCount ?? 0
    }

    return NextResponse.json({ success: true, viewCount, counted: true })
  } catch {
    return NextResponse.json({ error: 'Failed to increment view count' }, { status: 500 })
  }
}
