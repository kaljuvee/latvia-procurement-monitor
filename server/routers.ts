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
} from "./db";
import { fetchLatestData } from "./dataIngestion";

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
      // Only admins can trigger manual sync
      if (ctx.user.role !== 'admin') {
        throw new Error('Unauthorized: Admin access required');
      }

      const result = await fetchLatestData();
      return result;
    }),
  }),
});

export type AppRouter = typeof appRouter;
