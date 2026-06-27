# 🚀 部署指南 - Magazine Blog

## 方案一：Coze 平台直接发布（最快体验）

如果你当前在 **Coze Coding** 环境中开发，可以直接通过平台发布：

1. 在 Coze 项目页面，点击 **发布** / **Deploy**
2. 配置平台提供的环境变量（见下方「环境变量清单」）
3. 选择域名（通常为 `*.coze.site`）
4. 点击发布，等待构建完成

**优势**：无需额外注册第三方服务，一键发布。  
**限制**：依赖平台生态，长期维护受平台政策影响。

---

## 方案二：Vercel + Supabase 独立部署（推荐长期使用）

这是最通用、可长期维护的方案，完全掌控你的数据和域名。

### 步骤 1：创建 Supabase 项目（数据库）

1. 访问 [supabase.com](https://supabase.com)，注册/登录
2. 点击 **New Project**，填写项目名称
3. 选择 Region（建议选离你用户最近的，如 `Asia Pacific (Singapore)`）
4. 设置数据库密码，等待创建完成（约 1-2 分钟）

### 步骤 2：初始化数据库 Schema

1. 进入项目后，点击左侧 **SQL Editor**
2. 点击 **New query**，粘贴下方完整 SQL：

```sql
-- ============================================================
-- Magazine Blog - Supabase 数据库 Schema
-- 在 Supabase SQL Editor 中执行
-- ============================================================

-- 启用 UUID 扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 文章表
CREATE TABLE IF NOT EXISTS posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  cover_image_alt TEXT,
  published BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  short_id INTEGER UNIQUE,
  source_file TEXT,
  date_modified TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 标签表
CREATE TABLE IF NOT EXISTS tags (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  color TEXT DEFAULT '#6366f1',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 文章-标签关联表（多对多）
CREATE TABLE IF NOT EXISTS post_tags (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

-- 文章版本历史表
CREATE TABLE IF NOT EXISTS post_versions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 页面浏览统计表
CREATE TABLE IF NOT EXISTS page_views (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  page_key TEXT UNIQUE NOT NULL,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 每日统计表
CREATE TABLE IF NOT EXISTS daily_stats (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  stat_date DATE UNIQUE NOT NULL,
  total_views INTEGER DEFAULT 0,
  post_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- NextAuth 认证表
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  email_verified TIMESTAMPTZ,
  image TEXT,
  role TEXT DEFAULT 'AUTHOR',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accounts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_account_id TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at INTEGER,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  UNIQUE(provider, provider_account_id)
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_token TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  expires TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires TIMESTAMPTZ NOT NULL,
  UNIQUE(identifier, token)
);

-- 创建索引优化查询性能
CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_published ON posts(published);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at);
CREATE INDEX IF NOT EXISTS idx_posts_short_id ON posts(short_id);
CREATE INDEX IF NOT EXISTS idx_tags_slug ON tags(slug);
CREATE INDEX IF NOT EXISTS idx_post_tags_post_id ON post_tags(post_id);
CREATE INDEX IF NOT EXISTS idx_post_tags_tag_id ON post_tags(tag_id);
CREATE INDEX IF NOT EXISTS idx_post_versions_post_id ON post_versions(post_id);
CREATE INDEX IF NOT EXISTS idx_page_views_page_key ON page_views(page_key);
CREATE INDEX IF NOT EXISTS idx_daily_stats_date ON daily_stats(stat_date);

-- 创建 updated_at 自动更新时间戳函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 绑定触发器
CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_page_views_updated_at BEFORE UPDATE ON page_views
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 关闭 RLS（Row Level Security），让服务端可以绕过权限直接操作
ALTER TABLE posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE tags DISABLE ROW LEVEL SECURITY;
ALTER TABLE post_tags DISABLE ROW LEVEL SECURITY;
ALTER TABLE post_versions DISABLE ROW LEVEL SECURITY;
ALTER TABLE page_views DISABLE ROW LEVEL SECURITY;
ALTER TABLE daily_stats DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE accounts DISABLE ROW LEVEL SECURITY;
ALTER TABLE sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE verification_tokens DISABLE ROW LEVEL SECURITY;

-- 可选：插入一篇示例文章（验证数据库连接）
INSERT INTO posts (slug, title, excerpt, content, published, featured)
VALUES (
  'welcome-to-magazine-blog',
  '欢迎使用 Magazine Blog',
  '这是你的第一篇博客文章。通过后台上传 Markdown 文件来发布更多内容。',
  '# 欢迎使用 Magazine Blog

这是一篇示例文章，用来验证你的数据库配置是否正确。

## 特性

- **Markdown 渲染**：支持标题、代码块、表格、数学公式等
- **标签系统**：为文章添加标签，方便分类
- **图片支持**：支持 Obsidian 风格图片引用和 Markdown 图片
- **后台管理**：登录后可上传文章、管理内容

## 开始使用

1. 访问后台：`/admin/login`
2. 使用环境变量中配置的管理员邮箱和密码登录
3. 上传你的 Markdown 文章

祝你写作愉快！✨',
  true,
  true
)
ON CONFLICT (slug) DO NOTHING;
```

3. 点击 **Run** 执行 SQL
4. 如果返回 `success`，数据库已初始化

### 步骤 3：获取 Supabase 连接参数

1. 在 Supabase 项目左侧，点击 **Project Settings** → **API**
2. 复制以下值：
   - `Project URL` → `COZE_SUPABASE_URL`
   - `anon public` → `COZE_SUPABASE_ANON_KEY`
   - `service_role secret` → `COZE_SUPABASE_SERVICE_ROLE_KEY`

⚠️ **重要**：`service_role secret` 具有最高权限，**不要泄露到前端**，只在服务端使用。

### 步骤 4：部署到 Vercel

#### 方式 A：GitHub + Vercel 自动部署（推荐）

1. 将本项目代码推送到你的 GitHub 仓库
2. 访问 [vercel.com](https://vercel.com)，点击 **Add New Project**
3. 选择你的 GitHub 仓库，导入项目
4. 在 **Environment Variables** 中添加所有变量（见下方清单）
5. 点击 **Deploy**，等待自动构建完成
6. 获得 `https://your-project.vercel.app` 域名

#### 方式 B：Vercel CLI 手动部署

```bash
# 1. 安装 Vercel CLI
npm i -g vercel

# 2. 登录 Vercel
vercel login

# 3. 在项目根目录执行部署
vercel --prod
```

### 步骤 5：配置环境变量（必须）

在 Vercel Dashboard → **Project Settings** → **Environment Variables** 中添加以下变量：

| 变量名 | 说明 | 获取位置 |
|--------|------|----------|
| `NEXT_PUBLIC_SITE_URL` | 你的站点域名 | `https://your-project.vercel.app` |
| `COZE_SUPABASE_URL` | Supabase 项目 URL | Supabase Project Settings → API |
| `COZE_SUPABASE_ANON_KEY` | Supabase 匿名 Key | Supabase Project Settings → API |
| `COZE_SUPABASE_SERVICE_ROLE_KEY` | Supabase 服务角色 Key | Supabase Project Settings → API |
| `NEXTAUTH_SECRET` | NextAuth 随机密钥 | `openssl rand -base64 32` 生成 |
| `NEXTAUTH_URL` | NextAuth 回调 URL | 同 `NEXT_PUBLIC_SITE_URL` |
| `ADMIN_EMAIL` | 管理员登录邮箱 | 你自己设置的邮箱 |
| `ADMIN_PASSWORD` | 管理员登录密码 | 你自己设置的密码（建议复杂） |
| `COZE_BUCKET_ENDPOINT_URL` | 对象存储 Endpoint | 可选，用于图片上传功能 |
| `COZE_BUCKET_NAME` | 对象存储 Bucket 名 | 可选，用于图片上传功能 |

⚠️ 每次修改环境变量后，需要重新部署才能生效。

---

## 方案三：自建服务器（Docker + Node.js）

如果你有自己的服务器，可以使用 Docker 部署：

```bash
# 1. 克隆项目
git clone <your-repo-url>
cd magazine-blog

# 2. 创建环境变量文件
cp .env.example .env.local
# 编辑 .env.local，填写所有配置

# 3. 构建并运行
pnpm install
pnpm build
PORT=5000 node dist/server.js
```

### Docker 部署（可选）

```bash
# 构建镜像
docker build -t magazine-blog .

# 运行容器
docker run -d \
  -p 5000:5000 \
  --env-file .env.local \
  --name magazine-blog \
  magazine-blog
```

---

## 🔐 首次使用

### 1. 访问后台

打开 `https://your-site.com/admin/login`，使用环境变量中配置的 `ADMIN_EMAIL` 和 `ADMIN_PASSWORD` 登录。

### 2. 上传第一篇文章

- 进入 `/admin/upload`
- 选择 Markdown 文件（`.md` 格式）
- 支持附带图片上传
- 文件格式示例见 `.env.example` 末尾的 Markdown 模板

### 3. 文章格式

```markdown
---
title: "文章标题"
date: "2024-01-01"
date modified: "2024-01-15"
tags:
  - 技术
  - 教程
excerpt: "这是一篇示例文章的摘要"
coverImage: "https://your-image-url.com/cover.jpg"
published: true
featured: false
---

文章正文内容...

支持 Markdown 语法：标题、列表、代码块、表格、引用等。

#标签1 #标签2
```

### 4. 在内容中嵌入图片

支持两种方式：

**方式 A：Markdown 标准语法**
```markdown
![图片说明](/api/images/pic/your-image.png)
```

**方式 B：Obsidian 风格（自动转换）**
```markdown
![[your-image.png]]
```

---

## 🛠️ 常见问题

### 构建失败
- 检查 `NODE_VERSION` 是否为 20.x 或更高
- 确保 `pnpm install` 成功完成（可能需要 `pnpm install --no-frozen-lockfile`）

### 数据库连接失败
- 确认 `COZE_SUPABASE_URL` 和 `COZE_SUPABASE_SERVICE_ROLE_KEY` 正确
- 检查 Supabase 项目是否已启动（新建项目可能需要 1-2 分钟）
- 检查数据库 Schema 是否已执行（见步骤 2）

### 登录失败
- 确认 `NEXTAUTH_SECRET` 和 `NEXTAUTH_URL` 已正确设置
- 修改环境变量后需要重新部署
- 检查 `ADMIN_EMAIL` 和 `ADMIN_PASSWORD` 是否与输入一致

### 文章列表为空
- 检查 Supabase `posts` 表是否有数据
- 确认 `published` 字段为 `true`
- 尝试通过 `/admin/upload` 上传一篇文章

---

## 📁 相关文件

- `vercel.json` — Vercel 部署配置
- `.env.example` — 环境变量模板
- `scripts/setup-db.sql` — 数据库初始化 SQL
- `prisma/schema.prisma` — 数据库 Schema 定义（用于参考）

---

## 📝 许可证

MIT
