# 个人杂志风格博客系统 - 项目规划

## 一、技术选型详细理由

### 1. 前端框架：Next.js 16 (App Router)

**选型理由**：
- **SSR/SSG 能力**：Next.js 支持服务端渲染和静态生成，对博客类站点可生成静态 HTML，大幅提升首屏加载速度和 SEO 效果
- **API Routes**：内置 API 路由能力，可作为 BFF 层处理前端请求，无需单独部署后端服务
- **React 19 生态**：享受最新的 React 特性，如 Server Components 减少客户端 JS bundle
- **开发体验**：内置 HMR、热更新、TypeScript 支持，开箱即用

**备选对比**：
- Nuxt：Vue 生态，对 Markdown 处理有 better-sqlite3 原生支持，但国内 React 生态更成熟
- Astro：静态站点生成更强，但动态交互（如后台管理）需要额外配置

### 2. 样式方案：Tailwind CSS 4 + @tailwindcss/typography

**选型理由**：
- **原子化 CSS**：快速实现自定义设计，无需编写大量自定义 CSS
- **Typography 插件**：专为 Markdown 内容设计的 prose 类，可快速实现文章排版
- **深度定制**：通过 Tailwind 的 `@apply` 和 CSS 变量，轻松覆写默认样式实现杂志风
- **响应式**：天然支持响应式设计，移动端适配简单

**杂志风格实现方式**：
- 使用 `prose` 类作为基础
- 覆写 `prose-headings`、`prose-body`、`prose-blockquote` 等
- 自定义首字下沉、着重线装饰、编号列表美化
- 使用 CSS 变量定义设计 Token

### 3. Markdown 处理：unified/remark/rehype 生态

**选型理由**：
- **安全渲染**：rehype-sanitize 可防止 XSS 攻击
- **插件生态**：remark-gfm（GitHub 风格 Markdown）、remark-math（数学公式）、rehype-highlight（代码高亮）、rehype-slug（标题锚点）
- **可扩展**：可自定义 AST 转换，实现自定义组件（如图片懒加载、视频嵌入）
- **与 Next.js 集成**：可在服务端处理后传递 HTML 给客户端

**处理流程**：
```
Markdown String
    ↓
remark-parse (解析为 AST)
    ↓
remark plugins (gfm, math, frontmatter)
    ↓
remark-rehype (转换为 rehype AST)
    ↓
rehype plugins (sanitize, highlight, slug, images)
    ↓
rehype-stringify (输出 HTML)
```

### 4. 数据库：PostgreSQL + Prisma ORM

**选型理由**：
- **Supabase**：提供 PostgreSQL 数据库 + 存储 + 认证一站式服务，简化部署
- **Prisma**：类型安全的 ORM，schema 即文档，迁移方便
- **关系型**：笔记与标签多对多关系，使用 PostgreSQL 更自然
- **全文搜索**：PostgreSQL 原生支持全文搜索索引，无需额外 Elasticsearch

**替代方案对比**：
- SQLite：Vercel 等 Serverless 环境不支持写入，本地开发可考虑
- MongoDB：文档型数据库，存储 Markdown 方便，但关系查询（标签聚合）不如 PostgreSQL
- Planetscale：MySQL 分支，Serverless 友好，但免费额度有限

### 5. 文件存储：Supabase Storage

**选型理由**：
- **与数据库同源**：同一平台管理，减少跨服务复杂性
- **公开桶**：设置为公开访问，前端直接使用 CDN URL
- **签名 URL**：后台私有文件可生成限时签名 URL
- **图片处理**：支持图片转换、压缩（未来扩展）

**替代方案**：
- Vercel Blob：与 Vercel 部署集成好，但需额外配置
- AWS S3：功能最全，但配置复杂，权限管理麻烦
- 本地存储：开发环境使用，生产环境需额外配置

### 6. 身份验证：NextAuth.js v5

**选型理由**：
- **灵活适配**：支持多种 Provider（邮箱、Google、GitHub 等）
- **SSR 兼容**：与 Next.js App Router 深度集成
- **安全**：内置 CSRF 保护、会话管理
- **可控**：代码全在项目中，无外部依赖

**简化方案**：
- **Clerk**：配置更简单，但增加外部依赖
- **Supabase Auth**：与存储同源，但功能相对基础

### 7. 部署方案：Vercel + Supabase

**选型理由**：
- **一键部署**：GitHub 推送自动部署
- **边缘网络**：Vercel 全球 CDN，首屏加载快
- **环境变量**：Vercel 支持加密环境变量
- **Serverless Functions**：API Routes 按需扩展
- **免费额度**：个人项目基本免费

## 二、项目目录结构设计

