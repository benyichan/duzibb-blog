import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const domain = process.env.COZE_PROJECT_DOMAIN_DEFAULT || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5000'
  const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`
  const siteUrl = baseUrl

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/_next/', '/static/'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
