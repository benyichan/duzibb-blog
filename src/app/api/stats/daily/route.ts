import { NextResponse } from 'next/server';
import { getDailyStats, recordDailyStats } from '@/lib/db-service';

/**
 * GET /api/stats/daily - 获取每日统计数据
 * POST /api/stats/daily - 手动触发记录昨日统计
 */
export async function GET() {
  try {
    const data = await getDailyStats(90);
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, error: '获取统计数据失败' }, { status: 500 });
  }
}

export async function POST() {
  try {
    const result = await recordDailyStats();
    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: false, error: '记录统计数据失败' }, { status: 500 });
  }
}
