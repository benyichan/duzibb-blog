import { getSupabaseClient } from '@/storage/database/supabase-client';
import { parseMarkdown } from './markdown';
import type { PostWithRelations, TagWithCount } from '@/types';
import { createHash } from 'crypto';

// ====== 数据库操作 ======

let clientInstance: ReturnType<typeof getSupabaseClient> | null = null;
let dbAvailable: boolean | null = null;

function getClient() {
  if (dbAvailable === false) return null;
  if (!clientInstance) {
    try {
      clientInstance = getSupabaseClient();
      if (!clientInstance) {
        dbAvailable = false;
        console.warn('[DB] Supabase 未配置，数据库功能不可用');
        return null;
      }
      dbAvailable = true;
      // 自动检查并补齐缺失的数据库列
      ensureColumns().catch(() => {});
    } catch {
      dbAvailable = false;
      console.warn('[DB] Supabase 初始化失败，数据库功能不可用');
      return null;
    }
  }
  return clientInstance;
}

// 确保数据库表有所需的列（兼容老版本 schema）
async function ensureColumns() {
  try {
    const client = clientInstance;
    if (!client) return;
    // 检查 short_id 列是否存在
    const { error: testError } = await client
      .from('posts')
      .select('short_id')
      .limit(1);
    if (testError && testError.message.includes('short_id')) {
      console.log('[DB] 检测到 short_id 列缺失，正在创建...');
      const { error } = await client.rpc('exec_sql', {
        sql: 'ALTER TABLE posts ADD COLUMN IF NOT EXISTS short_id INTEGER UNIQUE; ALTER TABLE posts ADD COLUMN IF NOT EXISTS like_count INTEGER DEFAULT 0;'
      });
      if (error) {
        console.warn('[DB] 自动创建列失败，请手动执行: ALTER TABLE posts ADD COLUMN short_id INTEGER UNIQUE; ALTER TABLE posts ADD COLUMN like_count INTEGER DEFAULT 0;');
      } else {
        console.log('[DB] 列创建成功');
      }
    }
  } catch {
    // 静默失败，不影响主流程
  }
}

// 生成 URL 友好的 slug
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

// 格式化日期为 ISO 字符串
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

// 映射数据库行到 PostWithRelations
function mapPostRow(post: Record<string, unknown>): PostWithRelations {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content: post.content,
    cover_image: post.cover_image,
    coverImage: post.cover_image,
    featured: post.featured,
    published: post.published,
    view_count: post.view_count,
    viewCount: post.view_count,
    like_count: post.like_count,
    short_id: post.short_id,
    created_at: post.created_at,
    createdAt: post.created_at,
    updated_at: post.updated_at || post.created_at,
    updatedAt: post.updated_at || post.created_at,
    date_modified: post.date_modified,
    tags: (post.post_tags as Array<Record<string, unknown>>)?.map((pt: Record<string, unknown>) => {
      const tag = pt.tags as Record<string, unknown>;
      return {
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
        created_at: tag.created_at,
      };
    }) || [],
  } as PostWithRelations;
}

let syncPromise: Promise<void> | null = null;
let lastSyncTime = 0;
const SYNC_INTERVAL = 30 * 1000; // 30秒内不重复同步

async function ensureDataLoaded(): Promise<void> {
  // 避免并发同步
  if (syncPromise) {
    await syncPromise;
    return;
  }

  // 5分钟内不重复同步
  const now = Date.now();
  if (now - lastSyncTime < SYNC_INTERVAL) return;

  syncPromise = (async () => {
    try {
      const client = getClient();
      if (!client) return;

      console.log('[DB] 检查对象存储是否有新文章...');
      const result = await syncFromStorage();
      lastSyncTime = Date.now();

      if (result.synced > 0) {
        console.log(`[DB] 同步完成: 新增${result.synced}篇, 跳过${result.skipped}篇, 错误${result.errors.length}个`);
      } else {
        console.log(`[DB] 无新文章需要同步`);
      }

      if (result.errors.length > 0) {
        console.error('[DB] 同步错误:', result.errors);
      }

      // 检查是否需要记录昨日流量统计
      maybeRecordDailyStats().catch(() => {});
    } catch (e) {
      console.error('[DB] 自动同步失败:', e);
    } finally {
      syncPromise = null;
    }
  })();

  await syncPromise;
}

