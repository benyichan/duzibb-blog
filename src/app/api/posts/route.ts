import { NextResponse } from 'next/server';
import { getAllPosts, getFeaturedPosts } from '@/lib/db-service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const featured = searchParams.get('featured') === 'true';
    
    const posts = featured 
      ? await getFeaturedPosts()
      : await getAllPosts();
    
    return NextResponse.json({ 
      success: true, 
      data: posts 
    });
  } catch (error: unknown) {
    console.error('获取文章列表失败:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
