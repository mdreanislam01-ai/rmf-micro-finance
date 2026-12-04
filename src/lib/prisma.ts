import { PrismaClient } from "@prisma/client";

// Database URL comes from the environment only (Vercel env vars).
// No hardcoded fallback: a missing DATABASE_URL fails loudly.

// Normalize database connection environment variables
const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.PRISMA_DATABASE_URL;

if (!dbUrl) {
  throw new Error("DATABASE_URL is not set");
}

process.env.DATABASE_URL = dbUrl;
process.env.POSTGRES_PRISMA_URL = dbUrl;
process.env.POSTGRES_URL_NON_POOLING = process.env.POSTGRES_URL_NON_POOLING || dbUrl;

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: dbUrl,
      },
    },
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
