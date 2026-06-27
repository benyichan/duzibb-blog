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
 * POST /api/images/upload
 * 独立图片上传接口，支持指定对象存储路径
 *
 * FormData 字段:
 *   - file: 图片文件（必填，支持多个）
 *   - path: 目标路径，如 "images/我的文章/" 或 "pic/"（可选，默认 "images/"）
 *
 * 对象存储中的 key = path + sanitizeFileName(filename)
 * 文件夹不需要预先创建，S3 路径中的 "/" 会自动体现为文件夹结构
 *
 * 返回的 markdownSnippet 可直接复制到 .md 文件中引用图片
 */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const targetPath = (formData.get('path') as string) || 'images/';

    // Support single or multiple files
    const files: File[] = [];
    const fileEntry = formData.get('file');
    if (fileEntry instanceof File) {
      files.push(fileEntry);
    }
    // Check for multiple files under "files" or "file" key
    const allEntries = formData.getAll('file');
    for (const entry of allEntries) {
      if (entry instanceof File && !files.some(f => f === entry)) {
        files.push(entry);
      }
    }
    const filesEntries = formData.getAll('files');
    for (const entry of filesEntries) {
      if (entry instanceof File) {
        files.push(entry);
      }
    }

    if (files.length === 0) {
      return NextResponse.json(
        { success: false, error: '没有上传文件' },
        { status: 400 }
      );
    }

    const s3 = getStorage();
    if (!s3) {
      return NextResponse.json(
        { success: false, error: '对象存储未配置' },
        { status: 503 }
      );
    }

    // Normalize path: ensure it ends with "/"
    const normalizedPath = targetPath.endsWith('/') ? targetPath : `${targetPath}/`;

    const domain = process.env.COZE_PROJECT_DOMAIN_DEFAULT || 'http://localhost:5000';
    const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;

    const results = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const fullFileName = `${normalizedPath}${file.name}`;

      // Upload to object storage
      const actualKey = await s3.uploadFile({
        fileContent: buffer,
        fileName: fullFileName,
        contentType: file.type || 'image/octet-stream',
      });

      // The proxy URL that resolves the image through our API
      // This URL works regardless of sanitizeFileName transformations
      const proxyPath = `/api/images/${actualKey}`;
      const fullUrl = `${baseUrl}${proxyPath}`;

      // Generate markdown snippet for direct use
      const altText = file.name.replace(/\.[^.]+$/, '');
      const markdownSnippet = `![${altText}](${fullUrl})`;

      results.push({
        originalName: file.name,
        key: actualKey,
        url: fullUrl,
        markdownSnippet,
        size: file.size,
        contentType: file.type,
      });
    }

    return NextResponse.json({
      success: true,
      data: results.length === 1 ? results[0] : results,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[Image Upload] Error:', msg);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
