import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getRecentPosts, getPopularPosts, getPopularTags } from "@/lib/db-service";
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function HomePage() {
  const [recentPosts, popularPosts, popularTags] = await Promise.all([
    getRecentPosts(3),
    getPopularPosts(4),
    getPopularTags(10),
  ]);

  return (
    <main className="min-h-screen bg-paper">
      {/* Hero */}
      <section className="pt-32 pb-16 px-6 relative overflow-hidden">
        <div className="absolute top-20 right-[10%] w-64 h-64 rounded-full bg-accent/5 blur-3xl" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <p className="text-sm font-medium text-accent tracking-[0.3em] uppercase mb-6">
            Welcome to
          </p>
          <h1 className="text-5xl md:text-7xl font-serif font-bold text-ink mb-6 leading-tight">
            Benyi&apos;s <span className="text-accent">Blog</span>
          </h1>
        </div>
      </section>

      {/* Ornamental Divider */}
      <div className="max-w-4xl mx-auto px-6 mb-16">
        <div className="divider-ornament">
          <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0 animate-pulse" />
        </div>
      </div>

      {/* Latest Posts */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="flex items-center justify-between mb-10">
          <h2 className="section-title text-sm font-semibold text-muted tracking-widest uppercase">
            最新发布
          </h2>
          <Link
            href="/archive"
            className="flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors"
          >
            查看全部
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid gap-8">
          {recentPosts.map((post, index) => (
            <article key={post.id} className="group">
              <Link href={`/post/${post.short_id || encodeURIComponent(post.slug)}`}>
                <div className="flex items-start gap-6 p-6 -mx-6 rounded-2xl hover:bg-surface transition-colors">
                  {/* Number */}
                  <span className="text-5xl font-serif font-bold text-accent/20 group-hover:text-accent/40 transition-colors select-none mt-1">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {post.tags?.slice(0, 3).map((tag, i) => (
                        <span
                          key={tag.slug}
                          className="text-xs font-medium px-2.5 py-1 rounded-full bg-accent/10 text-accent-dark"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>

                    {/* Title */}
                    <h3 className="text-xl md:text-2xl font-serif font-semibold text-ink mb-2 group-hover:text-accent-dark transition-colors">
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-muted line-clamp-2 mb-4">
                      {post.excerpt || "暂无简介"}
                    </p>

                    {/* Date */}
                    <time className="text-sm text-muted-light">
                      {(() => {
                        const ds = post.created_at || post.createdAt || post.date_modified || post.updatedAt || post.updated_at;
                        const d = ds ? new Date(ds) : new Date();
                        return d.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" });
                      })()}
                    </time>
                  </div>

                  {/* Arrow */}
                  <div className="hidden md:flex items-center justify-center w-10 h-10 rounded-full border border-border group-hover:border-accent group-hover:bg-accent/5 transition-all mt-2">
                    <ArrowRight className="w-4 h-4 text-muted group-hover:text-accent transition-colors" />
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Popular Posts */}
      <section className="bg-surface py-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center justify-between mb-10">
            <h2 className="section-title text-sm font-semibold text-muted tracking-widest uppercase">
              热门文章
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {popularPosts.map((post, index) => (
              <article key={post.id} className="group">
                <Link href={`/post/${post.short_id || encodeURIComponent(post.slug)}`}>
                  <div className="bg-paper border border-border rounded-xl p-6 hover:border-accent/40 hover:shadow-sm transition-all">
                    {/* Rank */}
                    <span className="text-3xl font-serif font-bold text-accent/25 mb-3 block">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {post.tags?.slice(0, 2).map((tag) => (
                        <span
                          key={tag.slug}
                          className="text-xs font-medium px-2 py-0.5 rounded-full bg-accent/10 text-accent-dark"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-serif font-semibold text-ink mb-3 group-hover:text-accent-dark transition-colors line-clamp-2">
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-sm text-muted line-clamp-2 min-h-[2.5rem]">
                      {post.excerpt || "暂无简介"}
                    </p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Tags */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <div className="flex items-center justify-between mb-10">
          <h2 className="section-title text-sm font-semibold text-muted tracking-widest uppercase">
            标签
          </h2>
          <Link
            href="/tags"
            className="flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors"
          >
            查看全部
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-3">
          {popularTags.map((tag, i) => (
            <Link
              key={tag.slug}
              href={`/tags/${tag.slug}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-accent/10 text-accent-dark hover:bg-accent/20 transition-all"
            >
              <span>{tag.name}</span>
              <span className="text-xs opacity-60">({tag.postCount || 0})</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