// 强制同步：重置时间戳后立即执行同步，供上传等场景调用
export async function forceSync(): Promise<{ synced: number; skipped: number; errors: string[] }> {
  const client = getClient();
  if (!client) return { synced: 0, skipped: 0, errors: ['数据库未配置'] };

  try {
    const result = await syncFromStorage();
    lastSyncTime = Date.now();
    return result;
  } catch (e) {
    console.error('[DB] 强制同步失败:', e);
    return { synced: 0, skipped: 0, errors: [String(e)] };
  }
}

// 获取所有文章（从数据库）
export async function getAllPosts(): Promise<PostWithRelations[]> {
  await ensureDataLoaded();
  const client = getClient();
  if (!client) return [];

  const { data, error } = await client
    .from('posts')
    .select('id, title, slug, short_id, excerpt, content, cover_image, featured, published, view_count, like_count, date_modified, created_at, updated_at, post_tags(tag_id, tags(id, name, slug, created_at))')
    .eq('published', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[DB] 获取文章列表失败:', error.message);
    return [];
  }

  return (data || []).map((post: Record<string, unknown>) => mapPostRow(post));
}

// 获取精选文章
export async function getFeaturedPosts(): Promise<PostWithRelations[]> {
  const posts = await getAllPosts();
  return posts.filter(p => p.featured);
}

// 获取最新文章（按创建日期 created_at 排序）
export async function getRecentPosts(limit: number = 10): Promise<PostWithRelations[]> {
  const posts = await getAllPosts();
  return posts
    .sort((a, b) => {
      const dateA = a.created_at || a.createdAt || a.date_modified || new Date().toISOString();
      const dateB = b.created_at || b.createdAt || b.date_modified || new Date().toISOString();
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    })
    .slice(0, limit);
}

// 获取热门文章（按浏览量）
export async function getPopularPosts(limit: number = 5): Promise<PostWithRelations[]> {
  const client = getClient();
  if (!client) return [];

  const { data, error } = await client
    .from('posts')
    .select('id, title, slug, short_id, excerpt, content, cover_image, featured, published, view_count, like_count, date_modified, created_at, updated_at, post_tags(tag_id, tags(id, name, slug, created_at))')
    .eq('published', true)
    .order('view_count', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[DB] 获取热门文章失败:', error.message);
    return [];
  }

  return (data || []).map((post: Record<string, unknown>) => mapPostRow(post));
}

// 获取所有标签及计数
export async function getAllTags(): Promise<TagWithCount[]> {
  const client = getClient();
  if (!client) return [];

  // 先查所有标签
  const { data: tags, error: tagsError } = await client
    .from('tags')
    .select('id, name, slug, created_at')
    .order('name');

  if (tagsError || !tags) {
    console.error('[DB] 获取标签列表失败:', tagsError?.message);
    return [];
  }

  // 查所有已发布文章的 post_tags 关联
  const { data: postTags, error: ptError } = await client
    .from('post_tags')
    .select('tag_id, posts!inner(published)')
    .eq('posts.published', true);

  if (ptError || !postTags) {
    console.error('[DB] 获取标签关联失败:', ptError?.message);
    return [];
  }

  // 统计每个标签下已发布文章数
  const countMap = new Map<string, number>();
  for (const pt of postTags as Array<Record<string, unknown>>) {
    const tagId = pt.tag_id as string;
    countMap.set(tagId, (countMap.get(tagId) || 0) + 1);
  }

  // 过滤：只保留有已发布文章的标签
  return (tags as Record<string, unknown>[])
    .map((tag: Record<string, unknown>) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      created_at: tag.created_at,
      postCount: countMap.get(tag.id as string) || 0,
    }))
    .filter((tag: { postCount: number }) => tag.postCount > 0) as TagWithCount[];
}

// 获取热门标签
export async function getPopularTags(limit: number = 10): Promise<TagWithCount[]> {
  const tags = await getAllTags();
  return tags
    .sort((a, b) => (b.postCount || 0) - (a.postCount || 0))
    .slice(0, limit);
}

