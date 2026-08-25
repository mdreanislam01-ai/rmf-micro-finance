import { PrismaClient } from "@prisma/client";

// Production Neon (pooled). Env vars always win if Vercel/host sets them.
const NEON_POOLED =
  "postgresql://neondb_owner:npg_xV1azdNhy0Df@ep-sweet-cherry-aykdndun-pooler.c-5.us-east-2.aws.neon.tech/neondb?sslmode=require&pgbouncer=true&connect_timeout=15";

// Normalize database connection environment variables
const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_URL_NON_POOLING ||
  process.env.PRISMA_DATABASE_URL ||
  NEON_POOLED;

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
