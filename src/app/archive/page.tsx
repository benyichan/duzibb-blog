import Link from 'next/link'
import { getArchiveByYear } from '@/lib/db-service'
import { SITE_CONFIG } from '@/lib/constants'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata = {
  title: `归档 - ${SITE_CONFIG.name}`,
  description: '所有文章的存档',
}

export default async function ArchivePage() {
  const archiveData = await getArchiveByYear()
  const totalPosts = archiveData.reduce((sum, { posts }) => sum + posts.length, 0)

  return (
    <div className="min-h-screen bg-paper">
      <main className="max-w-4xl mx-auto px-6 py-16 pt-24">
        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-ink">
          归档
        </h1>
        <p className="text-muted mb-8">
          共 {totalPosts} 篇文章
        </p>

        {/* 年份锚点导航 */}
        {archiveData.length > 1 && (
          <nav className="flex flex-wrap gap-2 mb-12">
            {archiveData.map(({ year, posts }) => (
              <a
                key={year}
                href={`#year-${year}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm bg-surface hover:bg-accent/10 text-muted hover:text-accent-dark transition-colors"
              >
                <span className="font-medium">{year}</span>
                <span className="text-xs text-muted-light">{posts.length}</span>
              </a>
            ))}
          </nav>
        )}

        <div className="space-y-16">
          {archiveData.map(({ year, posts }, yearIndex) => (
            <section key={year} id={`year-${year}`}>
              <div className="flex items-baseline gap-3 mb-6">
                <h2 className="font-serif text-3xl font-bold text-accent">
                  {year}
                </h2>
                <span className="text-sm text-muted-light">{posts.length} 篇</span>
              </div>

              <div className="space-y-4">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/post/${post.short_id || post.slug}`}
                    className="block group"
                  >
                    <article className="flex items-start gap-4 p-4 -mx-4 rounded-lg hover:bg-surface transition-colors">
                      <time className="text-sm text-muted-light shrink-0 w-16 pt-0.5">
                        {(() => {
                          const date = post.created_at || post.date_modified || post.createdAt || post.updated_at;
                          const d = date ? new Date(date) : new Date();
                          return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
                        })()}
                      </time>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-ink group-hover:text-accent-dark transition-colors truncate">
                          {post.title}
                        </h3>
                        {post.excerpt && (
                          <p className="text-sm text-muted mt-1 line-clamp-1">
                            {post.excerpt}
                          </p>
                        )}
                      </div>
                      {post.tags && post.tags.length > 0 && (
                        <span className="text-xs text-muted-light shrink-0 hidden sm:block">
                          {post.tags[0].name}
                        </span>
                      )}
                    </article>
                  </Link>
                ))}
              </div>

              {/* 年份间分割线 */}
              {yearIndex < archiveData.length - 1 && (
                <div className="mt-12 border-t border-border/50" />
              )}
            </section>
          ))}
        </div>

        {archiveData.length === 0 && (
          <p className="text-muted text-center py-20">
            暂无文章
          </p>
        )}
      </main>
    </div>
  )
}