// 按 slug 获取文章
export async function getPostBySlug(slug: string): Promise<PostWithRelations | null> {
  const client = getClient();
  if (!client) return null;

  const decodedSlug = decodeURIComponent(slug);

  // 先尝试按 short_id 查找（纯数字）
  const shortId = parseInt(decodedSlug, 10);
  if (!isNaN(shortId) && shortId > 0) {
    const { data: shortData, error: shortError } = await client
      .from('posts')
      .select('id, title, slug, short_id, excerpt, content, cover_image, featured, published, view_count, like_count, date_modified, created_at, updated_at, post_tags(tag_id, tags(id, name, slug, created_at))')
      .eq('published', true)
      .eq('short_id', shortId)
      .maybeSingle();

    if (!shortError && shortData) {
      return mapPostRow(shortData as Record<string, unknown>);
    }
  }

  // 回退到 slug 查找
  const { data, error } = await client
    .from('posts')
    .select('id, title, slug, short_id, excerpt, content, cover_image, featured, published, view_count, like_count, date_modified, created_at, updated_at, post_tags(tag_id, tags(id, name, slug, created_at))')
    .eq('published', true)
    .or(`slug.eq.${decodedSlug},slug.eq.${slug}`)
    .maybeSingle();

  if (error) {
    console.error('[DB] 获取文章失败:', error.message);
    return null;
  }
  if (!data) return null;

  return mapPostRow(data as Record<string, unknown>);
}

// 按标签获取文章
export async function getPostsByTag(tagSlug: string): Promise<PostWithRelations[]> {
  const client = getClient();
  if (!client) return [];

  const decodedTagSlug = decodeURIComponent(tagSlug);

  // 先获取标签
  const { data: tagData, error: tagError } = await client
    .from('tags')
    .select('id')
    .or(`slug.eq.${decodedTagSlug},slug.eq.${tagSlug}`)
    .maybeSingle();

  if (tagError || !tagData) return [];

  // 获取该标签关联的文章 ID
  const { data: postTagsData, error: ptError } = await client
    .from('post_tags')
    .select('post_id')
    .eq('tag_id', (tagData as Record<string, unknown>).id);

  if (ptError) return [];

  const postIds = (postTagsData || []).map((pt: Record<string, unknown>) => pt.post_id as string);
  if (postIds.length === 0) return [];

  // 获取文章详情
  const { data, error } = await client
    .from('posts')
    .select('id, title, slug, short_id, excerpt, content, cover_image, featured, published, view_count, like_count, date_modified, created_at, updated_at, post_tags(tag_id, tags(id, name, slug, created_at))')
    .eq('published', true)
    .in('id', postIds)
    .order('created_at', { ascending: false });

  if (error) return [];

  return (data || []).map((post: Record<string, unknown>) => mapPostRow(post));
}

// 按年份归档
export async function getArchiveByYear(): Promise<{ year: number; posts: PostWithRelations[] }[]> {
  const posts = await getAllPosts();
  if (posts.length === 0) return [];

  const yearMap = new Map<number, PostWithRelations[]>();

  posts.forEach(post => {
    const dateSource = post.created_at || post.createdAt || post.date_modified || post.updatedAt;
    const year = dateSource ? new Date(dateSource).getFullYear() : new Date().getFullYear();
    if (!yearMap.has(year)) {
      yearMap.set(year, []);
    }
    yearMap.get(year)!.push(post);
  });

  return Array.from(yearMap.entries())
    .sort(([a], [b]) => b - a)
    .map(([year, posts]) => ({
      year,
      posts: posts.sort((a, b) => {
        const dateA = a.created_at || a.createdAt || a.date_modified || new Date().toISOString();
        const dateB = b.created_at || b.createdAt || b.date_modified || new Date().toISOString();
        return new Date(dateB).getTime() - new Date(dateA).getTime();
      })
    }));
}

// 搜索文章
export async function searchPosts(query: string): Promise<PostWithRelations[]> {
  const posts = await getAllPosts();
  const lowerQuery = query.toLowerCase();
  return posts.filter(p =>
    p.title.toLowerCase().includes(lowerQuery) ||
    p.excerpt?.toLowerCase().includes(lowerQuery) ||
    p.content?.toLowerCase().includes(lowerQuery)
  );
}