```
/workspace/projects/
├── .env.local                    # 本地环境变量
├── .env.example                  # 环境变量示例
├── .gitignore
├── .coze                          # Coze CLI 配置
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tailwind.config.ts            # Tailwind 配置
├── next.config.ts                # Next.js 配置
├── prisma/
│   ├── schema.prisma             # 数据库 Schema
│   └── migrations/              # 数据库迁移文件
├── public/
│   ├── fonts/                   # 本地字体（如有）
│   └── images/                  # 静态图片
├── src/
│   ├── app/
│   │   ├── layout.tsx           # 根布局
│   │   ├── page.tsx             # 首页（博客列表）
│   │   ├── globals.css          # 全局样式
│   │   ├── about/
│   │   │   └── page.tsx         # 关于页
│   │   ├── tags/
│   │   │   ├── page.tsx         # 标签汇总页
│   │   │   └── [slug]/
│   │   │       └── page.tsx     # 按标签筛选页
│   │   ├── archive/
│   │   │   └── page.tsx         # 存档页
│   │   ├── post/
│   │   │   └── [slug]/
│   │   │       └── page.tsx     # 文章详情页
│   │   ├── api/
│   │   │   ├── posts/
│   │   │   │   ├── route.ts     # GET: 获取笔记列表
│   │   │   │   ├── POST: 创建笔记
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts # GET/PUT/DELETE 单篇笔记
│   │   │   │       └── route.ts
│   │   │   ├── upload/
│   │   │   │   └── route.ts     # 上传 Markdown 文件
│   │   │   ├── search/
│   │   │   │   └── route.ts     # 全文搜索
│   │   │   └── auth/
│   │   │       └── [...nextauth]/
│   │   │           └── route.ts # NextAuth 路由
│   │   └── admin/
│   │       ├── layout.tsx       # 后台布局
│   │       ├── page.tsx         # 后台首页
│   │       ├── posts/
│   │       │   ├── page.tsx     # 笔记管理列表
│   │       │   └── [id]/
│   │       │       └── edit/
│   │       │           └── page.tsx # 编辑笔记
│   │       └── upload/
│   │           └── page.tsx     # 上传页面
│   ├── components/
│   │   ├── ui/                  # shadcn/ui 组件
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── badge.tsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── header.tsx       # 顶部导航
│   │   │   ├── footer.tsx       # 底部信息
│   │   │   └── sidebar.tsx     # 侧边栏
│   │   ├── post/
│   │   │   ├── post-card.tsx    # 笔记卡片
│   │   │   ├── post-list.tsx    # 笔记列表
│   │   │   ├── post-grid.tsx    # 瀑布流/网格
│   │   │   ├── markdown-renderer.tsx # Markdown 渲染器
│   │   │   ├── table-of-contents.tsx # 目录导航
│   │   │   └── prose-content.tsx # 文章内容容器
│   │   ├── admin/
│   │   │   ├── post-editor.tsx # 笔记编辑器
│   │   │   ├── file-uploader.tsx # 文件上传
│   │   │   └── post-table.tsx  # 笔记表格
│   │   └── search/
│   │       ├── search-modal.tsx # 搜索弹窗
│   │       └── search-input.tsx # 搜索输入框
│   ├── lib/
│   │   ├── db.ts               # Prisma 客户端
│   │   ├── auth.ts             # NextAuth 配置
│   │   ├── markdown.ts        # Markdown 处理工具
│   │   ├── utils.ts           # 通用工具函数
│   │   └── constants.ts       # 常量定义
│   ├── types/
│   │   └── index.ts           # TypeScript 类型定义
│   └── styles/
│       └── typography.css     # Typography 自定义样式
└── AGENTS.md                   # Agent 开发规范
```

## 三、数据库模型设计

### 3.1 Entity-Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    User     │       │    Post     │       │     Tag     │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id          │       │ id          │       │ id          │
│ name        │       │ slug        │◄──┐   │ name        │
│ email       │       │ title       │   │   │ slug        │
│ image       │       │ excerpt     │   │   │ color       │
│ role        │       │ content     │   │   └─────────────┘
│ createdAt   │       │ coverImage  │   │          │
└─────────────┘       │ published   │   │          │
                      │ featured    │   │          │
                      │ viewCount    │   │          │
                      │ authorId     │───┘          │
                      │ createdAt    │              │
                      │ updatedAt    │              │
                      └─────────────┘              │
                             │                     │
                      ┌──────┴──────┐              │
                      │             │              │
                ┌─────▼─────┐ ┌──────▼──────┐       │
                │ PostTag   │ │ PostVersion │       │
                ├───────────┤ │             │       │
                │ postId    │ │ postId      │       │
                │ tagId     │ │ content     │       │
                └───────────┘ │ createdAt   │       │
                             └─────────────┘       │
                                                    │
                         ┌─────────────────────────┘
                         │  (多对多关系)
                         ▼
                ┌─────────────────┐
                │  PostsOnTags    │
                │  (关联表)        │
                └─────────────────┘
