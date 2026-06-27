import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { parseMarkdown } from '@/lib/markdown';
import { forceSync } from '@/lib/db-service';
import { S3Storage } from 'coze-coding-dev-sdk';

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

async function getNextShortId(client: NonNullable<ReturnType<typeof getSupabaseClient>>): Promise<number> {
  const { data } = await client
    .from('posts')
    .select('short_id')
    .order('short_id', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (data && (data as Record<string, unknown>).short_id != null) {
    return ((data as Record<string, unknown>).short_id as number) + 1;
  }
  return 1;
}

function toISODate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null;
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    return d.toISOString();
  } catch {
    return null;
  }
}

function getStorage(): S3Storage | null {
  try {
    if (!process.env.COZE_BUCKET_ENDPOINT_URL || !process.env.COZE_BUCKET_NAME) {
      return null;
    }
    return new S3Storage({
      endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
      bucketName: process.env.COZE_BUCKET_NAME,
      region: 'cn-beijing',
    });
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    // Support multiple image files: images[], or images[0], images[1], etc.
    const imageFiles: File[] = [];
    
    // Collect all image files from form data
    for (const [key, value] of formData.entries()) {
      if (key.startsWith('images') && value instanceof File) {
        imageFiles.push(value);
      }
    }

    if (!file) {
      return NextResponse.json(
        { success: false, error: '没有上传文件' },
        { status: 400 }
      );
    }

    // 读取文件内容
    const content = await file.text();

    // 解析 Markdown (without slug first, to get the title for slug generation)
    const { metadata: frontmatter, content: body } = await parseMarkdown(content);

    const fileName = file.name.replace(/\.(md|markdown)$/, '');
    const title = (frontmatter.title as string) || fileName;
    const slug = (frontmatter.slug as string) || generateSlug(title);

    // Upload images to object storage: images/{slug}/{filename}
    const s3 = getStorage();
    const uploadedImages: string[] = [];

    if (imageFiles.length > 0 && s3) {
      for (const img of imageFiles) {
        try {
          const buffer = Buffer.from(await img.arrayBuffer());
          // Upload with path: images/{slug}/{filename}
          // Note: uploadFile adds UUID prefix, so actual key differs from fileName
          const actualKey = await s3.uploadFile({
            fileContent: buffer,
            fileName: `images/${slug}/${img.name}`,
            contentType: img.type || 'image/octet-stream',
          });
          uploadedImages.push(actualKey);
        } catch (e) {
          console.error(`[Upload] 上传图片 ${img.name} 失败:`, e);
        }
      }
    }

    // 获取 Supabase 客户端
    const client = getSupabaseClient();
    if (!client) {
      return NextResponse.json(
        { success: false, error: '数据库未配置' },
        { status: 503 }
      );
    }

    // 检查 slug 是否已存在
    const { data: existing } = await client
      .from('posts')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (existing) {
      // 已存在则更新
      const dateModified = toISODate((frontmatter['date modified'] || frontmatter['修改日期']) as string | null | undefined);
      const { error: updateError } = await client
        .from('posts')
        .update({
          title,
          excerpt: frontmatter.excerpt || frontmatter.description || body.replace(/[#*_\[\]()>]/g, '').substring(0, 150).trim() + '...',
          content: body,
          cover_image: frontmatter.coverImage || frontmatter.cover_image || null,
          featured: frontmatter.featured || false,
          published: frontmatter.published !== false,
          date_modified: dateModified,
          updated_at: new Date().toISOString(),
        })
        .eq('id', (existing as Record<string, unknown>).id);

      if (updateError) {
        return NextResponse.json(
          { success: false, error: updateError.message },
          { status: 500 }
        );
      }

      // 更新已存在文章的标签（与新建文章逻辑一致）
      const existingPostId = (existing as Record<string, unknown>).id as string;
      const existingTagNames: string[] = [];

      // 从 API 参数获取 tags
      const tagsParamForUpdate = formData.get('tags');
      if (tagsParamForUpdate && typeof tagsParamForUpdate === 'string') {
        tagsParamForUpdate.split(',').map(t => t.trim()).filter(Boolean).forEach((tag: string) => {
          if (!existingTagNames.includes(tag)) existingTagNames.push(tag);
        });
      }

      // 从 Front Matter 获取 tags
      if (frontmatter.tags && Array.isArray(frontmatter.tags)) {
        frontmatter.tags.forEach((tag: string) => {
          if (!existingTagNames.includes(tag)) existingTagNames.push(tag);
        });
      }
      if (frontmatter.tag && typeof frontmatter.tag === 'string') {
        frontmatter.tag.split(/\s+/).filter(Boolean).forEach((tag: string) => {
          if (!existingTagNames.includes(tag)) existingTagNames.push(tag);
        });
      }

      // 处理标签关联
      for (const tagName of existingTagNames) {
        const tagSlug = generateSlug(tagName);
        const { data: tagData, error: tagError } = await client
          .from('tags')
          .upsert({ name: tagName, slug: tagSlug }, { onConflict: 'slug' })
          .select('id')
          .maybeSingle();

        if (tagError || !tagData) continue;
        const tagId = (tagData as Record<string, unknown>).id as string;
        await client
          .from('post_tags')
          .upsert({ post_id: existingPostId, tag_id: tagId }, { onConflict: 'post_id,tag_id' });
      }

      return NextResponse.json({
        success: true,
        data: { id: existingPostId, title, slug, updated: true, images: uploadedImages, tags: existingTagNames },
      });
    }

    // 上传完成后强制同步，确保对象存储中的新文件立即可见
    forceSync().catch(() => {});

    // 解析日期
    const dateModified = toISODate((frontmatter['date modified'] || frontmatter['修改日期']) as string | null | undefined);
    const dateCreated = toISODate((frontmatter.date || frontmatter['创建日期'] || frontmatter.created_at) as string | null | undefined);

    // 构建文章数据
    const shortId = await getNextShortId(client);
    const postData = {
      title,
      slug,
      excerpt: frontmatter.excerpt || frontmatter.description || body.replace(/[#*_\[\]()>]/g, '').substring(0, 150).trim() + '...',
      content: body,
      cover_image: frontmatter.coverImage || frontmatter.cover_image || null,
      featured: frontmatter.featured || false,
      published: frontmatter.published !== false,
      date_modified: dateModified,
      short_id: shortId,
      created_at: dateCreated || new Date().toISOString(),
      updated_at: dateModified || new Date().toISOString(),
    };

    // 插入文章
    const { data: post, error: postError } = await client
      .from('posts')
      .insert(postData)
      .select()
      .single();

    if (postError) {
      return NextResponse.json(
        { success: false, error: postError.message },
        { status: 500 }
      );
    }

    const postId = (post as Record<string, unknown>).id as string;

    // 收集所有标签：API 参数优先，Front Matter 中的标签作为补充
    const tagNames: string[] = [];

    // 1. 从 API 参数获取 tags
    const tagsParam = formData.get('tags');
    if (tagsParam && typeof tagsParam === 'string') {
      // 支持逗号分隔: tags=AI,教程,飞书
      const apiTags = tagsParam.split(',').map(t => t.trim()).filter(Boolean);
      apiTags.forEach((tag: string) => {
        if (!tagNames.includes(tag)) tagNames.push(tag);
      });
    }

    // 2. 从 Front Matter 获取 tags（补充 API 参数中没有的）
    if (frontmatter.tags && Array.isArray(frontmatter.tags)) {
      frontmatter.tags.forEach((tag: string) => {
        if (!tagNames.includes(tag)) tagNames.push(tag);
      });
    }

    if (frontmatter.tag && typeof frontmatter.tag === 'string') {
      const tagList = frontmatter.tag.split(/\s+/).filter(Boolean);
      tagList.forEach((tag: string) => {
        if (!tagNames.includes(tag)) tagNames.push(tag);
      });
    }

    // 处理标签
    for (const tagName of tagNames) {
      const tagSlug = generateSlug(tagName);

      // 查找或创建标签
      const { data: tagData, error: tagError } = await client
        .from('tags')
        .upsert({ name: tagName, slug: tagSlug }, { onConflict: 'slug' })
        .select('id')
        .maybeSingle();

      if (tagError || !tagData) continue;

      const tagId = (tagData as Record<string, unknown>).id as string;

      // 创建文章-标签关联
      await client
        .from('post_tags')
        .upsert({ post_id: postId, tag_id: tagId }, { onConflict: 'post_id,tag_id' });
    }

    // 上传完成后强制同步，确保对象存储中的新文件立即可见
    forceSync().catch(() => {});

    return NextResponse.json({
      success: true,
      data: { id: postId, title, slug, images: uploadedImages },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