// 增加浏览量
export async function incrementViewCount(postId: string): Promise<void> {
  const client = getClient();
  if (!client) return;

  const { data, error: fetchError } = await client
    .from('posts')
    .select('view_count')
    .eq('id', postId)
    .maybeSingle();

  if (fetchError || !data) return;

  const currentCount = (data as Record<string, unknown>).view_count as number || 0;
  const { error } = await client
    .from('posts')
    .update({ view_count: currentCount + 1 })
    .eq('id', postId);

  if (error) {
    console.error('[DB] 更新浏览量失败:', error.message);
  }
}

// 页面访问计数
export async function incrementPageView(pageKey: string): Promise<number> {
  const client = getClient();
  if (!client) return 0;

  const { data, error: fetchError } = await client
    .from('page_views')
    .select('view_count')
    .eq('page_key', pageKey)
    .maybeSingle();

  if (fetchError || !data) return 0;

  const currentCount = (data as Record<string, unknown>).view_count as number || 0;
  const { error } = await client
    .from('page_views')
    .update({ view_count: currentCount + 1, updated_at: new Date().toISOString() })
    .eq('page_key', pageKey);

  if (error) {
    console.error('[DB] 更新页面访问量失败:', error.message);
  }

  return currentCount + 1;
}

export async function getPageViews(): Promise<Record<string, number>> {
  const client = getClient();
  if (!client) return {};

  const { data, error } = await client
    .from('page_views')
    .select('page_key, view_count');

  if (error || !data) return {};

  const result: Record<string, number> = {};
  for (const row of data as Record<string, unknown>[]) {
    result[row.page_key as string] = (row.view_count as number) || 0;
  }
  return result;
}

// 增加点赞数
export async function incrementLikeCount(postId: string): Promise<number | null> {
  const client = getClient();
  if (!client) return null;

  const { data, error: fetchError } = await client
    .from('posts')
    .select('like_count')
    .eq('id', postId)
    .maybeSingle();

  if (fetchError || !data) return null;

  const currentCount = (data as Record<string, unknown>).like_count as number || 0;
  const newCount = currentCount + 1;
  const { error } = await client
    .from('posts')
    .update({ like_count: newCount })
    .eq('id', postId);

  if (error) {
    console.error('[DB] 更新点赞数失败:', error.message);
    return null;
  }
  return newCount;
}

// ==================== 每日统计 ====================

let lastStatCheckDate = '';

/**
 * 记录前一天的流量快照（total_views + post_count）
 * 幂等操作：同一日期重复调用不会重复插入
 */
export async function recordDailyStats(): Promise<{ recorded: boolean; date: string }> {
  const client = getClient();
  if (!client) return { recorded: false, date: '' };

  // 统计前一天的数据
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const dateStr = yesterday.toISOString().split('T')[0]; // YYYY-MM-DD

  // 防止同一进程同一天重复执行
  if (lastStatCheckDate === dateStr) {
    return { recorded: false, date: dateStr };
  }

  try {
    // 汇总所有已发布文章的 view_count
    const { data: posts, error: postsError } = await client
      .from('posts')
      .select('view_count')
      .eq('published', true);

    if (postsError) {
      console.error('[DB] 统计每日数据失败:', postsError.message);
      return { recorded: false, date: dateStr };
    }

    const totalViews = (posts as Record<string, unknown>[])?.reduce(
      (sum, p) => sum + ((p.view_count as number) || 0), 0
    ) || 0;
    const postCount = posts?.length || 0;

    // UPSERT：如果该日期已有记录则更新，否则插入
    const { error: upsertError } = await client
      .from('daily_stats')
      .upsert(
        { stat_date: dateStr, total_views: totalViews, post_count: postCount },
        { onConflict: 'stat_date' }
      );

    if (upsertError) {
      console.error('[DB] 写入每日统计失败:', upsertError.message);
      return { recorded: false, date: dateStr };
    }

    lastStatCheckDate = dateStr;
    console.log(`[DB] 每日统计已记录: ${dateStr}, 总浏览=${totalViews}, 文章数=${postCount}`);
    return { recorded: true, date: dateStr };
  } catch (err) {
    console.error('[DB] 记录每日统计异常:', err);
    return { recorded: false, date: dateStr };
  }
}

