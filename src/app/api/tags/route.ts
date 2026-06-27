import { NextResponse } from 'next/server';
import { getAllTags } from '@/lib/db-service';

export async function GET() {
  try {
    const tags = await getAllTags();
    
    return NextResponse.json({ 
      success: true, 
      data: tags 
    });
  } catch (error: unknown) {
    console.error('获取标签列表失败:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
