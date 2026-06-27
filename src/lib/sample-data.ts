// 预设示例文章数据（用于展示，无需数据库即可预览）
export const samplePosts = [
  {
    id: 'sample-1',
    title: '现代前端开发的黄金时代',
    slug: 'modern-frontend-golden-age',
    excerpt: '从前端框架的演变看技术发展的脉络，探讨 React、Vue、Angular 三足鼎立的格局下，开发者该如何选择。',
    content: `# 现代前端开发的黄金时代

在这个技术飞速发展的时代，前端开发已经成为了软件工程中最具活力的领域之一。

## 框架的演变

从 jQuery 到 React、Vue、Angular，前端框架经历了翻天覆地的变化。每一次技术的革新，都带来了开发体验的质的飞跃。

### React 的崛起

React 由 Facebook 开发，以其独特的虚拟 DOM 和组件化思想，彻底改变了前端开发的方式。

\`\`\`javascript
const App = () => {
  const [count, setCount] = useState(0);
  return (
    <div>
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(c => c + 1)}>
        Increment
      </button>
    </div>
  );
};
\`\`\`

### Vue 的优雅

Vue.js 以其渐进式设计和优秀的文档著称，是很多初学者的首选框架。

### Angular 的企业级

Angular 是 Google 的作品，专为大型企业应用设计，提供了完整的开发解决方案。

## 未来的趋势

- **Server Components** 将成为主流
- **边缘计算** 让前端更加强大
- **AI 辅助开发** 提升效率

> "最好的框架是能让开发者专注于业务的框架。"

## 结语

无论技术如何变化，以用户为中心的设计理念永远不会过时。选择适合自己的工具，持续学习，才能在这个快速变化的领域中保持竞争力。`,
    cover_image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200',
    featured: true,
    published: true,
    view_count: 1523,
    created_at: '2024-03-15T10:00:00Z',
    tags: ['前端开发', 'React', '技术趋势']
  },
  {
    id: 'sample-2',
    title: 'TypeScript 入门指南：从 JavaScript 到类型安全',
    slug: 'typescript-getting-started',
    excerpt: 'TypeScript 为 JavaScript 添加了静态类型检查，让我们在享受灵活性的同时，也能拥有编译时的安全保障。',
    content: `# TypeScript 入门指南

TypeScript 是 JavaScript 的超集，它为 JavaScript 添加了可选的静态类型检查。

## 为什么需要 TypeScript？

JavaScript 是一门动态类型语言，虽然灵活，但也容易出错。

### 类型注解

\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

const message = greet("World"); // ✓
const error = greet(123); // ✗ Type error
\`\`\`

### 接口定义

\`\`\`typescript
interface User {
  id: number;
  name: string;
  email?: string; // 可选属性
}

const user: User = {
  id: 1,
  name: "Alice"
};
\`\`\`

## 泛型的力量

泛型让我们编写可重用的组件：

\`\`\`typescript
function identity<T>(arg: T): T {
  return arg;
}

const num = identity<number>(42);
const str = identity("hello");
\`\`\`

## 实用建议

1. **逐步迁移**：不需要一次性把所有代码改成 TypeScript
2. **善用推断**：TypeScript 有强大的类型推断能力
3. **配置 strict 模式**：开启严格模式可以获得更好的类型检查

> 类型即文档，类型即约束，类型即安心。`,
    cover_image: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=1200',
    featured: true,
    published: true,
    view_count: 892,
    created_at: '2024-03-10T08:30:00Z',
    tags: ['TypeScript', 'JavaScript', '教程']
  },
  {
    id: 'sample-3',
    title: 'CSS Grid 与 Flexbox：现代布局双雄',
    slug: 'css-grid-flexbox-layout',
    excerpt: '掌握 CSS Grid 和 Flexbox，就掌握了现代 CSS 布局的一切。它们各有优势，相辅相成。',
    content: `# CSS Grid 与 Flexbox

现代 CSS 布局的两大支柱，让复杂布局变得简单。

## Flexbox：一维布局

Flexbox 非常适合处理一维布局（行或列）。

\`\`\`css
.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.item {
  flex: 1;
  min-width: 200px;
}
\`\`\`

## Grid：二维布局

Grid 擅长处理二维布局，同时控制行和列。

\`\`\`css
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: auto;
  gap: 2rem;
}

.hero {
  grid-column: 1 / -1;
}
\`\`\`

## 布局模式选择

| 场景 | 推荐 |
|------|------|
| 导航栏 | Flexbox |
| 卡片列表 | Grid 或 Flex |
| 页面整体 | Grid |
| 垂直居中 | Flexbox |

## 经典布局实现

\`\`\`css
/* 圣杯布局 */
.layout {
  display: grid;
  grid-template-columns: 200px 1fr 200px;
  grid-template-areas: "header header header" "nav main aside" "footer footer footer";
}
\`\`\`

> 布局是 CSS 的灵魂，Grid 和 Flexbox 让这个灵魂更加自由。`,
    cover_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200',
    featured: false,
    published: true,
    view_count: 654,
    created_at: '2024-03-05T14:20:00Z',
    tags: ['CSS', '前端开发', '布局']
  },
  {
    id: 'sample-4',
    title: 'Node.js 后端开发实战',
    slug: 'nodejs-backend-development',
    excerpt: '使用 Node.js + Express 构建高性能 RESTful API，从项目结构到部署上线的完整指南。',
    content: `# Node.js 后端开发实战

Node.js 让 JavaScript 进入了服务端开发领域，一个语言全栈开发的梦想得以实现。

## 项目结构

\`\`\`
project/
├── src/
│   ├── routes/      # 路由定义
│   ├── controllers/  # 控制器
│   ├── models/       # 数据模型
│   ├── middlewares/  # 中间件
│   └── utils/        # 工具函数
├── tests/            # 测试文件
└── package.json
\`\`\`

## Express 基础

\`\`\`javascript
const express = require('express');
const app = express();

// 中间件
app.use(express.json());

// 路由
app.get('/api/posts', async (req, res) => {
  const posts = await Post.findAll();
  res.json(posts);
});

// 启动服务
app.listen(3000, () => {
  console.log('Server running on port 3000');
});
\`\`\`

## RESTful API 设计

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | /posts | 获取文章列表 |
| GET | /posts/:id | 获取单篇文章 |
| POST | /posts | 创建文章 |
| PUT | /posts/:id | 更新文章 |
| DELETE | /posts/:id | 删除文章 |

## 错误处理

\`\`\`javascript
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!'
  });
});
\`\`\`

> Node.js 不是银弹，但它确实是全能型选手的绝佳选择。`,
    cover_image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200',
    featured: false,
    published: true,
    view_count: 1087,
    created_at: '2024-02-28T09:15:00Z',
    tags: ['Node.js', '后端开发', 'Express']
  },
  {
    id: 'sample-5',
    title: 'Git 工作流：团队协作的艺术',
    slug: 'git-workflow-team-collaboration',
    excerpt: '从 Git Flow 到 trunk-based development，探索适合不同团队的协作模式。',
    content: `# Git 工作流

良好的 Git 工作流是团队协作的基础。

## 常见的分支策略

### Git Flow

适合有固定发布周期的团队：

\`\`\`
main          ────●────────●────────●────
                 │        │        │
hotfix         ●─●        │        │
                 │        │        │
release        │    ●────●────    │
                 │    │    │    │
develop        ●────●────●────●───●──
                 │    │    │    │   │
feature         ●─●──●────●───●───●──
\`\`\`

### GitHub Flow

更适合持续部署的团队：

1. 创建特性分支
2. 提交代码
3. 开 Pull Request
4. 讨论和审查
5. 合并到 main

## 提交规范

\`\`\`
feat: 添加新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具相关
\`\`\`

## 常用命令

\`\`\`bash
# 创建并切换分支
git checkout -b feature/new-feature

# 变基获取更新
git fetch origin
git rebase origin/main

# 交互式变基整理提交
git rebase -i HEAD~3
\`\`\`

> 好的工作流不是限制，而是解放。让我们专注于创造，而非协调。`,
    cover_image: 'https://images.unsplash.com/photo-1556075798-4825dfaaf498?w=1200',
    featured: false,
    published: true,
    view_count: 445,
    created_at: '2024-02-20T16:45:00Z',
    tags: ['Git', '团队协作', '工作流']
  }
];