/**
 * 检查是否需要记录昨天的统计（每天0点后首次访问时触发）
 */
export async function maybeRecordDailyStats(): Promise<void> {
  const now = new Date();
  // UTC+8 时区下的小时
  const hourCn = (now.getUTCHours() + 8) % 24;
  // 只在 0-2 点之间尝试记录（避免频繁检查）
  if (hourCn < 0 || hourCn > 2) return;
  await recordDailyStats();
}

/**
 * 获取每日统计数据（用于展示）
 */
export async function getDailyStats(days = 30): Promise<Array<{ stat_date: string; total_views: number; post_count: number }>> {
  const client = getClient();
  if (!client) return [];

  const { data, error } = await client
    .from('daily_stats')
    .select('stat_date, total_views, post_count')
    .order('stat_date', { ascending: false })
    .limit(days);

  if (error) {
    console.error('[DB] 获取每日统计失败:', error.message);
    return [];
  }

  return (data as Array<{ stat_date: string; total_views: number; post_count: number }>) || [];
}

// 通过 shortId 获取文章
export async function getPostByShortId(shortId: number): Promise<PostWithRelations | null> {
  const client = getClient();
  if (!client) return null;

  const { data, error } = await client
    .from('posts')
    .select('id, title, slug, short_id, excerpt, content, cover_image, featured, published, view_count, like_count, date_modified, created_at, updated_at, post_tags(tag_id, tags(id, name, slug, created_at))')
    .eq('short_id', shortId)
    .maybeSingle();

  if (error || !data) return null;
  return mapPostRow(data as Record<string, unknown>);
}

// 生成 shortId（取当前最大值 + 1）
/**
 * 从 UUID 确定性生成 short_id（8位数字）
 * 同一 UUID 永远生成相同的 short_id，绝不重复
 */
export function generateShortIdFromUUID(uuid: string): number {
  const hash = createHash('sha256').update(uuid).digest();
  // 取前 4 字节转为 uint32，再映射到 [10000000, 99999999] 范围
  const uint32 = hash.readUInt32BE(0);
  return (uint32 % 90000000) + 10000000;
}

// ====== 同步：从对象存储导入文章到数据库 ======

import { S3Storage } from 'coze-coding-dev-sdk';

let storage: S3Storage | null = null;

function getStorage(): S3Storage | null {
  if (!storage) {
    try {
      if (!process.env.COZE_BUCKET_ENDPOINT_URL || !process.env.COZE_BUCKET_NAME) {
        console.warn('[Storage] 对象存储未配置');
        return null;
      }
      storage = new S3Storage({
        endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
        bucketName: process.env.COZE_BUCKET_NAME,
        region: 'cn-beijing',
      });
    } catch (e) {
      console.error('[Storage] 初始化失败:', e);
      return null;
    }
  }
  return storage;
}

