import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkRehype from 'remark-rehype'
import rehypeHighlight from 'rehype-highlight'
import rehypeRaw from 'rehype-raw'
import rehypeStringify from 'rehype-stringify'
import type { Root } from 'hast'

export interface TocItem {
  id: string
  text: string
  level: number
}

/**
 * Custom rehype plugin to generate heading IDs that work with CJK characters
 * Uses a simple hash-based approach for non-ASCII text
 */
function rehypeCustomSlug() {
  let headingCounter = 0

  return (tree: Root) => {
    const visit = (node: unknown) => {
      if (!node || typeof node !== 'object') return
      const n = node as Record<string, unknown>

      if (n.type === 'element' && typeof n.tagName === 'string' && /^h[1-6]$/.test(n.tagName as string)) {
        // Extract text content from heading
        const getText = (inner: unknown): string => {
          if (!inner || typeof inner !== 'object') return ''
          const obj = inner as Record<string, unknown>
          if (typeof obj.value === 'string') return obj.value
          if (Array.isArray(obj.children)) {
            return obj.children.map((c: unknown) => getText(c)).join('')
          }
          return ''
        }

        const text = getText(node).trim()
        if (!text) return

        // Generate a slug: try ASCII-friendly first, fall back to hash
        const asciiSlug = text
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '')

        if (asciiSlug && /[a-z0-9]/.test(asciiSlug)) {
          n.properties = (n.properties || {}) as Record<string, unknown>
          ;(n.properties as Record<string, unknown>).id = asciiSlug
        } else {
          // For CJK or other non-ASCII text, use a short hash
          headingCounter++
          const hash = simpleHash(text)
          n.properties = (n.properties || {}) as Record<string, unknown>
          ;(n.properties as Record<string, unknown>).id = `heading-${hash}-${headingCounter}`
        }
      }

      // Recurse into children
      if (Array.isArray(n.children)) {
        for (const child of n.children) {
          visit(child)
        }
      }
    }

    visit(tree)
  }
}

/**
 * Simple hash function for generating short IDs from CJK text
 */
function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36)
}

/**
 * Custom rehype plugin to rewrite relative image paths
 */
function rehypeRewriteImagePaths(slug: string) {
  return (tree: Root) => {
    const visit = (node: unknown) => {
      if (!node || typeof node !== 'object') return
      const n = node as Record<string, unknown>

      if (
        n.type === 'element' &&
        n.tagName === 'img' &&
        n.properties &&
        typeof (n.properties as Record<string, unknown>).src === 'string'
      ) {
        const src = (n.properties as Record<string, unknown>).src as string
        // Skip absolute URLs and data URIs
        if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) return
        // Rewrite relative paths
        if (src.startsWith('./')) {
          (n.properties as Record<string, unknown>).src = `/api/images/${slug}/${src.slice(2)}`
        } else if (src.startsWith('../')) {
          (n.properties as Record<string, unknown>).src = `/api/images/${slug}/${src}`
        } else if (!src.startsWith('/')) {
          (n.properties as Record<string, unknown>).src = `/api/images/${slug}/${src}`
        }
      }

      // Recurse into children
      if (Array.isArray(n.children)) {
        for (const child of n.children) {
          visit(child)
        }
      }
    }

    visit(tree)
  }
}

/**
 * Custom rehype plugin to convert deprecated HTML align attributes to inline styles
 * remarkGfm generates <th align="center"> etc., which is deprecated in HTML5
 */
function rehypeTableAlign() {
  return (tree: Root) => {
    const visit = (node: unknown) => {
      if (!node || typeof node !== 'object') return
      const n = node as Record<string, unknown>

      if (
        n.type === 'element' &&
        (n.tagName === 'th' || n.tagName === 'td') &&
        n.properties &&
        typeof (n.properties as Record<string, unknown>).align === 'string'
      ) {
        const align = (n.properties as Record<string, unknown>).align as string
        // Convert align to style, preserve existing style
        const existingStyle = typeof (n.properties as Record<string, unknown>).style === 'string'
          ? (n.properties as Record<string, unknown>).style as string
          : ''
        ;(n.properties as Record<string, unknown>).style = `${existingStyle}text-align:${align};`.trimStart()
        // Remove deprecated align attribute
        delete (n.properties as Record<string, unknown>).align
      }

      // Recurse into children
      if (Array.isArray(n.children)) {
        for (const child of n.children) {
          visit(child)
        }
      }
    }

    visit(tree)
  }
}