```

### 3.2 Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  role          Role      @default(AUTHOR)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  posts         Post[]

  accounts      Account[]
  sessions      Session[]
}

model Account {
  id                 String  @id @default(cuid())
  userId             String
  type               String
  provider           String
  providerAccountId  String
  refresh_token      String? @db.Text
  access_token       String? @db.Text
  expires_at         Int?
  token_type         String?
  scope              String?
  id_token           String? @db.Text
  session_state      String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

model Post {
  id            String    @id @default(cuid())
  slug          String    @unique
  title         String
  excerpt       String?   @db.Text
  content       String    @db.Text
  coverImage    String?
  coverImageAlt String?

  published     Boolean   @default(false)
  featured      Boolean   @default(false)
  viewCount     Int       @default(0)

  authorId      String
  author        User      @relation(fields: [authorId], references: [id])

  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  tags          TagsOnPosts[]
  versions      PostVersion[]

  @@index([slug])
  @@index([published])
  @@index([createdAt])
}

model Tag {
  id        String   @id @default(cuid())
  name      String   @unique
  slug      String   @unique
  color     String   @default("#6366f1")
  createdAt DateTime @default(now())

  posts     TagsOnPosts[]

  @@index([slug])
}

model TagsOnPosts {
  postId    String
  tagId     String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag       Tag      @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([postId, tagId])
}

model PostVersion {
  id        String   @id @default(cuid())
  postId    String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  content   String   @db.Text
  createdAt DateTime @default(now())

  @@index([postId])
}

enum Role {
  ADMIN
  AUTHOR
  EDITOR
}
```

## 四、核心流程实现逻辑

### 4.1 Markdown 上传与解析全链路

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Markdown 上传与解析流程                          │
└─────────────────────────────────────────────────────────────────────────┘

[1] 用户上传                    [2] 服务端接收                    [3] 解析 Front Matter
┌──────────────┐              ┌──────────────┐                 ┌──────────────┐
│  .md 文件    │              │  API Route   │                 │  gray-matter │
│  ──────────  │    POST      │  /api/upload │    parse()      │  提取 YAML   │
│  ---          │ ─────────►  │              │ ─────────────► │              │
│  title: xxx   │              │  验证权限    │                 │  title       │
│  date: xxx   │              │  文件校验    │                 │  date        │
│  tags: []    │              │  大小限制    │                 │  tags        │
│  ---          │              │              │                 │  excerpt     │
│  正文内容...  │              └──────────────┘                 │  coverImage  │
└──────────────┘                                                  └──────────────┘
                                                                        │
                                      [4] Markdown 转 HTML               │
                                      ┌──────────────┐                   │
                                      │   unified    │                   │
                                      │   流水线     │ ◄─────────────────┘
                                      │              │
                                      │ remark-parse │
                                      │ remark-gfm   │
                                      │ remark-math  │
                                      │ rehype-sanitize
                                      │ rehype-highlight
                                      │ rehype-slug  │
                                      └──────────────┘
                                              │
                                              ▼
                                      ┌──────────────┐
                                      │   HTML +     │
                                      │   AST 元数据 │
                                      └──────────────┘
                                              │
                                              ▼
                                      ┌──────────────┐
                                      │   Prisma     │
                                      │   存储       │ ◄────────── 创建关联
                                      └──────────────┘     │
                                              │            │
                                              ▼            ▼
                                      ┌──────────────┐ ┌────────────┐
                                      │    Post      │ │    Tag     │
                                      │    表        │ │    表      │
                                      └──────────────┘ └────────────┘
```

### 4.2 Markdown 渲染器配置

```typescript
// src/lib/markdown.ts

import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkRehype from 'remark-rehype'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import rehypeHighlight from 'rehype-highlight'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'
import rehypeRaw from 'rehype-raw'

// 自定义 sanitize schema，保留更多元素但防止 XSS
const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    'span', 'del', 'kbd', 'mark', 'sub', 'sup',
    'details', 'summary', 'figure', 'figcaption'
  ],
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'className', 'style'],
    code: ['className'],
    span: ['className', 'style'],
    del: ['className'],
    kbd: ['className'],
  },
}

