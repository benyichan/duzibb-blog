export const SITE_CONFIG = {
  name: "Benyi's Blog",
  description: '个人博客 - 记录思考、分享知识、沉淀经验',
  author: '本义',
  url: process.env.COZE_PROJECT_DOMAIN_DEFAULT || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5000',
  locale: 'zh-CN',
}

export const DEFAULT_PAGE_SIZE = 10

export const ADMIN_NAV_ITEMS = [
  { href: '/admin', label: '概览' },
  { href: '/admin/posts', label: '文章管理' },
  { href: '/admin/upload', label: '上传文章' },
]

export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export const TAG_COLORS = [
  '#E67E22', // Orange
  '#3498DB', // Blue
  '#27AE60', // Green
  '#9B59B6', // Purple
  '#E74C3C', // Red
  '#1ABC9C', // Teal
  '#F39C12', // Yellow
  '#34495E', // Dark Gray
]

// Demo data for when database is not available
export const DEMO_POSTS = [
  {
    slug: 'getting-started-with-markdown',
    title: 'Markdown 写作入门指南',
    excerpt: '探索 Markdown 的基础语法，学习如何用它来创作清晰、结构化的文档。从标题到代码块，一步步掌握这种简洁而强大的标记语言。',
    coverImage: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&h=600&fit=crop',
    tags: ['技术', '写作'],
    featured: true,
    author: '墨染',
    date: '2024/01/15',
  },
  {
    slug: 'design-systems-principles',
    title: '设计系统的核心原则',
    excerpt: '深入探讨设计系统背后的哲学与实践，从色彩理论到排版规范，学习如何构建一致且可扩展的设计语言。',
    coverImage: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=800&h=600&fit=crop',
    tags: ['设计', '产品'],
    featured: true,
    author: '墨染',
    date: '2024/01/10',
  },
  {
    slug: 'web-performance-optimization',
    title: 'Web 性能优化实战',
    excerpt: '从 Core Web Vitals 到加载策略，全面提升你的网站性能。了解图片优化、代码分割和缓存策略的最佳实践。',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop',
    tags: ['技术', '性能'],
    featured: true,
    author: '墨染',
    date: '2024/01/05',
  },
  {
    slug: 'reading-notes-2023',
    title: '2023 年阅读书单与笔记',
    excerpt: '回顾过去一年的阅读旅程，从技术书籍到文学作品，分享那些给我带来启发的文字和思考。',
    coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=600&fit=crop',
    tags: ['生活', '阅读'],
    featured: false,
    author: '墨染',
    date: '2023/12/28',
  },
  {
    slug: 'typescript-advanced-patterns',
    title: 'TypeScript 高级模式探索',
    excerpt: '深入 TypeScript 的类型系统，学习泛型、条件类型和映射类型等高级特性，写出更健壮的代码。',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=600&fit=crop',
    tags: ['技术', '编程'],
    featured: false,
    author: '墨染',
    date: '2023/12/20',
  },
  {
    slug: 'minimalist-life-philosophy',
    title: '极简生活的思考',
    excerpt: '在信息爆炸的时代，如何通过极简主义找到内心的平静。从物质到数字，从生活到工作。',
    coverImage: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=800&h=600&fit=crop',
    tags: ['生活', '思考'],
    featured: false,
    author: '墨染',
    date: '2023/12/15',
  },
]

export const FEATURED_POSTS = DEMO_POSTS.filter(post => post.featured)

export const DEMO_TAGS = [
  { name: '技术', slug: 'tech', color: '#E67E22', count: 12 },
  { name: '设计', slug: 'design', color: '#3498DB', count: 8 },
  { name: '生活', slug: 'life', color: '#27AE60', count: 7 },
  { name: '阅读', slug: 'reading', color: '#9B59B6', count: 5 },
  { name: '编程', slug: 'programming', color: '#E74C3C', count: 4 },
  { name: '写作', slug: 'writing', color: '#1ABC9C', count: 3 },
  { name: '产品', slug: 'product', color: '#F39C12', count: 3 },
  { name: '性能', slug: 'performance', color: '#34495E', count: 2 },
]
