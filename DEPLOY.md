# 🚀 Cloudflare Pages 部署指南（已配置 duzibb.top）

> 代码已推送至 GitHub：`https://github.com/benyichan/duzibb-blog`
> 目标域名：`https://duzibb.top`

---

## 前置条件（你只需做这 2 件事）

### 1. 创建 Supabase 数据库（约 5 分钟）

1. 访问 [supabase.com](https://supabase.com)，注册/登录
2. 创建新项目 → Region 选择 `Asia Pacific (Singapore)`
3. 进入 **SQL Editor** → 粘贴 `scripts/setup-db.sql` 全部内容 → 点击 **Run**
4. 执行完成后，点击 **Project Settings → API**，复制 3 个值备用：
   - `Project URL`（= `COZE_SUPABASE_URL`）
   - `anon public`（= `COZE_SUPABASE_ANON_KEY`）
   - `service_role secret`（= `COZE_SUPABASE_SERVICE_ROLE_KEY`）

### 2. 生成 NextAuth 密钥

在任意终端运行：
```bash
openssl rand -base64 32
```
复制生成的字符串作为 `NEXTAUTH_SECRET`。

---

## Cloudflare Pages 部署（约 3 分钟）

### 步骤 1：创建 Pages 项目

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. 左侧导航 → **Workers & Pages** → **Create application**
3. 选择 **Pages** → **Connect to Git**
4. 选择 GitHub 账户，授权后找到仓库 `duzibb-blog`
5. 点击 **Begin setup**

### 步骤 2：构建配置（关键！）

| 配置项 | 值 |
|--------|-----|
| **Project name** | `duzibb-blog` |
| **Production branch** | `main` |
| **Framework preset** | `Next.js` |
| **Build command** | `pnpm build` |
| **Build output directory** | `.next` |
| **Root directory** | `/` |

> 由于 `package.json` 中已指定 `"packageManager": "pnpm@9.0.0"`，Cloudflare Pages 会自动安装并使用 pnpm，无需额外配置。

### 步骤 3：添加环境变量（全部添加完再点 Deploy）

滚动到 **Environment variables (advanced)**，逐个添加：

| 变量名 | 值 |
|--------|-----|
| `NEXT_PUBLIC_SITE_URL` | `https://duzibb.top` |
| `NEXTAUTH_URL` | `https://duzibb.top` |
| `NEXTAUTH_SECRET` | 你生成的随机密钥 |
| `COZE_SUPABASE_URL` | Supabase Project URL |
| `COZE_SUPABASE_ANON_KEY` | Supabase anon key |
| `COZE_SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key |
| `ADMIN_EMAIL` | 你的邮箱（如 `admin@duzibb.top`） |
| `ADMIN_PASSWORD` | 你的管理密码（复杂一点） |

> ⚠️ 环境变量区分大小写，确保与表格完全一致。

点击 **Save and Deploy**，等待构建完成（约 2-3 分钟）。

### 步骤 4：绑定自定义域名 `duzibb.top`

1. 构建成功后，进入项目 → **Settings** → **Custom domains**
2. 点击 **Set up a custom domain**
3. 输入 `duzibb.top`，点击 **Continue**
4. Cloudflare 会自动验证域名（如果域名已在 Cloudflare 管理，直接验证通过）
5. 如果域名在其他平台管理，按提示添加 DNS 记录：
   - CNAME `duzibb-blog.pages.dev` 或 
   - A 记录指向 Cloudflare 提供的 IP

> 由于你的域名已在 Cloudflare 管理（或可以转移过来），这一步通常自动完成。

### 步骤 5：验证部署

等待 DNS 生效（通常 1-5 分钟），访问：
- `https://duzibb.top` → 前台博客首页
- `https://duzibb.top/admin/login` → 后台登录
- 用 `ADMIN_EMAIL` / `ADMIN_PASSWORD` 登录
- 上传你的第一篇 Markdown 文章

---

## 🔐 数据库 Schema 说明

`scripts/setup-db.sql` 会自动创建以下表：

| 表名 | 用途 |
|------|------|
| `posts` | 文章（含标题、内容、slug、标签、浏览量、点赞数等） |
| `tags` | 标签 |
| `post_tags` | 文章-标签关联（多对多） |
| `post_versions` | 文章版本历史 |
| `page_views` | 页面浏览统计 |
| `daily_stats` | 每日流量统计 |
| `users` / `accounts` / `sessions` | NextAuth 认证表 |

SQL 脚本同时会：
- 创建索引优化查询性能
- 添加 `updated_at` 自动更新触发器
- 插入一篇示例文章验证数据库连接
- 关闭 RLS（Row Level Security）便于服务端操作

---

## 📝 Markdown 文章格式

上传的 Markdown 文件支持 YAML Front Matter：

```markdown
---
title: "文章标题"
date: "2024-01-01"
date modified: "2024-01-15"
tags:
  - 技术
  - 教程
excerpt: "文章摘要"
coverImage: "https://your-image.com/cover.jpg"
published: true
featured: false
---

正文内容... 支持 Markdown 全部语法。

#技术 #教程
```

---

## 🛠️ 如果构建失败

| 问题 | 解决方式 |
|------|----------|
| `pnpm not found` | 确保 `package.json` 中有 `"packageManager": "pnpm@9.0.0"` |
| 构建超时 | 检查 `pnpm-lock.yaml` 是否过大，尝试 `pnpm install --no-frozen-lockfile` |
| 数据库连接失败 | 检查 Supabase URL 和 Service Role Key 是否正确 |
| 文章列表为空 | 确认数据库已执行 `setup-db.sql` 脚本 |

---

## 📁 项目结构速查

```
duzibb-blog/
├── src/
│   ├── app/              # Next.js 页面路由
│   ├── components/       # UI 组件
│   ├── lib/              # 工具库（数据库、Markdown、认证）
│   ├── storage/          # Supabase 客户端配置
│   └── types/            # TypeScript 类型
├── scripts/
│   └── setup-db.sql      # 数据库初始化（在 Supabase 执行）
├── .env.example          # 环境变量模板
├── .nvmrc                # Node 版本锁定（20）
├── package.json          # 依赖 + pnpm 锁定
└── next.config.ts        # Next.js 配置
```

---

## 🔄 后续更新代码

如果你修改了代码：
1. `git add . && git commit -m "更新说明"`
2. `git push origin main`
3. Cloudflare Pages 会自动重新构建并部署

---

**部署完成后，你的博客地址：`https://duzibb.top`**