export async function markdownToHtml(markdown: string): Promise<string> {
  const result = await unified()
    .use(remarkParse)           // 解析 Markdown 为 AST
    .use(remarkGfm)             // GitHub 风格 Markdown（表格、任务列表等）
    .use(remarkMath)            // 数学公式（$inline$ 和 $$block$$）
    .use(remarkRehype, { allowDangerousHtml: true }) // 转换为 HTML AST
    .use(rehypeSanitize, sanitizeSchema) // 清理危险 HTML
    .use(rehypeHighlight, { detect: true }) // 代码高亮
    .use(rehypeSlug)            // 标题添加 id（锚点）
    .use(rehypeRaw)             // 保留原始 HTML
    .use(rehypeStringify)       // 输出 HTML 字符串
    .process(markdown)

  return result.toString()
}

// 提取目录结构
export function extractHeadings(markdown: string): Heading[] {
  const headingRegex = /^(#{1,6})\s+(.+)$/gm
  const headings: Heading[] = []
  let match

  while ((match = headingRegex.exec(markdown)) !== null) {
    headings.push({
      level: match[1].length,
      text: match[2].trim(),
      id: slugify(match[2])
    })
  }

  return headings
}

// slugify 函数
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}

interface Heading {
  level: number
  text: string
  id: string
}
```

### 4.3 前端 Markdown 渲染组件

```tsx
// src/components/post/markdown-renderer.tsx

'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils'

interface MarkdownRendererProps {
  content: string
  className?: string
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  // 内容已经在服务端转换为 HTML
  // 这里使用 dangerouslySetInnerResources 渲染
  return (
    <article
      className={cn(
        'prose prose-lg prose-slate max-w-none',
        'prose-headings:font-serif prose-headings:text-gray-900',
        'prose-p:leading-relaxed prose-p:text-gray-700',
        'prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline',
        'prose-blockquote:border-l-indigo-400 prose-blockquote:bg-gray-50',
        'prose-blockquote:py-1 prose-blockquote:not-italic',
        'prose-code:text-indigo-600 prose-code:bg-gray-100 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none',
        'prose-pre:bg-gray-900 prose-pre:text-gray-100',
        'prose-img:rounded-lg prose-img:shadow-md',
        className
      )}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  )
}
```

### 4.4 杂志风格 Typography 样式

```css
/* src/styles/typography.css */

/* 设计 Token */
:root {
  /* 配色 */
  --color-bg: #FDFBF7;           /* 温暖米白底色 */
  --color-bg-secondary: #F5F3EF; /* 次级背景 */
  --color-text: #2D2A26;         /* 深灰文字 */
  --color-text-secondary: #6B6560;
  --color-accent: #C4A77D;       /* 莫兰迪金色点缀 */
  --color-accent-dark: #8B7355;
  --color-border: #E5E2DC;

  /* 字体 */
  --font-heading: 'Noto Serif SC', 'Source Serif Pro', Georgia, serif;
  --font-body: 'Noto Sans SC', 'Source Sans Pro', -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;

  /* 间距 */
  --spacing-article: 680px;       /* 最佳阅读宽度 */
  --spacing-line: 1.8;            /* 行高 */
  --spacing-paragraph: 1.5em;      /* 段落间距 */
}

/* 文章容器 */
.prose-magazine {
  font-family: var(--font-body);
  color: var(--color-text);
  font-size: 18px;
  line-height: var(--spacing-line);
  max-width: var(--spacing-article);
  margin: 0 auto;
  padding: 0 24px;
}

/* 标题样式 - 杂志风衬线体 */
.prose-magazine h1,
.prose-magazine h2,
.prose-magazine h3,
.prose-magazine h4 {
  font-family: var(--font-heading);
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.02em;
  margin-top: 2em;
  margin-bottom: 0.75em;
}

.prose-magazine h1 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-top: 0;
  line-height: 1.2;
}

.prose-magazine h2 {
  font-size: 1.875rem;
  padding-bottom: 0.5em;
  border-bottom: 1px solid var(--color-border);
}

.prose-magazine h3 {
  font-size: 1.5rem;
}

/* 首字下沉 */
.prose-magazine > p:first-of-type::first-letter {
  float: left;
  font-family: var(--font-heading);
  font-size: 4.5rem;
  font-weight: 700;
  line-height: 0.8;
  padding-right: 0.75rem;
  padding-top: 0.25rem;
  color: var(--color-accent-dark);
}

/* 段落 */
.prose-magazine p {
  margin-bottom: var(--spacing-paragraph);
  text-align: justify;
  hyphens: auto;
}

/* 引用块 - 杂志风 */
.prose-magazine blockquote {
  position: relative;
  margin: 2em 0;
  padding: 1.5em 2em;
  background: var(--color-bg-secondary);
  border-left: 4px solid var(--color-accent);
  font-family: var(--font-heading);
  font-size: 1.25em;
  font-style: italic;
  color: var(--color-text);
}