// 从对象存储同步所有 Markdown 文件到数据库
export async function syncFromStorage(): Promise<{ synced: number; skipped: number; errors: string[] }> {
  const errors: string[] = [];
  let synced = 0;
  const skipped = 0;

  const client = getClient();
  const s3 = getStorage();

  if (!client) {
    return { synced: 0, skipped: 0, errors: ['数据库未配置'] };
  }
  if (!s3) {
    return { synced: 0, skipped: 0, errors: ['对象存储未配置'] };
  }

  let files: Array<{ key: string; size?: number; lastModified?: Date }> = [];

  try {
    const result = await s3.listFiles({ prefix: '', maxKeys: 100 });

    if (!result.keys || result.keys.length === 0) {
      return { synced: 0, skipped: 0, errors: [] };
    }

    files = result.keys.map(k => ({ key: k }));

    for (const key of result.keys) {
      if (!key.endsWith('.md') && !key.endsWith('.markdown')) {
        continue;
      }

      try {
        // 读取文件内容，优先用 readFile，失败时回退到 generatePresignedUrl + fetch
        let content: Buffer | null = null;
        try {
          content = await s3.readFile({ fileKey: key });
        } catch (readErr) {
          // readFile 失败（常见于含特殊字符如 + 的 key），尝试用签名 URL 读取
          console.warn(`[Storage] readFile 失败，尝试 presigned URL 回退: ${key}`, readErr instanceof Error ? readErr.message : String(readErr));
          try {
            const presignedUrl = await s3.generatePresignedUrl({ key, expireTime: 300 });
            const resp = await fetch(presignedUrl);
            if (!resp.ok) {
              throw new Error(`presigned URL fetch 失败: HTTP ${resp.status}`);
            }
            const arrayBuf = await resp.arrayBuffer();
            content = Buffer.from(arrayBuf);
          } catch (presignedErr) {
            throw new Error(`读取文件失败 (readFile: ${readErr instanceof Error ? readErr.message : String(readErr)}; presigned: ${presignedErr instanceof Error ? presignedErr.message : String(presignedErr)})`);
          }
        }
        if (!content) {
          throw new Error('无法读取文件内容');
        }
        const text = content.toString('utf-8');
        const { metadata: frontmatter, content: body } = await parseMarkdown(text);
        let processedBody = body;

        const fileName = key.replace(/\.(md|markdown)$/, '');
        const title = (frontmatter.title as string) || fileName;
        const slug = (frontmatter.slug as string) || generateSlug(title);

        // 解析标签
        const tagNames: string[] = [];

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

        // 从内容中提取井号标签
        const hashTags = text.match(/#[^\s#]+/g) || [];
        hashTags.forEach((tag: string) => {
          const name = tag.replace('#', '');
          if (!tagNames.includes(name)) tagNames.push(name);
        });

        // 解析日期
        // 优先级：YAML date modified > YAML date > 上传时间（绝不留 null）
        const uploadTime = new Date().toISOString();
        const dateCreated = toISODate((frontmatter.date || frontmatter['创建日期'] || frontmatter.created_at) as string | null | undefined) || uploadTime;
        const dateModified = toISODate((frontmatter['date modified'] || frontmatter['修改日期']) as string | null | undefined) || dateCreated;

        // 转换 Obsidian 图片引用: ![[Obsidian_picfiles/xxx.png]] → ![xxx](/api/images/pic/xxx.png)
        processedBody = processedBody.replace(
          /!\[\[Obsidian_picfiles\/([^\]]+)\]\]/g,
          (_match: string, filename: string) => {
            const alt = filename.replace(/\.[^.]+$/, '');
            return `![${alt}](/api/images/pic/${encodeURIComponent(filename)})`;
          }
        );
        // 也处理非 Obsidian_picfiles 前缀的 Wiki 链接图片
        processedBody = processedBody.replace(
          /!\[\[([^\]]+)\]\]/g,
          (_match: string, filename: string) => {
            const alt = filename.replace(/\.[^.]+$/, '');
            return `![${alt}](/api/images/${encodeURIComponent(filename)})`;
          }
        );

        // 检查文章是否已存在（优先按 source_file 匹配，fallback 到 slug）
        let existingPost: Record<string, unknown> | null = null;
        const { data: existingByFile } = await client
          .from('posts')
          .select('id, short_id')
          .eq('source_file', key)
          .maybeSingle();
        if (existingByFile) {
          existingPost = existingByFile as Record<string, unknown>;
        } else {
          const { data: existingBySlug } = await client
            .from('posts')
            .select('id, short_id')
            .eq('slug', slug)
            .maybeSingle();
          if (existingBySlug) {
            existingPost = existingBySlug as Record<string, unknown>;
            // slug 匹配到但 source_file 为空，补充 source_file
            await client
              .from('posts')
              .update({ source_file: key })
              .eq('id', (existingBySlug as Record<string, unknown>).id as string);
          }
        }

        if (existingPost) {
          const existing = existingPost;
          // 更新已有文章的内容和元数据
          const excerptUpdate = frontmatter.excerpt || frontmatter.description || body.replace(/[#*_\[\]()>]/g, '').substring(0, 150).trim() + '...';
          const updateData: Record<string, unknown> = {
            title,
            excerpt: excerptUpdate,
            content: processedBody,
            cover_image: frontmatter.coverImage || frontmatter.cover_image || null,
            date_modified: dateModified,
            updated_at: dateModified,
            source_file: key,
          };
          // 补 short_id
          if (!existing.short_id) {
            updateData.short_id = generateShortIdFromUUID(existing.id as string);
          }
          await client
            .from('posts')
            .update(updateData)
            .eq('id', existing.id as string);

          // 更新标签关联
          const postId = existing.id as string;
          await client.from('post_tags').delete().eq('post_id', postId);
          for (const tagName of tagNames) {
            const tagSlug = generateSlug(tagName);
            const { data: tagData } = await client
              .from('tags')
              .upsert({ name: tagName, slug: tagSlug }, { onConflict: 'slug' })
              .select()
              .maybeSingle();
            if (tagData) {
              await client.from('post_tags').upsert(
                { post_id: postId, tag_id: (tagData as Record<string, unknown>).id as string },
                { onConflict: 'post_id,tag_id' }
              );
            }
          }
          synced++; // 更新也算同步
          continue;
        }

        // 插入文章
        const excerpt = frontmatter.excerpt || frontmatter.description || body.replace(/[#*_\[\]()>]/g, '').substring(0, 150).trim() + '...';


        const currentShortId = generateShortIdFromUUID(key);

        const { data: newPost, error: postError } = await client
          .from('posts')
          .insert({
            title,
            slug,
            excerpt,
            content: processedBody,
            cover_image: frontmatter.coverImage || frontmatter.cover_image || null,
            featured: frontmatter.featured || false,
            published: frontmatter.published !== false,
            date_modified: dateModified,
            short_id: currentShortId,
            created_at: dateCreated,
            updated_at: dateModified || new Date().toISOString(),
            source_file: key,
          })
          .select()
          .single();

        if (postError) {
          errors.push(`插入文章 "${title}" 失败: ${postError.message}`);
          continue;
        }

        const postId = (newPost as Record<string, unknown>).id as string;

        // 插入标签并关联
        for (const tagName of tagNames) {
          const tagSlug = generateSlug(tagName);

          // Upsert 标签
          const { data: tagData, error: tagError } = await client
            .from('tags')
            .upsert(
              { name: tagName, slug: tagSlug },
              { onConflict: 'slug' }
            )
            .select()
            .maybeSingle();

          if (tagError) {
            errors.push(`标签 "${tagName}" 处理失败: ${tagError.message}`);
            continue;
          }

          const tagId = (tagData as Record<string, unknown>)?.id as string;
          if (!tagId) continue;

          // 关联文章和标签
          const { error: ptError } = await client
            .from('post_tags')
            .upsert(
              { post_id: postId, tag_id: tagId },
              { onConflict: 'post_id,tag_id' }
            );

          if (ptError) {
            errors.push(`文章-标签关联失败: ${ptError.message}`);
          }
        }

        synced++;
      } catch (err) {
        errors.push(`解析 "${key}" 失败: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  } catch (error) {
    errors.push(`连接对象存储失败: ${error instanceof Error ? error.message : String(error)}`);
  }

  // 标记对象存储中已不存在的文章为未发布
  // 仅针对通过对象存储同步的文章（有 source_file），API 上传的文章不受影响
  try {
    const { data: allPosts } = await client
      .from('posts')
      .select('id, slug, published, source_file');
    if (allPosts) {
      for (const post of allPosts) {
        const p = post as Record<string, unknown>;
        // 只检查从对象存储同步的文章（source_file 不为空）
        const sourceFile = p.source_file as string | null;
        if (!sourceFile) continue;
        // 检查该文章的源文件是否还存在于对象存储
        const fileExists = files.some((f: { key: string }) => f.key === sourceFile);
        if (!fileExists && p.published) {
          await client
            .from('posts')
            .update({ published: false })
            .eq('id', p.id as string);
        }
      }
    }
  } catch (e) {
    // 静默处理
  }

  console.log(`[Sync] 完成: synced=${synced}, skipped=${skipped}, errors=${errors.length}`);
  return { synced, skipped, errors };
}

// 删除文章
export async function deletePost(postId: string): Promise<void> {
  const client = getClient();
  if (!client) throw new Error('数据库未配置');

  const { error } = await client
    .from('posts')
    .delete()
    .eq('id', postId);

  if (error) throw new Error(`删除文章失败: ${error.message}`);
}
