import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 text-gray-900">404</h1>
        <p className="text-lg mb-8 text-gray-400">页面未找到</p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 bg-gray-900 text-white rounded-lg hover:opacity-90 transition-opacity"
        >
          返回首页
        </Link>
      </div>
    </div>
  )
}
