// Post types for Supabase
export interface Tag {
  id: string
  name: string
  slug: string
  created_at: string
  count?: number
}

export interface TagWithCount {
  id: string
  name: string
  slug: string
  postCount?: number
}

export interface Post {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  cover_image: string | null
  featured: boolean
  published: boolean
  view_count: number | null
  like_count: number | null
  short_id: number | null
  created_at: string
  updated_at: string | null
  // 支持 YAML front matter 中的 date_modified
  date_modified?: string
  // 支持 camelCase 格式
  createdAt?: string
  updatedAt?: string
  viewCount?: number
  coverImage?: string
}

export interface PostWithRelations extends Post {
  tags: Tag[]
}

// Post list variant type
export interface PostListItem {
  id: string
  title: string
  slug: string
  excerpt: string | null
  cover_image: string | null
  featured: boolean
  published: boolean
  view_count: number | null
  created_at: string
  tags: Tag[]
}

export interface FrontMatter {
  title?: string
  date?: string
  date_modified?: string
  'date modified'?: string
  tags?: string | string[]
  tag?: string | string[]
  excerpt?: string
  coverImage?: string
  coverImageAlt?: string
  published?: boolean
  featured?: boolean
  author?: string
  // 支持空格分隔的标签字符串，如 "宋词 文学 晏殊"
  [key: string]: unknown
}

export interface MarkdownParseResult {
  frontMatter: FrontMatter
  content: string
  toc: TocItem[]
}

export interface TocItem {
  id: string
  text: string
  level: number
}
