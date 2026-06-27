import { NextResponse } from 'next/server';
import { searchPosts } from '@/lib/db-service';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    
    if (!query.trim()) {
      return NextResponse.json({ 
        success: true, 
        data: [] 
      });
    }
    
    const posts = await searchPosts(query);
    
    return NextResponse.json({ 
      success: true, 
      data: posts 
    });
  } catch (error: unknown) {
    console.error('搜索失败:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
