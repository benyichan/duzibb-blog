import Link from 'next/link'
import { getAllTags } from '@/lib/db-service'
import { SITE_CONFIG } from '@/lib/constants'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: `标签 - ${SITE_CONFIG.name}`,
  description: '浏览所有文章标签',
}

export default async function TagsPage() {
  const tags = await getAllTags()
  
  return (
    <div className="min-h-screen bg-paper">
      <main className="max-w-4xl mx-auto px-6 py-16 pt-24">
        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-12 text-ink">
          标签
        </h1>
        
        <div className="flex flex-wrap gap-3">
          {tags.map((tag, i) => (
            <Link
              key={tag.slug}
              href={`/tags/${tag.slug}`}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-accent/10 text-accent-dark hover:bg-accent/20 transition-all"
            >
              <span>{tag.name}</span>
              <span className="text-xs opacity-60">
                {tag.postCount || 0}
              </span>
            </Link>
          ))}
        </div>
        
        {tags.length === 0 && (
          <p className="text-muted text-center py-20">
            暂无标签
          </p>
        )}
      </main>
      
    </div>
  )
}