/**
 * Convert Markdown string to HTML
 * @param markdown - The markdown content
 * @param postSlug - Optional slug for rewriting relative image paths
 */
export async function markdownToHtml(markdown: string, postSlug?: string): Promise<string> {
  // Filter out tag-only lines (lines that contain only hashtags like #标签1 #标签2)
  // But NOT headings (which have # followed by space)
  const filteredMarkdown = markdown
    .split('\n')
    .filter(line => {
      const trimmed = line.trim()
      // Skip lines that are just tags (e.g. #标签1 #标签2)
      // But NOT headings like ## Title (which have # followed by space)
      if (/^#[\w\u4e00-\u9fa5]+(\s+#[\w\u4e00-\u9fa5]+)*$/.test(trimmed)) {
        return false
      }
      return true
    })
    .join('\n')

  // Pipeline order matters:
  // 1. remarkParse - parse markdown to mdast
  // 2. remarkGfm - support GFM (tables, strikethrough, etc.)
  // 3. remarkMath - support math notation
  // 4. remarkRehype - convert mdast to hast (HTML AST)
  // 5. rehypeRaw - parse raw HTML left in the tree (must come before sanitize)
  // 6. rehypeCustomSlug - add IDs to headings (handles CJK)
  // 7. rehypeHighlight - syntax highlighting for code blocks
  // 8. rehypeRewriteImagePaths - rewrite relative image paths
  // 9. rehypeStringify - convert hast to HTML string
  //
  // NOTE: rehypeSanitize removed - for a personal blog with trusted content,
  // it causes more problems than it solves (strips tables, custom elements, etc.)
  const pipeline = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeCustomSlug)
    .use(rehypeHighlight, { detect: true })
    .use(rehypeTableAlign)

  // Rewrite relative image paths if postSlug is provided
  if (postSlug) {
    pipeline.use(rehypeRewriteImagePaths(postSlug) as never)
  }

  pipeline.use(rehypeStringify)

  const result = await pipeline.process(filteredMarkdown)

  return result.toString()
}

/**
 * Extract headings from markdown for table of contents
 * Works with RAW MARKDOWN, not HTML output
 */
export function extractHeadings(markdown: string): TocItem[] {
  const headings: TocItem[] = []
  let headingCounter = 0

  // Match markdown headings (## through ######, but typically h2-h4)
  const regex = /^(#{2,6})\s+(.+)$/gm
  let match

  while ((match = regex.exec(markdown)) !== null) {
    const level = match[1].length
    const text = match[2].trim()

    if (!text) continue

    // Generate ID matching the rehypeCustomSlug plugin logic
    const asciiSlug = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

    headingCounter++
    const id = (asciiSlug && /[a-z0-9]/.test(asciiSlug))
      ? asciiSlug
      : `heading-${simpleHash(text)}-${headingCounter}`

    headings.push({ id, text, level })
  }

  return headings
}

/**
 * Parse markdown content that may contain YAML front matter
 * Returns the body content without the front matter
 */
export function parseFrontmatter(markdownContent: string): { content: string; metadata: Record<string, unknown> } {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n?/
  const match = markdownContent.match(frontmatterRegex)

  if (match) {
    const yamlStr = match[1]
    const content = markdownContent.slice(match[0].length)
    // Simple YAML parsing for key-value pairs
    const metadata: Record<string, unknown> = {}
    for (const line of yamlStr.split('\n')) {
      const colonIdx = line.indexOf(':')
      if (colonIdx > 0) {
        const key = line.slice(0, colonIdx).trim()
        const value = line.slice(colonIdx + 1).trim()
        if (value && !value.startsWith('#')) {
          metadata[key] = value
        }
      }
    }
    return { content, metadata }
  }

  return { content: markdownContent, metadata: {} }
}

/**
 * Parse markdown (alias for parseFrontmatter, used by db-service)
 */
export function parseMarkdown(content: string): { content: string; metadata: Record<string, unknown> } {
  return parseFrontmatter(content)
}

// Re-export simpleHash for use in page.tsx
export { simpleHash }
