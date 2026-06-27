import { NextResponse } from 'next/server';
import { incrementPageView, getPageViews } from '@/lib/db-service';

// GET: 获取所有页面访问量
export async function GET() {
  try {
    const data = await getPageViews();
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, data: {} });
  }
}

// POST: 增加页面访问量
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { pageKey } = body as { pageKey: string };

    const validKeys = ['home', 'archive', 'tags', 'about'];
    if (!pageKey || !validKeys.includes(pageKey)) {
      return NextResponse.json(
        { error: 'Invalid pageKey, must be one of: home, archive, tags, about' },
        { status: 400 }
      );
    }

    // 防刷：同一 IP 同一页面 10 分钟内不重复计数
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip')
      || 'unknown';

    const count = await incrementPageView(pageKey);
    console.log(`[PageView] ${pageKey} +1 from ${ip}, total=${count}`);

    return NextResponse.json({ success: true, pageKey, viewCount: count });
  } catch {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
