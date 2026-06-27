'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ADMIN_NAV_ITEMS } from '@/lib/constants'

export default function AdminUploadPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.md')) {
        setError('请选择 Markdown 文件 (.md)')
        return
      }
      setFile(selectedFile)
      setError('')
    }
  }

  const handleUpload = async () => {
    if (!file) {
      setError('请选择文件')
      return
    }

    setUploading(true)
    setError('')
    setSuccess('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()

      if (data.success) {
        setSuccess('上传成功！')
        setTimeout(() => router.push('/admin/posts'), 1500)
      } else {
        setError(data.error || '上传失败')
      }
    } catch {
      setError('上传失败，请重试')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">上传文章</h1>
            <Link href="/" className="text-sm text-gray-600 hover:text-gray-900">
              返回首页
            </Link>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-6">
            <Link href="/admin" className="py-4 text-sm font-medium text-gray-600 hover:text-gray-900">
              概览
            </Link>
            <Link href="/admin/posts" className="py-4 text-sm font-medium text-gray-600 hover:text-gray-900">
              文章管理
            </Link>
            <Link href="/admin/upload" className="py-4 text-sm font-medium text-gray-900 border-b-2 border-indigo-600">
              上传文章
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-6 py-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">上传 Markdown 文件</h2>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择文件
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".md"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>

          {file && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">已选择: <span className="font-medium">{file.name}</span></p>
              <p className="text-sm text-gray-500 mt-1">
                大小: {(file.size / 1024).toFixed(2)} KB
              </p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
              {success}
            </div>
          )}

          <div className="flex gap-4">
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? '上传中...' : '上传'}
            </button>
            <Link
              href="/admin/posts"
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              取消
            </Link>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Markdown 文件格式说明</h3>
          <p className="text-sm text-blue-700">
            支持 YAML front matter 元数据，例如：
          </p>
          <pre className="mt-2 p-2 bg-white rounded text-xs overflow-x-auto">
{`---
title: 文章标题
date: 2024-01-01
tags: [标签1, 标签2]
excerpt: 文章摘要
coverImage: /images/cover.jpg
published: true
featured: false
---

文章内容...`}
          </pre>
        </div>
      </main>
    </div>
  )
}
