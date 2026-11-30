import { PrismaClient } from '#lib/prisma.js';
import { PrismaPg } from "@prisma/adapter-pg";
import { DATABASE_URL } from '$app/env/private';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: DATABASE_URL });
const adapter = new PrismaPg(pool);
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const db = globalForPrisma.prisma || new PrismaClient({adapter});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
