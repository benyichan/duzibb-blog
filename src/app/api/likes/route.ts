import { NextResponse } from 'next/server'
import { incrementLikeCount } from '@/lib/db-service'

export async function POST(request: Request) {
  try {
    const { postId } = await request.json()
    
    if (!postId || typeof postId !== 'string') {
      return NextResponse.json({ error: 'postId is required' }, { status: 400 })
    }
    
    const newCount = await incrementLikeCount(postId)
    if (newCount === null) {
      return NextResponse.json({ error: 'Failed to like' }, { status: 500 })
    }
    return NextResponse.json({ success: true, likeCount: newCount })
  } catch {
    return NextResponse.json({ error: 'Failed to like' }, { status: 500 })
  }
}