.prose-magazine blockquote::before {
  content: '"';
  position: absolute;
  top: -0.5em;
  left: 0.5em;
  font-size: 4em;
  color: var(--color-accent);
  opacity: 0.3;
  font-family: var(--font-heading);
}

.prose-magazine blockquote p {
  margin-bottom: 0;
  text-align: left;
}

/* 代码块 */
.prose-magazine pre {
  margin: 2em 0;
  padding: 1.5em;
  background: #1e1e1e;
  border-radius: 8px;
  overflow-x: auto;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.prose-magazine code {
  font-family: var(--font-mono);
  font-size: 0.9em;
}

/* 图片 */
.prose-magazine figure {
  margin: 3em 0;
}

.prose-magazine figcaption {
  text-align: center;
  font-size: 0.875em;
  color: var(--color-text-secondary);
  margin-top: 0.75em;
}

/* 分割线 - 装饰性 */
.prose-magazine hr {
  position: relative;
  margin: 3em auto;
  width: 100px;
  border: none;
  height: 1px;
  background: var(--color-border);
}

.prose-magazine hr::after {
  content: '◆';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  padding: 0 1em;
  color: var(--color-accent);
  font-size: 0.75em;
}

/* 列表 - 编号样式美化 */
.prose-magazine ol {
  counter-reset: list-counter;
  list-style: none;
  padding-left: 0;
}

.prose-magazine ol li {
  counter-increment: list-counter;
  position: relative;
  padding-left: 2.5em;
  margin-bottom: 0.75em;
}

.prose-magazine ol li::before {
  content: counter(list-counter);
  position: absolute;
  left: 0;
  width: 1.75em;
  height: 1.75em;
  background: var(--color-accent);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 0.875em;
}

/* 着重线装饰 */
.prose-magazine strong {
  font-weight: 700;
  background: linear-gradient(
    to bottom,
    transparent 60%,
    var(--color-accent) 60%,
    var(--color-accent) 90%,
    transparent 90%
  );
}
```

## 五、关键代码片段示例

### 5.1 Front Matter 解析与上传 API

```typescript
// src/app/api/upload/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { matter } from 'vfile-matter'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkFrontmatter from 'remark-frontmatter'
import remarkExtractFrontmatter from 'remark-extract-frontmatter'
import { yaml } from 'mrml'
import matterParse from 'gray-matter'
import { markdownToHtml } from '@/lib/markdown'
import { randomUUID } from 'crypto'

// 允许的文件类型
const ALLOWED_TYPES = ['text/markdown', 'text/x-markdown', 'application/octet-stream']
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export async function POST(request: NextRequest) {
  try {
    // 1. 验证登录
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    // 2. 解析 FormData
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: '未找到上传文件' }, { status: 400 })
    }

    // 3. 文件校验
    if (!ALLOWED_TYPES.includes(file.type) && !file.name.endsWith('.md')) {
      return NextResponse.json({ error: '仅支持 .md 文件' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: '文件大小不能超过 5MB' }, { status: 400 })
    }

    // 4. 读取文件内容
    const content = await file.text()

    // 5. 解析 Front Matter
    const { data: frontmatter, content: markdownContent } = matterParse(content)

    // 6. 生成 slug
    const slug = frontmatter.slug ||
      frontmatter.title?.toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-') ||
      randomUUID()

    // 7. 提取摘要
    const excerpt = frontmatter.excerpt ||
      markdownContent.slice(0, 200).replace(/[#*`>\[\]]/g, '').trim() + '...'

    // 8. 处理标签
    const tagNames = frontmatter.tags || []
    const tagOperations = tagNames.map((name: string) => ({
      where: { slug: slugify(name) },
      create: {
        name,
        slug: slugify(name),
        color: randomColor()
      }
    }))

    // 9. 转换为 HTML
    const htmlContent = await markdownToHtml(markdownContent)

    // 10. 存储到数据库
    const post = await prisma.post.create({
      data: {
        slug,
        title: frontmatter.title || '无标题',
        excerpt,
        content: markdownContent, // 存储原始 Markdown
        coverImage: frontmatter.coverImage,
        coverImageAlt: frontmatter.coverImageAlt,
        published: frontmatter.published ?? false,
        featured: frontmatter.featured ?? false,
        authorId: session.user.id,
        tags: {
          create: await Promise.all(
            tagOperations.map(async (op) => {
              const tag = await prisma.tag.upsert({
                where: op.where,
                create: op.create,
                update: {}
              })
              return { tagId: tag.id }
            })
          )
        }
      },
      include: {
        tags: { include: { tag: true } },
        author: { select: { name: true, email: true } }
      }
    })

    // 11. 保存版本历史
    await prisma.postVersion.create({
      data: {
        postId: post.id,
        content: markdownContent
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        id: post.id,
        slug: post.slug,
        title: post.title
      }
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: '上传失败: ' + (error instanceof Error ? error.message : '未知错误') },
      { status: 500 }
    )
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}

function randomColor(): string {
  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#14b8a6', '#3b82f6']
  return colors[Math.floor(Math.random() * colors.length)]
}
```

### 5.2 文章详情页 - SSR 渲染

```tsx
// src/app/post/[slug]/page.tsx

import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { markdownToHtml } from '@/lib/markdown'
import { MarkdownRenderer } from '@/components/post/markdown-renderer'
import { TableOfContents } from '@/components/post/table-of-contents'
import { PostHeader } from '@/components/post/post-header'
import { PostNavigation } from '@/components/post/post-navigation'
import { TagBadge } from '@/components/ui/tag-badge'
import { ShareButtons } from '@/components/post/share-buttons'

interface PostPageProps {
  params: Promise<{ slug: string }>
}

// 生成 Metadata
export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await prisma.post.findUnique({
    where: { slug, published: true },
    select: { title: true, excerpt: true, coverImage: true, tags: true }
  })

  if (!post) return { title: '文章未找到' }

  return {
    title: `${post.title} | 个人博客`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : [],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : []
    }
  }
}

