import { PrismaClient } from "@prisma/client";

if (process.env.VERCEL && typeof process.env.DATABASE_URL === "string" && process.env.DATABASE_URL.includes("/tmp/")) {
  try {
    const fs = require("fs"); const path = require("path");
    const target = process.env.DATABASE_URL.replace("file:", "");
    if (!fs.existsSync(target)) fs.copyFileSync(path.join(process.cwd(), "prisma", "dev.db"), target);
  } catch (e) { console.warn("[prisma] bootstrap skipped:", (e as Error).message); }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
