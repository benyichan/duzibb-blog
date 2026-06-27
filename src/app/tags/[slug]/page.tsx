import Link from 'next/link'
import { getPostsByTag, getAllTags } from '@/lib/db-service'
import { SITE_CONFIG } from '@/lib/constants'
import { PostCard } from '@/components/post/post-card'

export const dynamic = 'force-dynamic'
export const revalidate = 0


export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)
  const posts = await getPostsByTag(decodedSlug)
  
  if (posts.length === 0) {
    return {
      title: '标签未找到',
    }
  }
  
  const tagName = posts[0]?.tags?.[0]?.name || decodedSlug
  
  return {
    title: `${tagName} - 标签 - ${SITE_CONFIG.name}`,
    description: `浏览所有关于「${tagName}」的文章`,
  }
}

export default async function TagPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const decodedSlug = decodeURIComponent(slug)
  const posts = await getPostsByTag(decodedSlug)
  
  if (posts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="text-center">
          <h1 className="text-4xl font-serif font-bold text-ink mb-4">标签未找到</h1>
          <p className="text-muted mb-8">
            抱歉，该标签不存在。
          </p>
          <Link
            href="/tags"
            className="text-accent-dark hover:text-accent transition-colors"
          >
            浏览所有标签
          </Link>
        </div>
      </div>
    )
  }
  
  const tagName = posts[0]?.tags?.[0]?.name || slug
  
  return (
    <main className="min-h-screen bg-paper">
      {/* Hero */}
      <section className="pt-32 pb-12 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm font-medium text-accent tracking-[0.3em] uppercase mb-4">
            Tag
          </p>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-ink mb-4">
            {tagName}
          </h1>
          <p className="text-muted">
            共 {posts.length} 篇文章
          </p>
        </div>
      </section>
      
      {/* Posts */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="space-y-8">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} variant="list" />
          ))}
        </div>
      </section>
    </main>
  )
}
