import { MetadataRoute } from 'next'
import { getSupabaseClient } from '@/storage/database/supabase-client'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const domain = process.env.COZE_PROJECT_DOMAIN_DEFAULT || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5000'
  const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/archive`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
    { url: `${baseUrl}/tags`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.5 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
  ]

  let postPages: MetadataRoute.Sitemap = []
  try {
    const client = getSupabaseClient()
    if (client) {
      const { data } = await client
        .from('posts')
        .select('short_id, created_at, updated_at')
        .eq('published', true)
        .order('created_at', { ascending: false })

      if (data) {
        postPages = data.map((post: { short_id: number; created_at: string; updated_at: string | null }) => ({
          url: `${baseUrl}/post/${post.short_id}`,
          lastModified: new Date(post.updated_at || post.created_at),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        }))
      }
    }
  } catch {
    // sitemap generation failed, return static pages only
  }

  return [...staticPages, ...postPages]
}
