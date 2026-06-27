import { NextResponse } from 'next/server';
import { getPostBySlug } from '@/lib/db-service';
import { getSupabaseClient } from '@/storage/database/supabase-client';

function generateSlug(text: string): string {
  return text
    .replace(/[·•′′]/g, '-')
    .toLowerCase()
    .replace(/[^\w\s\u4e00-\u9fa5-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .trim();
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const post = await getPostBySlug(id);

    if (!post) {
      return NextResponse.json(
        { success: false, error: '文章不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: post
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('获取文章失败:', msg);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const client = getSupabaseClient();

    if (!client) {
      return NextResponse.json(
        { success: false, error: '数据库未配置' },
        { status: 503 }
      );
    }

    // Check post exists
    const { data: existing } = await client
      .from('posts')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json(
        { success: false, error: '文章不存在' },
        { status: 404 }
      );
    }

    // Build update fields from allowed keys
    const allowedFields = ['title', 'excerpt', 'cover_image', 'featured', 'published'];
    const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Update post fields
    if (Object.keys(updateData).length > 1) {
      const { error: updateError } = await client
        .from('posts')
        .update(updateData)
        .eq('id', id);

      if (updateError) {
        return NextResponse.json(
          { success: false, error: updateError.message },
          { status: 500 }
        );
      }
    }

    // Update tags if provided
    if (body.tags !== undefined) {
      const tagNames: string[] = Array.isArray(body.tags)
        ? body.tags.filter((t: unknown) => typeof t === 'string')
        : typeof body.tags === 'string'
          ? body.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
          : [];

      if (tagNames.length > 0) {
        const tagIds: string[] = [];

        for (const tagName of tagNames) {
          const tagSlug = generateSlug(tagName);

          const { data: tagData, error: tagError } = await client
            .from('tags')
            .upsert({ name: tagName, slug: tagSlug }, { onConflict: 'slug' })
            .select('id')
            .maybeSingle();

          if (tagError || !tagData) continue;
          tagIds.push((tagData as Record<string, unknown>).id as string);
        }

        // If replace mode (default), delete old associations first
        if (body.replace_tags !== false) {
          await client
            .from('post_tags')
            .delete()
            .eq('post_id', id);
        }

        // Create new associations
        for (const tagId of tagIds) {
          await client
            .from('post_tags')
            .upsert({ post_id: id, tag_id: tagId }, { onConflict: 'post_id,tag_id' });
        }
      } else if (body.replace_tags !== false) {
        // Empty tags array with replace mode = remove all tags
        await client
          .from('post_tags')
          .delete()
          .eq('post_id', id);
      }
    }

    return NextResponse.json({
      success: true,
      data: { id, updated: Object.keys(updateData).filter(k => k !== 'updated_at'), tags: body.tags }
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('更新文章失败:', msg);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const client = getSupabaseClient();

    if (!client) {
      return NextResponse.json(
        { success: false, error: '数据库未配置' },
        { status: 503 }
      );
    }

    // Delete post_tags first
    await client.from('post_tags').delete().eq('post_id', id);

    // Delete post
    const { error } = await client.from('posts').delete().eq('id', id);

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { id }
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('删除文章失败:', msg);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
