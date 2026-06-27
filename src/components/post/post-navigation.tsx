'use client'

import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PostNavigationProps {
  currentSlug: string
}

export function PostNavigation({ currentSlug }: PostNavigationProps) {
  // This is a simplified version - in a full implementation,
  // you would fetch prev/next posts from the database
  return (
    <nav className="mt-16 pt-8 border-t border-[gray-200]">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-[gray-400] hover:text-[gray-900] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>
        <Link
          href="/archive"
          className="flex items-center gap-2 text-sm text-[gray-400] hover:text-[gray-900] transition-colors"
        >
          <span>All Posts</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </nav>
  )
}

export default PostNavigation
