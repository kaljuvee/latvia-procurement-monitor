import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getProcurementNotices,
  getProcurementNoticeById,
  getLatestDataSync,
  getDataSyncHistory,
  getDb,
} from "./db";
import { fetchLatestData } from "./dataIngestion";
import { sql } from "drizzle-orm";
import { procurementNotices } from "../drizzle/schema";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  procurement: router({
    list: publicProcedure
      .input(
        z.object({
          page: z.number().min(1).default(1),
          limit: z.number().min(1).max(100).default(20),
          search: z.string().optional(),
          noticeType: z.string().optional(),
          startDate: z.string().optional(),
          endDate: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        const { page, limit, search, noticeType, startDate, endDate } = input;
        
        return getProcurementNotices({
          page,
          limit,
          search,
          noticeType,
          startDate: startDate ? new Date(startDate) : undefined,
          endDate: endDate ? new Date(endDate) : undefined,
        });
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getProcurementNoticeById(input.id);
      }),

    syncStatus: publicProcedure.query(async () => {
      return getLatestDataSync();
    }),

    syncHistory: publicProcedure
      .input(z.object({ limit: z.number().min(1).max(50).default(10) }))
      .query(async ({ input }) => {
        return getDataSyncHistory(input.limit);
      }),

    triggerSync: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role !== 'admin') {
        throw new Error('Unauthorized: Admin access required');
      }

      const result = await fetchLatestData();
      return result;
    }),

    analytics: router({
      summary: publicProcedure.query(async () => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const [totalCount, totalValue, avgValue, noticeTypes] = await Promise.all([
          db.select({ count: sql<number>`count(*)` }).from(procurementNotices),
          db.select({ 
            total: sql<number>`sum(cast(${procurementNotices.estimatedValue} as decimal(15,2)))` 
          }).from(procurementNotices).where(sql`${procurementNotices.estimatedValue} is not null`),
          db.select({ 
            avg: sql<number>`avg(cast(${procurementNotices.estimatedValue} as decimal(15,2)))` 
          }).from(procurementNotices).where(sql`${procurementNotices.estimatedValue} is not null`),
          db.select({
            type: procurementNotices.noticeType,
            count: sql<number>`count(*)`,
          })
          .from(procurementNotices)
          .where(sql`${procurementNotices.noticeType} is not null`)
          .groupBy(procurementNotices.noticeType)
          .limit(10),
        ]);

        return {
          totalNotices: Number(totalCount[0]?.count ?? 0),
          totalValue: Number(totalValue[0]?.total ?? 0),
          averageValue: Number(avgValue[0]?.avg ?? 0),
          noticeTypes,
        };
      }),

      topOrganizations: publicProcedure
        .input(z.object({ limit: z.number().min(1).max(50).default(10) }))
        .query(async ({ input }) => {
          const db = await getDb();
          if (!db) throw new Error("Database not available");

          const result = await db
            .select({
              name: procurementNotices.organizationName,
              count: sql<number>`count(*)`,
              totalValue: sql<number>`sum(cast(${procurementNotices.estimatedValue} as decimal(15,2)))`,
            })
            .from(procurementNotices)
            .where(sql`${procurementNotices.organizationName} is not null`)
            .groupBy(procurementNotices.organizationName)
            .orderBy(sql`count(*) desc`)
            .limit(input.limit);

          return result.map(r => ({
            name: r.name,
            count: Number(r.count),
            totalValue: Number(r.totalValue ?? 0),
          }));
        }),

      cpvDistribution: publicProcedure
        .input(z.object({ limit: z.number().min(1).max(50).default(10) }))
        .query(async ({ input }) => {
          const db = await getDb();
          if (!db) throw new Error("Database not available");

          const result = await db
            .select({
              cpv: procurementNotices.cpvType,
              count: sql<number>`count(*)`,
            })
            .from(procurementNotices)
            .where(sql`${procurementNotices.cpvType} is not null`)
            .groupBy(procurementNotices.cpvType)
            .orderBy(sql`count(*) desc`)
            .limit(input.limit);

          return result.map(r => ({
            cpv: r.cpv,
            count: Number(r.count),
          }));
        }),

      timeline: publicProcedure
        .input(z.object({ days: z.number().min(7).max(90).default(30) }))
        .query(async ({ input }) => {
          const db = await getDb();
          if (!db) throw new Error("Database not available");

          const result = await db
            .select({
              date: sql<string>`date(${procurementNotices.createdAt})`,
              count: sql<number>`count(*)`,
            })
            .from(procurementNotices)
            .groupBy(sql`date(${procurementNotices.createdAt})`)
            .orderBy(sql`date(${procurementNotices.createdAt}) desc`)
            .limit(input.days);

          return result.map(r => ({
            date: r.date,
            count: Number(r.count),
          })).reverse();
        }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
