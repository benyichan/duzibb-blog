// Prisma v7 compatibility stub
// The project currently uses object storage (S3) for data, not a Prisma-connected database.
// This file provides safe stubs so imports across the codebase do not break at build time.

export type PrismaClientStub = Record<string, never>

const prisma: PrismaClientStub | null = null

export { prisma }
export default prisma

export function hasDatabase(): boolean {
  return false
}

export async function safePrismaQuery<T>(
  _queryFn: (client: PrismaClientStub) => Promise<T>,
  fallback: T
): Promise<T> {
  return fallback
}