// 静态生成路径
export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: { slug: true }
  })
  return posts.map((post) => ({ slug: post.slug }))
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params

  // 获取文章
  const post = await prisma.post.findUnique({
    where: { slug, published: true },
    include: {
      author: { select: { name: true, image: true } },
      tags: { include: { tag: true } },
    }
  })

  if (!post) notFound()

  // 增加浏览量
  await prisma.post.update({
    where: { id: post.id },
    data: { viewCount: { increment: 1 } }
  })

  // 转换 Markdown 为 HTML
  const contentHtml = await markdownToHtml(post.content)

  // 获取上一篇/下一篇
  const [prevPost, nextPost] = await Promise.all([
    prisma.post.findFirst({
      where: { published: true, createdAt: { lt: post.createdAt } },
      orderBy: { createdAt: 'desc' },
      select: { slug: true, title: true }
    }),
    prisma.post.findFirst({
      where: { published: true, createdAt: { gt: post.createdAt } },
      orderBy: { createdAt: 'asc' },
      select: { slug: true, title: true }
    })
  ])

  return (
    <article className="min-h-screen bg-[#FDFBF7]">
      {/* 文章头部 */}
      <PostHeader
        title={post.title}
        date={post.createdAt}
        author={post.author}
        tags={post.tags.map(t => t.tag)}
        viewCount={post.viewCount}
        coverImage={post.coverImage}
      />

      {/* 文章主体 */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-12">
          {/* 文章内容 */}
          <div className="min-w-0">
            <MarkdownRenderer content={contentHtml} className="prose-magazine" />
          </div>

          {/* 侧边栏 */}
          <aside className="hidden lg:block">
            <div className="sticky top-8 space-y-8">
              <TableOfContents content={post.content} />
              <ShareButtons title={post.title} />
            </div>
          </aside>
        </div>
      </div>

      {/* 导航 */}
      <PostNavigation prev={prevPost} next={nextPost} />
    </article>
  )
}
```

### 5.3 标签汇总页

```tsx
// src/app/tags/page.tsx

import { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/db'
import { Badge } from '@/components/ui/badge'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: '标签汇总 | 个人博客',
  description: '浏览所有文章标签，快速找到感兴趣的内容'
}

