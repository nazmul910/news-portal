import "server-only";
import { PrismaClient } from "@prisma/client";
const globalDb = globalThis as unknown as { demuDb?: PrismaClient };
export const db = globalDb.demuDb ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalDb.demuDb = db;
