# Magazine Blog - 个人博客系统

一个杂志风格的个人博客系统，基于 Next.js 16 + React 19 + TypeScript 5 + Tailwind CSS 4 构建，支持 Markdown 文章的精美排版渲染、图片上传和后台管理。

## 技术栈

- **框架**: Next.js 16 (App Router)
- **核心**: React 19
- **语言**: TypeScript 5
- **UI**: Tailwind CSS 4 + shadcn/ui
- **Markdown**: unified / remark / rehype 生态（支持 GFM、代码高亮、数学公式）
- **数据库**: Supabase PostgreSQL
- **对象存储**: S3 兼容存储（用于 Markdown 文件和图片）
- **认证**: NextAuth 5 (Credentials Provider)

## 快速开始

```bash
# 安装依赖
pnpm install

# 开发环境（需要先配置环境变量）
pnpm dev

# 生产构建
pnpm build
pnpm start
```

## 环境变量

复制 `.env.example` 为 `.env.local` 并填写配置：

```env
# 站点配置
NEXT_PUBLIC_SITE_URL=http://localhost:5000

# 数据库 (Supabase)
COZE_SUPABASE_URL=https://your-project.supabase.co
COZE_SUPABASE_ANON_KEY=your-anon-key
COZE_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# 对象存储 (S3 兼容)
COZE_BUCKET_ENDPOINT_URL=https://your-endpoint.com
COZE_BUCKET_NAME=your-bucket-name

# 认证 (NextAuth)
NEXTAUTH_SECRET=your-random-secret-key
NEXTAUTH_URL=http://localhost:5000

# 管理员账号
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your-secure-password
```

## 功能特性

### 前台展示

- **首页** (`/`) - 杂志风格文章列表，展示最新文章、热门文章和标签云
- **文章详情** (`/post/[slug]`) - 精美排版渲染，支持目录导航、阅读进度、点赞、浏览统计
- **标签页** (`/tags`) - 所有标签汇总
- **标签筛选** (`/tags/[slug]`) - 按标签筛选文章
- **归档页** (`/archive`) - 按年份归档所有文章
- **关于页** (`/about`) - 个人介绍与里程碑时间线
- **搜索** - 实时搜索文章标题、摘要和内容

### 后台管理

- `/admin/login` - 管理员登录（使用环境变量配置的邮箱和密码）
- `/admin` - 管理后台概览（文章统计）
- `/admin/posts` - 文章管理（查看、删除）
- `/admin/upload` - 上传 Markdown 文件（支持附带图片上传）

### 图片支持

- 支持在 Markdown 中嵌入图片（通过对象存储）
- 支持 Obsidian 风格的图片引用 `![[filename.png]]` 自动转换
- 上传 Markdown 时可同时上传多张图片
- API 路由 `/api/images/upload` 支持独立上传图片

## 设计系统

### 配色（莫兰迪金杂志风）

| 用途 | 色值 |
|------|------|
| 背景 | `#FDFBF7` (paper) |
| 主文字 | `#2D2A26` (ink) |
| 强调色 | `#C4A77D` (accent) |
| 强调色深 | `#A68B5B` (accent-dark) |
| 次要文字 | `#9A9590` (muted) |
| 边框 | `#E5E2DC` (border) |
| 表面色 | `#F5F2EC` (surface) |

### 字体

- 标题: Noto Serif SC + Cormorant Garamond
- 正文: Noto Sans SC
- 代码: Fira Code / JetBrains Mono

## 目录结构

```
src/
├── app/                    # 页面路由 (Next.js App Router)
│   ├── api/               # API 路由
│   │   ├── auth/          # NextAuth 认证
│   │   ├── images/        # 图片上传与读取
│   │   ├── posts/         # 文章 CRUD
│   │   ├── tags/          # 标签管理
│   │   ├── upload/        # 文件上传
│   │   ├── search/        # 搜索
│   │   └── sync/          # 从对象存储同步
│   ├── admin/             # 后台管理
│   ├── post/[slug]/      # 文章详情
│   ├── tags/             # 标签页
│   ├── archive/          # 存档页
│   └── about/            # 关于页
├── components/
│   ├── ui/               # shadcn/ui 组件
│   ├── layout/           # 布局组件 (Header, Footer)
│   ├── post/            # 文章组件 (Markdown渲染, TOC, 点赞等)
│   └── search/          # 搜索组件
├── lib/
│   ├── auth.ts          # NextAuth 配置
│   ├── db-service.ts    # 数据库操作 (Supabase)
│   ├── markdown.ts      # Markdown 处理与渲染
│   ├── constants.ts     # 站点配置与常量
│   └── utils.ts         # 工具函数
├── types/                # 类型定义
└── storage/              # 存储客户端配置
```

## API 接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/posts` | GET | 获取文章列表（支持 `featured` 筛选） |
| `/api/posts/[id]` | GET | 获取单篇文章 |
| `/api/posts/[id]` | PUT | 更新文章（标题、摘要、标签、状态等） |
| `/api/posts/[id]` | DELETE | 删除文章 |
| `/api/upload` | POST | 上传 Markdown 文件（支持附带图片） |
| `/api/images/upload` | POST | 独立上传图片 |
| `/api/images/[...path]` | GET | 读取已上传的图片 |
| `/api/tags` | GET | 获取所有标签及计数 |
| `/api/search` | GET | 搜索文章（`?q=关键词`） |
| `/api/sync` | GET/POST | 从对象存储同步 Markdown 到数据库 |
| `/api/views` | POST | 增加文章浏览量 |
| `/api/likes` | POST | 增加文章点赞数 |
| `/api/auth/[...nextauth]` | GET/POST | NextAuth 认证路由 |

## Markdown Front Matter 格式

```yaml
---
title: "文章标题"
date: "2024-01-01"
date modified: "2024-01-15"
tags:
  - 标签1
  - 标签2
excerpt: "文章摘要"
coverImage: "https://..."
published: true
featured: false
---

文章内容...

#标签1 #标签2
```

支持在内容末尾使用 `#标签名` 的井号标签格式，系统会自动提取并关联到文章。

## 部署

### 1. Vercel + Supabase（推荐）

1. 在 Vercel 创建项目并连接 GitHub 仓库
2. 配置所有环境变量（见 `.env.example`）
3. 在 Supabase 创建 PostgreSQL 数据库，执行 `prisma/schema.prisma` 中的 schema
4. 配置 S3 兼容对象存储（如 AWS S3、MinIO、Cloudflare R2）
5. 自动部署

### 2. 自建服务器

```bash
# 构建
pnpm build

# 启动（使用自定义 server.ts）
PORT=5000 node dist/server.js
```

## 数据库 Schema

详见 `prisma/schema.prisma`，包含：

- `Post` - 文章表
- `Tag` - 标签表
- `TagsOnPosts` - 文章-标签关联表
- `PostVersion` - 文章版本历史
- `User` / `Account` / `Session` - NextAuth 认证表

## 许可证

MIT