// 所有标签（从示例文章中提取）
export const sampleTags = [
  { id: 'tag-1', name: '前端开发', slug: 'frontend', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-2', name: 'React', slug: 'react', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-3', name: 'TypeScript', slug: 'typescript', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-4', name: 'JavaScript', slug: 'javascript', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-5', name: 'CSS', slug: 'css', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-6', name: 'Node.js', slug: 'nodejs', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-7', name: '后端开发', slug: 'backend', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-8', name: 'Express', slug: 'express', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-9', name: 'Git', slug: 'git', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-10', name: '团队协作', slug: 'collaboration', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-11', name: '工作流', slug: 'workflow', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-12', name: '教程', slug: 'tutorial', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-13', name: '技术趋势', slug: 'trends', created_at: '2024-01-01T00:00:00Z' },
  { id: 'tag-14', name: '布局', slug: 'layout', created_at: '2024-01-01T00:00:00Z' }
];

// 文章与标签的关联
export const samplePostTags = [
  { post_id: 'sample-1', tag_id: 'tag-1' },
  { post_id: 'sample-1', tag_id: 'tag-2' },
  { post_id: 'sample-1', tag_id: 'tag-13' },
  { post_id: 'sample-2', tag_id: 'tag-3' },
  { post_id: 'sample-2', tag_id: 'tag-4' },
  { post_id: 'sample-2', tag_id: 'tag-12' },
  { post_id: 'sample-3', tag_id: 'tag-5' },
  { post_id: 'sample-3', tag_id: 'tag-1' },
  { post_id: 'sample-3', tag_id: 'tag-14' },
  { post_id: 'sample-4', tag_id: 'tag-6' },
  { post_id: 'sample-4', tag_id: 'tag-7' },
  { post_id: 'sample-4', tag_id: 'tag-8' },
  { post_id: 'sample-5', tag_id: 'tag-9' },
  { post_id: 'sample-5', tag_id: 'tag-10' },
  { post_id: 'sample-5', tag_id: 'tag-11' }
];
