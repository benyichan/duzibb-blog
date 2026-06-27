export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper">
      <main className="max-w-4xl mx-auto px-6 py-16 pt-24">
        {/* About Author */}
        <section className="mb-16">
          <h2 className="section-title font-serif text-2xl font-bold mb-6 text-ink">关于作者</h2>
            <div className="bg-white rounded-xl p-6 border border-border">
              <p className="text-muted leading-relaxed mb-4">
                我是本义，一个奉行利他和开源的长期主义者。工作以来从Excel
                函数、透视表、PowerQuery M 函数、VBA、Power
                BI一路自学到Python、SQL、RPA，热衷于探索极致的效率和搭建可复用的模型。ChatGPT
                问世以来也持续在体验各类 AI 产品。这个网站就是用 AI
                辅助搭出来的，此外还做了两个小工具：
                <a
                  href="https://md2png.coze.site"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline-offset-2 hover:underline"
                >
                  Markdown 转杂志图（md2png.coze.site）
                </a>
                {' '}和{' '}
                <a
                  href="https://makemoney.coze.site"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline-offset-2 hover:underline"
                >
                  盈利模型计算器（makemoney.coze.site）
                </a>
                ，欢迎体验。
              </p>
              <p className="text-muted leading-relaxed">
                交流或合作可联系我：
                <a
                  href="mailto:benyi@coze.email"
                  className="text-primary underline-offset-2 hover:underline"
                >
                  benyi@coze.email
                </a>
              </p>
            </div>
        </section>

        {/* Milestones */}
        <section>
          <h2 className="section-title font-serif text-2xl font-bold mb-10 text-ink">里程碑</h2>
          <div className="relative">
            {/* Curve SVG background */}
            <svg
              className="absolute left-[19px] top-0 h-full w-[40px] pointer-events-none"
              viewBox="0 0 40 1000"
              preserveAspectRatio="none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20,0 C20,50 35,100 20,150 C5,200 35,250 20,300 C5,350 35,400 20,450 C5,500 35,550 20,600 C5,650 35,700 20,750 C5,800 35,850 20,900 C5,950 35,975 20,1000"
                stroke="#C4A77D"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.3"
              />
            </svg>

            <div className="space-y-12">

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2026</time>
                <p className="mt-1 text-muted leading-relaxed">
                  无限进步...
                </p>
              </div>

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2025</time>
                <p className="mt-1 text-muted leading-relaxed">
                  随国产 AI 高速发展，使用频率显著提升，从实际场景出发，常用 AI 排序为：元宝 {'>'} 千问 {'>'} Kimi {'>'} 夸克 {'>'} DeepSeek {'>'} 豆包，用于写代码、脚本及表达优化等；
                </p>
              </div>

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2024</time>
                <p className="mt-1 text-muted leading-relaxed">
                  进入直播电商行业，学习影刀，一周内取得初级证书，结合实际工作搭建自动化流程；
                </p>
              </div>

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2023</time>
                <p className="mt-1 text-muted leading-relaxed">
                  学习 Power BI 与 DAX，探索数据可视化；年初使用初代 ChatGPT，持续跟进 AI 发展；
                </p>
              </div>

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2022</time>
                <p className="mt-1 text-muted leading-relaxed">
                  把握契机，在公司推行企业知识库，参与系统化建设，进入 VBA 深度应用阶段；
                </p>
              </div>

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2021</time>
                <p className="mt-1 text-muted leading-relaxed">
                  进入跨境电商行业，熟悉平台规则与测算逻辑，接触方法论，与世界建立更多连接；
                </p>
              </div>
              
              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2020</time>
                <p className="mt-1 text-muted leading-relaxed">
                  跟随 B 站 UP 主“孙兴华zz”的免费教程，学习并实践 VBA、Access 数据库、Power Query M 语言、Python；
                </p>
              </div>

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2019</time>
                <p className="mt-1 text-muted leading-relaxed">
                  意识到“第二大脑”的重要性，尝试搭建个人知识库，笃信系统化、标准化与高效；
                </p>
              </div>

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2018</time>
                <p className="mt-1 text-muted leading-relaxed">
                  公司被收购，步入快速成长期，开始系统学习 Excel 及各类专业知识，深受“利他”价值观影响；
                </p>
              </div>

              <div className="relative pl-14">
                <div className="absolute left-[15px] top-1 w-4 h-4 rounded-full bg-accent border-2 border-white shadow-sm" />
                <time className="text-sm font-medium text-accent">2017</time>
                <p className="mt-1 text-muted leading-relaxed">
                  进入物流行业，开启新征程；
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
