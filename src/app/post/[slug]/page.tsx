import { getPostBySlug, getPostByShortId, incrementViewCount } from '@/lib/db-service'
import { markdownToHtml, extractHeadings } from '@/lib/markdown'
import { MarkdownRenderer } from '@/components/post/markdown-renderer'
import { PostHeader } from '@/components/post/post-header'
import { PostNavigation } from '@/components/post/post-navigation'
import { TableOfContents } from '@/components/post/table-of-contents'
import { ReadingProgress } from '@/components/post/reading-progress'
import { Header } from '@/components/layout/header'
import { ViewTracker } from '@/components/post/view-tracker'
import { LikeButton } from '@/components/post/like-button'
import Link from 'next/link'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await resolvePost(slug)
  
  if (!post) {
    return { title: '文章未找到' }
  }
  
  const baseUrl = getBaseUrl()

  return {
    title: `${post.title} - Benyi's Blog`,
    description: post.excerpt || post.title,
    alternates: {
      canonical: `${baseUrl}/post/${post.short_id}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt || post.title,
      url: `${baseUrl}/post/${post.short_id}`,
      type: 'article',
      publishedTime: post.created_at,
      modifiedTime: post.date_modified,
      tags: post.tags?.map((t: { name: string }) => t.name),
      images: post.cover_image ? [post.cover_image] : [],
    },
  }
}

// 支持短数字ID或slug查找
async function resolvePost(slug: string) {
  const decoded = decodeURIComponent(slug)
  
  // 先尝试 shortId（纯数字）
  const shortId = parseInt(decoded, 10)
  if (!isNaN(shortId) && String(shortId) === decoded) {
    const post = await getPostByShortId(shortId)
    if (post) return post
  }
  
  // 再尝试 slug
  return await getPostBySlug(decoded)
}

function getBaseUrl() {
  const domain = process.env.COZE_PROJECT_DOMAIN_DEFAULT || ''
  if (domain) return domain.startsWith('http') ? domain : `https://${domain}`
  return process.env.COZE_PROJECT_DOMAIN_DEFAULT || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5000'
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await resolvePost(slug)
  
  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="text-center">
          <h1 className="text-4xl font-serif font-bold text-ink mb-4">文章未找到</h1>
          <p className="text-muted mb-8">
            抱歉，您访问的文章不存在或已被删除。
          </p>
          <Link
            href="/"
            className="text-accent-dark hover:text-accent transition-colors"
          >
            返回首页
          </Link>
        </div>
      </div>
    )
  }
  
  const html = await markdownToHtml(post.content, post.slug)
  const headings = extractHeadings(post.content)
  
  const baseUrl = getBaseUrl()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || post.title,
    author: {
      '@type': 'Person',
      name: '本义',
    },
    datePublished: post.created_at,
    dateModified: post.date_modified || post.created_at,
    url: `${baseUrl}/post/${post.short_id}`,
    ...(post.cover_image ? { image: post.cover_image } : {}),
  }

  return (
    <div className="min-h-screen bg-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ReadingProgress />
      <Header />
      
      <main className="max-w-4xl mx-auto px-6 py-12">
        <article>
          <PostHeader post={post} />
          
          <ViewTracker postId={post.id} />
          
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-12 mt-12">
            {/* Main Content */}
            <div className="prose-article">
              <MarkdownRenderer html={html} />
            </div>
            
            {/* Sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                {headings.length > 0 && (
                  <TableOfContents headings={headings} />
                )}
              </div>
            </aside>
          </div>

          {/* 点赞按钮 */}
          <LikeButton postId={post.id} initialCount={post.like_count || 0} />
        </article>
        
        <PostNavigation currentSlug={decodeURIComponent(slug)} />
      </main>
    </div>
  )
}

