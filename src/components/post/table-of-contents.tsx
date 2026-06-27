'use client'

import { useState, useEffect } from 'react'
import type { TocItem } from '@/types'

interface TableOfContentsProps {
  headings: TocItem[]
}

export function TableOfContents({ headings: initialHeadings }: TableOfContentsProps) {
  const [headings, setHeadings] = useState<TocItem[]>(initialHeadings || [])
  const [activeId, setActiveId] = useState<string>('')

  useEffect(() => {
    if (initialHeadings) {
      setHeadings(initialHeadings)
    }
  }, [initialHeadings])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      { rootMargin: '-20% 0% -80% 0%' }
    )

    headings.forEach((heading) => {
      const element = document.getElementById(heading.id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => {
      headings.forEach((heading) => {
        const element = document.getElementById(heading.id)
        if (element) {
          observer.unobserve(element)
        }
      })
    }
  }, [headings])

  if (headings.length === 0) {
    return null
  }

  return (
    <nav className="space-y-1">
      <h4 className="text-sm font-medium text-[gray-900] mb-3">
        目录
      </h4>
      {headings.map((heading) => (
        <a
          key={heading.id}
          href={`#${heading.id}`}
          className={`block text-sm py-1 transition-colors ${
            heading.level === 2 
              ? '' 
              : 'pl-3 text-[gray-400]'
          } ${
            activeId === heading.id
              ? 'text-[gray-900] font-medium'
              : 'text-[gray-400] hover:text-[gray-900]'
          }`}
        >
          {heading.text}
        </a>
      ))}
    </nav>
  )
}

export default TableOfContents
