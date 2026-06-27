# Magazine Blog - 开发规范

## 项目概述

一个杂志风格的个人博客系统，使用 Next.js 16 + TypeScript 构建，支持 Markdown 文章上传和精美排版展示。

## 技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI**: shadcn/ui + Tailwind CSS 4
- **Database**: Supabase (PostgreSQL) + Drizzle ORM
- **Storage**: S3 兼容对象存储 (coze-coding-dev-sdk)
- **Markdown**: unified/remark/rehype 生态

## 目录结构

```
src/
├── app/                    # 页面路由
│   ├── api/               # API 路由
│   │   ├── auth/          # NextAuth 路由
│   │   ├── posts/         # 文章 CRUD
│   │   ├── tags/          # 标签管理
│   │   ├── sync/          # 从对象存储同步到数据库
│   │   ├── upload/        # 文件上传
│   │   └── search/        # 搜索
│   ├── admin/             # 后台管理
│   ├── post/[slug]/      # 文章详情
│   ├── tags/             # 标签页
│   ├── archive/          # 存档页
│   └── about/            # 关于页
├── components/
│   ├── ui/               # shadcn/ui 组件
│   ├── layout/           # 布局组件
│   ├── post/            # 文章组件
│   └── search/          # 搜索组件
├── lib/                  # 工具库
│   ├── db.ts            # Prisma 客户端
│   ├── auth.ts          # NextAuth 配置
│   ├── markdown.ts      # Markdown 处理
│   └── constants.ts     # 常量
└── types/                # 类型定义
```

## 开发命令

```bash
# 安装依赖
pnpm install

# 开发环境
pnpm dev

# 构建
pnpm build

# 生产环境
pnpm start
```

## 环境变量

在 `.env` 文件中配置：

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:5000"
```

## 数据库

使用 Prisma 管理数据库 schema：

```bash
# 同步数据库
npx prisma db push

# 生成 Prisma Client
npx prisma generate
```

## 设计系统

### 配色

- 背景: `#FDFBF7` (温暖米白)
- 文字: `#2D2A26` (深灰)
- 强调色: `#C4A77D` (莫兰迪金)
- 边框: `#E5E2DC`

### 字体

- 标题: Noto Serif SC
- 正文: Noto Sans SC
- 代码: JetBrains Mono

## 页面列表

### 前台

- `/` - 首页（博客列表）
- `/post/[slug]` - 文章详情
- `/tags` - 标签汇总
- `/tags/[slug]` - 按标签筛选
- `/archive` - 存档页
- `/about` - 关于页

### 后台

- `/admin` - 管理后台首页
- `/admin/login` - 登录页
- `/admin/posts` - 文章管理
- `/admin/upload` - 上传文章

## API 接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/posts` | GET | 获取文章列表 |
| `/api/posts` | POST | 创建文章 |
| `/api/posts/[id]` | GET/PUT/DELETE | 单篇文章操作 |
| `/api/upload` | POST | 上传 Markdown |
| `/api/tags` | GET | 获取标签列表 |
| `/api/search` | GET | 搜索文章 |
| `/api/auth/[...nextauth]` | GET/POST | NextAuth 路由 |

## Markdown Front Matter

```yaml
---
title: "文章标题"
date: "2024-01-01"
tags:
  - 标签1
  - 标签2
excerpt: "文章摘要"
coverImage: "https://..."
published: true
featured: false
---
```

## 部署

推荐使用 Vercel + Supabase 部署：

1. 在 Vercel 创建项目并连接 GitHub
2. 配置环境变量
3. 自动部署
