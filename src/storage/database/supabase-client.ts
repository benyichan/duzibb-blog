import { createClient, SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null = null;
let serviceRoleClient: SupabaseClient | null = null;
let currentKey: string | null = null;
let currentServiceKey: string | null = null;

/**
 * 获取 Supabase 客户端
 * @param token - 可选的认证 token（用于 RLS 约束）
 */
// 在服务端渲染时不抛出错误，只返回 null
export function getSupabaseClient(token?: string): SupabaseClient | null {
  const url = process.env.COZE_SUPABASE_URL;
  const anonKey = process.env.COZE_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.COZE_SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !anonKey) {
    return null;
  }

  // 如果传入了 token，使用 anonKey
  if (token) {
    if (!client || currentKey !== anonKey) {
      client = createClient(url, anonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
        global: {
          headers: { Authorization: `Bearer ${token}` },
        },
      });
      currentKey = anonKey;
    }
    return client;
  }

  // 如果有 service_role_key，使用它（服务端操作，绕过 RLS）
  if (serviceRoleKey) {
    if (!serviceRoleClient || currentServiceKey !== serviceRoleKey) {
      serviceRoleClient = createClient(url, serviceRoleKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
      currentServiceKey = serviceRoleKey;
    }
    return serviceRoleClient;
  }

  // Fallback 到 anonKey
  if (!client || currentKey !== anonKey) {
    client = createClient(url, anonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    currentKey = anonKey;
  }
  return client!;
}
