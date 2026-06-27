import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const ALLOWED_TABLES = ['posts', 'tags', 'post_tags', 'daily_stats', 'page_views'];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ table: string }> }
) {
  const { table } = await params;

  if (!ALLOWED_TABLES.includes(table)) {
    return NextResponse.json(
      { error: `不允许访问表 "${table}"，允许的表: ${ALLOWED_TABLES.join(', ')}` },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const limit = Math.min(parseInt(searchParams.get('limit') || '100'), 500);
  const offset = parseInt(searchParams.get('offset') || '0');
  const select = searchParams.get('select') || '*';
  const orderBy = searchParams.get('order_by') || 'created_at';
  const orderDir = searchParams.get('order_dir') || 'desc';

  const supabase = getSupabaseClient();

  if (!supabase) {
    return NextResponse.json({ error: '数据库未配置' }, { status: 503 });
  }

  let query = supabase
    .from(table)
    .select(select)
    .range(offset, offset + limit - 1)
    .order(orderBy, { ascending: orderDir === 'asc' });

  // 支持简单等值筛选: ?field=value
  const filterFields = ['published', 'slug', 'short_id', 'name', 'page_path'];
  for (const field of filterFields) {
    const val = searchParams.get(field);
    if (val) {
      query = query.eq(field, val === 'true' ? true : val === 'false' ? false : val);
    }
  }

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    table,
    count: data?.length ?? 0,
    offset,
    limit,
    data,
  });
}
