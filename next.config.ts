import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['*.dev.coze.site'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*',
        pathname: '/**',
      },
    ],
  },
  // 生产环境为只读文件系统，禁用 ISR 缓存写入
  experimental: {
    isrFlushToDisk: false,
  },
  // 生产环境优化
  poweredByHeader: false,
  compress: true,
};

export default nextConfig;
