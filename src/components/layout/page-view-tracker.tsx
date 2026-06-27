'use client';

import { useEffect } from 'react';

const PAGE_KEY_MAP: Record<string, string> = {
  '/': 'home',
  '/archive': 'archive',
  '/tags': 'tags',
  '/about': 'about',
};

// 防刷：同一会话同一页面 10 分钟内不重复计数
const THROTTLE_MS = 10 * 60 * 1000;

export function PageViewTracker() {
  useEffect(() => {
    const pathname = window.location.pathname;
    const pageKey = PAGE_KEY_MAP[pathname];

    if (!pageKey) return;

    // 检查 sessionStorage 防刷
    const key = `pageview:${pageKey}`;
    const lastTime = sessionStorage.getItem(key);
    if (lastTime && Date.now() - parseInt(lastTime, 10) < THROTTLE_MS) {
      return;
    }

    sessionStorage.setItem(key, Date.now().toString());

    fetch('/api/page-views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageKey }),
    }).catch(() => {});
  }, []);

  return null;
}