export default async function TagsPage() {
  // 获取所有标签及文章数量
  const tags = await prisma.tag.findMany({
    include: {
      _count: {
        select: { posts: true }
      }
    },
    orderBy: {
      posts: {
        _count: 'desc'
      }
    }
  })

  // 按首字母分组
  const groupedTags = tags.reduce((acc, tag) => {
    const letter = tag.name[0].toUpperCase()
    if (!acc[letter]) acc[letter] = []
    acc[letter].push(tag)
    return acc
  }, {} as Record<string, typeof tags>)

  const sortedLetters = Object.keys(groupedTags).sort()

  return (
    <div className="min-h-screen bg-[#FDFBF7]">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <header className="text-center mb-16">
          <h1 className="font-serif text-4xl font-bold text-gray-900 mb-4">
            标签索引
          </h1>
          <p className="text-gray-600">
            共 {tags.length} 个标签，{tags.reduce((sum, t) => sum + t._count.posts, 0)} 篇文章
          </p>
        </header>

        <div className={styles.tagCloud}>
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/tags/${tag.slug}`}
              className={styles.tagItem}
            >
              <Badge
                variant="secondary"
                style={{ backgroundColor: tag.color + '20', color: tag.color }}
              >
                {tag.name}
                <span className="ml-1 opacity-60">({tag._count.posts})</span>
              </Badge>
            </Link>
          ))}
        </div>

        <hr className="my-16 border-gray-200" />

        <div className={styles.alphaIndex}>
          {sortedLetters.map((letter) => (
            <div key={letter} className={styles.alphaGroup}>
              <h2 className={styles.alphaTitle}>{letter}</h2>
              <ul className={styles.alphaList}>
                {groupedTags[letter].map((tag) => (
                  <li key={tag.id}>
                    <Link href={`/tags/${tag.slug}`} className={styles.alphaLink}>
                      <span style={{ color: tag.color }}>{tag.name}</span>
                      <span className="text-gray-400 text-sm ml-2">
                        ({tag._count.posts})
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
```

## 六、分步实施清单

### Phase 1: 项目初始化（第 1-2 天）

**Step 1.1: 创建 Next.js 项目**
```bash
cd /workspace/projects
coze init . --template nextjs
# 选择 TypeScript, ESLint, Tailwind CSS, App Router
```

**Step 1.2: 安装核心依赖**
```bash
pnpm add prisma @prisma/client next-auth gray-matter unified remark remark-parse remark-gfm remark-math remark-rehype rehype-sanitize rehype-highlight rehype-slug rehype-stringify rehype-raw slugify clsx tailwind-merge lucide-react @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-tabs @radix-ui/react-toast
```

**Step 1.3: 配置 Tailwind**
```javascript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#FDFBF7',
        foreground: '#2D2A26',
        accent: '#C4A77D',
        'accent-dark': '#8B7355',
        muted: '#F5F3EF',
      },
      fontFamily: {
        serif: ['Noto Serif SC', 'Georgia', 'serif'],
        sans: ['Noto Sans SC', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      typography: (theme: (path: string) => string) => ({
        magazine: {
          css: {
            '--tw-prose-body': theme('colors.gray.700'),
            '--tw-prose-headings': theme('colors.gray.900'),
            '--tw-prose-links': theme('colors.indigo.600'),
            '--tw-prose-bold': theme('colors.gray.900'),
            '--tw-prose-code': theme('colors.indigo.600'),
            '--tw-prose-pre-bg': theme('colors.gray.900'),
            maxWidth: '680px',
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
} satisfies Config
```

**Step 1.4: 配置 Prisma**
```bash
npx prisma init
# 设置 DATABASE_URL 环境变量
```

**Step 1.5: 创建数据库 Schema**
- 按照第三部分的 Prisma Schema 创建
- 运行 `npx prisma db push` 同步数据库

### Phase 2: 后台功能开发（第 3-5 天）

**Step 2.1: 配置 NextAuth**
```typescript
// src/lib/auth.ts
import { NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import EmailProvider from 'next-auth/providers/email'
import GitHubProvider from 'next-auth/providers/github'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers: [
    // 邮箱验证（开发环境可用）
    EmailProvider({
      server: process.env.EMAIL_SERVER,
      from: process.env.EMAIL_FROM
    }),
    // GitHub OAuth
    GitHubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!
    })
  ],
  pages: {
    signIn: '/admin/login',
    error: '/admin/login'
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id
        session.user.role = (user as any).role
      }
      return session
    }
  }
}
```

**Step 2.2: 创建上传 API**
- 实现 `POST /api/upload` 路由
- 解析 Markdown + Front Matter
- 创建/关联标签
- 存储到数据库

**Step 2.3: 创建文章管理 API**
- `GET /api/posts` - 获取列表（支持分页、搜索、标签筛选）
- `GET /api/posts/[id]` - 获取单篇
- `PUT /api/posts/[id]` - 更新
- `DELETE /api/posts/[id]` - 删除

**Step 2.4: 开发后台上传页面**
- 文件上传组件
- 拖拽上传
- 上传进度
- 预览解析结果

**Step 2.5: 开发后台文章管理页面**
- 文章列表（表格视图）
- 搜索、筛选
- 快速编辑元数据
- 删除确认

### Phase 3: 前端展示开发（第 6-10 天）

**Step 3.1: 设计系统组件**
- Header（导航栏）
- Footer
- Card（笔记卡片）
- Badge（标签徽章）
- Button
- Input

**Step 3.2: 开发首页**
- 杂志风布局（交替卡片）
- 特色文章置顶
- 标签导航
- 响应式网格

**Step 3.3: 开发文章详情页**
- Markdown 渲染器
- 杂志风 Typography
- 目录导航
- 上一篇/下一篇
- 分享按钮

**Step 3.4: 开发标签页**
- 标签汇总页
- 按标签筛选页
- 标签云

**Step 3.5: 开发存档页**
- 按年月归档
- 时间线展示

**Step 3.6: 开发关于页**
- 个人介绍
- 联系方式

### Phase 4: 附加功能（第 11-13 天）

**Step 4.1: 搜索功能**
- 前端搜索组件
- 全文搜索 API
- 搜索结果高亮

**Step 4.2: SEO 优化**
- Meta 标签
- Open Graph
- Sitemap
- RSS Feed

**Step 4.3: 性能优化**
- 图片优化
- 字体优化
- 静态生成

### Phase 5: 部署与上线（第 14-15 天）

**Step 5.1: 准备部署**
- 配置环境变量
- 构建测试
- 预览验证

**Step 5.2: 部署到 Vercel**
- 连接 GitHub
- 配置环境变量
- 自动部署

## 七、部署方案推荐

### 推荐的部署架构

```
┌─────────────────────────────────────────────────────────────────┐
│                         部署架构                                │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐
│     Vercel       │         │    Supabase      │
│                  │         │                  │
│  ┌────────────┐  │         │  ┌────────────┐ │
│  │ Next.js    │  │  ─────► │  │ PostgreSQL │ │
│  │ App        │  │         │  └────────────┘ │
│  │ (SSR/SSG)  │  │         │                  │
│  └────────────┘  │         │  ┌────────────┐ │
│                  │         │  │   Storage   │ │
│  ┌────────────┐  │         │  │  (Files)    │ │
│  │ API Routes │  │         │  └────────────┘ │
│  │ (BFF)      │  │         │                  │
│  └────────────┘  │         │  ┌────────────┐ │
│                  │         │  │   Auth      │ │
│  ┌────────────┐  │         │  │ (Optional)  │ │
│  │ Edge CDN   │  │         │  └────────────┘ │
│  └────────────┘  │         │                  │
└──────────────────┘         └──────────────────┘
        │                            │
        │                            │
        ▼                            ▼
   [Global CDN]              [Managed Database]
   边缘加速                   自动备份、高可用

成本估算（个人项目）：
- Vercel Hobby: $0
- Supabase Free: $0
- 总计: $0/月
```

### 快速部署步骤

**1. 创建 Supabase 项目**
```bash
# 访问 https://supabase.com
# 创建新项目
# 获取 Database URL 和 anon key
```

**2. 配置环境变量**
```bash
# .env.local
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"
DIRECT_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"

NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="https://your-domain.vercel.app"

GITHUB_ID="your-github-oauth-app-id"
GITHUB_SECRET="your-github-oauth-app-secret"
```

**3. 推送到 GitHub 并连接 Vercel**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/username/blog.git
git push -u origin main

# 在 Vercel 中导入项目
# 设置环境变量
# 部署
```

**4. 配置自定义域名（可选）**
```bash
# 在 Vercel 中添加自定义域名
# 在 DNS 服务商处配置 CNAME
```

### 关键环境变量清单

| 变量名 | 说明 | 示例值 |
|--------|------|--------|
| `DATABASE_URL` | PostgreSQL 连接地址 | Supabase 提供的连接字符串 |
| `NEXTAUTH_SECRET` | NextAuth 加密密钥 | `openssl rand -base64 32` 生成 |
| `NEXTAUTH_URL` | 站点 URL | `https://yourblog.com` |
| `GITHUB_ID` | GitHub OAuth App ID | GitHub Developer Settings 获取 |
| `GITHUB_SECRET` | GitHub OAuth App Secret | GitHub Developer Settings 获取 |
| `EMAIL_SERVER` | 邮箱服务 SMTP | `smtp://user:pass@smtp.example.com` |
| `EMAIL_FROM` | 发件邮箱 | `noreply@yourblog.com` |

---

## 八、项目里程碑

| 里程碑 | 预计时间 | 交付物 |
|--------|----------|--------|
| M1: 项目初始化 | 第 1 天 | 可运行的空白 Next.js 项目 |
| M2: 数据库配置 | 第 2 天 | Prisma Schema + 数据库连接 |
| M3: 认证系统 | 第 3 天 | 后台登录/权限控制 |
| M4: 后台管理 | 第 4-5 天 | 上传、编辑、删除笔记 |
| M5: 首页开发 | 第 6-7 天 | 杂志风博客列表 |
| M6: 文章详情页 | 第 8-9 天 | Markdown 渲染 + 排版 |
| M7: 辅助页面 | 第 10 天 | 标签、存档、关于页 |
| M8: 搜索 & SEO | 第 11 天 | 搜索功能 + SEO 优化 |
| M9: 部署上线 | 第 12 天 | Vercel 部署完成 |
| M10: 细节打磨 | 第 13-14 天 | 响应式、动画、细节优化 |

---

*文档版本: 1.0*
*最后更新: 2025-01*
