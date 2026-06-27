'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ADMIN_NAV_ITEMS } from '@/lib/constants'

export default function AdminPage() {
  const router = useRouter()
  const [stats, setStats] = useState({ total: 0, published: 0, drafts: 0, tags: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/posts?published=false&limit=100')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const posts = data.data.items || []
          setStats({
            total: posts.length,
            published: posts.filter((p: { published: boolean }) => p.published).length,
            drafts: posts.filter((p: { published: boolean }) => !p.published).length,
            tags: 0,
          })
        }
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">管理后台</h1>
            <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">
              返回首页
            </Link>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-6">
            {ADMIN_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-4 text-sm font-medium text-gray-600 hover:text-gray-900 border-b-2 border-transparent"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-8">概览</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500">总文章数</p>
            <p className="text-3xl font-semibold text-gray-900 mt-2">
              {loading ? '-' : stats.total}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500">已发布</p>
            <p className="text-3xl font-semibold text-green-600 mt-2">
              {loading ? '-' : stats.published}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500">草稿</p>
            <p className="text-3xl font-semibold text-orange-600 mt-2">
              {loading ? '-' : stats.drafts}
            </p>
          </div>
        </div>

        <div className="mt-8 flex gap-4">
          <Link
            href="/admin/upload"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            上传新文章
          </Link>
          <Link
            href="/admin/posts"
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            管理文章
          </Link>
        </div>
      </main>
    </div>
  )
}
