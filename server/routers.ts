import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";
import * as auth from "./auth";
import crypto from "crypto";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    register: publicProcedure
      .input(z.object({
        discordNick: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
        confirmPassword: z.string().min(6),
      }))
      .mutation(async ({ input }) => {
        if (input.password !== input.confirmPassword) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Passwords do not match' });
        }
        try {
          const user = await auth.registerUser(input.discordNick, input.email, input.password);
          return { success: true, user };
        } catch (error: any) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: error.message });
        }
      }),
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const user = await auth.loginUser(input.email, input.password);
          const token = crypto.randomBytes(32).toString('hex');
          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
          return { success: true, user };
        } catch (error: any) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: error.message });
        }
      }),
  }),

  // Products
  products: router({
    list: publicProcedure.query(async () => {
      return await db.getProducts();
    }),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string(),
        price: z.string(),
        imageUrl: z.string().optional(),
        imageKey: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createProduct({
          name: input.name,
          description: input.description,
          price: input.price as any,
          imageUrl: input.imageUrl,
          imageKey: input.imageKey,
        });
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deleteProduct(input.id);
      }),
  }),

  // Purchases
  purchases: router({
    list: adminProcedure.query(async () => {
      return await db.getPurchases();
    }),

    create: protectedProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number().default(1),
        totalPrice: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const isBanned = await db.isBanned(ctx.user.id);
        if (isBanned) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'User is banned' });
        }

        const purchase = await db.createPurchase({
          userId: ctx.user.id,
          productId: input.productId,
          quantity: input.quantity,
          totalPrice: input.totalPrice as any,
          status: 'completed',
        });

        const profile = await db.getUserProfile(ctx.user.id);
        if (profile) {
          await db.updateUserProfilePurchaseCount(ctx.user.id, profile.purchaseCount + 1);
        }

        return purchase;
      }),
  }),

  // Ranking
  ranking: router({
    topBuyers: publicProcedure
      .input(z.object({ limit: z.number().default(100) }))
      .query(async ({ input }) => {
        return await db.getTopBuyers(input.limit);
      }),
  }),

  // Admin Settings
  settings: router({
    getPaymentApi: publicProcedure.query(async () => {
      return await db.getAdminSetting('payment_api_url');
    }),

    setPaymentApi: adminProcedure
      .input(z.object({ url: z.string().url() }))
      .mutation(async ({ input }) => {
        return await db.setAdminSetting('payment_api_url', input.url);
      }),
  }),

  // Banned Users
  bans: router({
    ban: adminProcedure
      .input(z.object({ userId: z.number(), reason: z.string().optional() }))
      .mutation(async ({ input }) => {
        return await db.banUser(input.userId, input.reason);
      }),

    unban: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        return await db.unbanUser(input.userId);
      }),

    search: adminProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchUsers(input.query);
      }),
  }),

  // File uploads
  uploads: router({
    uploadProductImage: adminProcedure
      .input(z.object({
        file: z.instanceof(Buffer),
        filename: z.string(),
      }))
      .mutation(async ({ input }) => {
        const key = `products/${nanoid()}/${input.filename}`;
        const { url } = await storagePut(key, input.file, 'image/jpeg');
        return { url, key };
      }),
  }),
});

export type AppRouter = typeof appRouter;
