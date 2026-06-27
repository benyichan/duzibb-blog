import { NextResponse } from 'next/server';
import { S3Storage } from 'coze-coding-dev-sdk';

let storage: S3Storage | null = null;

function getStorage(): S3Storage | null {
  if (!storage) {
    try {
      if (!process.env.COZE_BUCKET_ENDPOINT_URL || !process.env.COZE_BUCKET_NAME) {
        return null;
      }
      storage = new S3Storage({
        endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
        bucketName: process.env.COZE_BUCKET_NAME,
        region: 'cn-beijing',
      });
    } catch {
      return null;
    }
  }
  return storage;
}

/**
 * Fuzzy match: check if a stored key corresponds to the requested filename.
 * Handles UUID-prefixed names like: forest-ink---hermes-agent--h-ai--20260513_213226-slide-01_45472157
 * matching request for: forest-ink-slide-01.png
 *
 * Strategy: split the requested base name into tokens, check all tokens appear in the stored key's filename part.
 */
function fuzzyMatchFileName(requestedName: string, storedKey: string): boolean {
  // Extract just the filename portion of the stored key
  const storedFileName = storedKey.split('/').pop() || '';

  // Remove extension from requested name
  const requestedBase = requestedName.replace(/\.[^.]+$/, '');

  // Split into tokens of length > 1 (avoid single-char tokens that cause false positives)
  const tokens = requestedBase.split(/[-_\s]+/).filter(t => t.length > 1);
  if (tokens.length === 0) return false;

  // All tokens must appear in the stored filename (case-insensitive)
  const lower = storedFileName.toLowerCase();
  return tokens.every(t => lower.includes(t.toLowerCase()));
}

/**
 * Image proxy API: /api/images/{slug}/{filename}
 * Looks up the image in object storage and redirects to a presigned URL.
 * This avoids storing expiring URLs in the database.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const filePath = path.join('/');

    if (!filePath) {
      return NextResponse.json({ error: '路径不能为空' }, { status: 400 });
    }

    const s3 = getStorage();
    if (!s3) {
      return NextResponse.json({ error: '对象存储未配置' }, { status: 503 });
    }

    // Try exact path first: images/{slug}/{filename}, pic/{filename}, or raw path
    const possibleKeys = [
      `images/${filePath}`,
      filePath.startsWith('pic/') ? filePath : `pic/${filePath.split('/').pop()}`,
      filePath,
    ];

    for (const key of possibleKeys) {
      const exists = await s3.fileExists({ fileKey: key });
      if (exists) {
        const signedUrl = await s3.generatePresignedUrl({
          key,
          expireTime: 3600,
        });
        return NextResponse.redirect(signedUrl);
      }
    }

    // Fuzzy match: list files and find the best match
    // This handles:
    // 1. UUID-prefixed filenames from S3Storage.uploadFile()
    // 2. Sanitized (pinyin) folder names when slug contains CJK characters
    const slugParts = filePath.split('/');
    const fileName = slugParts[slugParts.length - 1];

    // Search in multiple prefixes:
    // - images/{slug}/ — exact slug match
    // - images/ — global search (handles pinyin folder names)
    // - pic/ — Obsidian pic folder
    const searchPrefixes = [
      `images/${slugParts[0]}/`,
      'images/',
      'pic/',
    ];

    // Deduplicate: collect all candidate keys from all prefixes, then rank
    const candidates: string[] = [];
    const seenKeys = new Set<string>();

    for (const prefix of searchPrefixes) {
      const listResult = await s3.listFiles({
        prefix,
        maxKeys: 200,
      });

      if (listResult.keys && listResult.keys.length > 0) {
        for (const key of listResult.keys) {
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);

          // Exact suffix match (highest priority)
          if (key.endsWith(fileName) || key.includes(`_${fileName}`)) {
            const signedUrl = await s3.generatePresignedUrl({
              key,
              expireTime: 3600,
            });
            return NextResponse.redirect(signedUrl);
          }

          candidates.push(key);
        }
      }
    }

    // Fuzzy match on remaining candidates
    for (const key of candidates) {
      if (fuzzyMatchFileName(fileName, key)) {
        const signedUrl = await s3.generatePresignedUrl({
          key,
          expireTime: 3600,
        });
        return NextResponse.redirect(signedUrl);
      }
    }

    return NextResponse.json({ error: '图片未找到' }, { status: 404 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[Image Proxy] Error:', msg);
    return NextResponse.json({ error: '图片加载失败' }, { status: 500 });
  }
}
