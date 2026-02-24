import { z } from 'zod';
import { 
  insertDailySaleSchema, dailySales, 
  insertFixedExpenseSchema, fixedExpenses,
  insertDailyExpenseSchema, dailyExpenses,
  insertProfitTargetSchema, profitTargets
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  dailySales: {
    list: {
      method: 'GET' as const,
      path: '/api/daily-sales' as const,
      input: z.object({ month: z.string().optional() }).optional(), // Format: YYYY-MM
      responses: { 200: z.array(z.custom<typeof dailySales.$inferSelect>()) },
    },
    createOrUpdate: {
      method: 'POST' as const,
      path: '/api/daily-sales' as const,
      input: insertDailySaleSchema,
      responses: {
        200: z.custom<typeof dailySales.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  fixedExpenses: {
    list: {
      method: 'GET' as const,
      path: '/api/fixed-expenses' as const,
      input: z.object({ month: z.string().optional() }).optional(), // Format: YYYY-MM
      responses: { 200: z.array(z.custom<typeof fixedExpenses.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/fixed-expenses' as const,
      input: insertFixedExpenseSchema,
      responses: {
        201: z.custom<typeof fixedExpenses.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/fixed-expenses/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    }
  },
  dailyExpenses: {
    list: {
      method: 'GET' as const,
      path: '/api/daily-expenses' as const,
      input: z.object({ month: z.string().optional() }).optional(), // Format: YYYY-MM
      responses: { 200: z.array(z.custom<typeof dailyExpenses.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/daily-expenses' as const,
      input: insertDailyExpenseSchema,
      responses: {
        201: z.custom<typeof dailyExpenses.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/daily-expenses/:id' as const,
      input: z.object({ amount: z.number().optional(), category: z.string().optional(), item: z.string().optional() }),
      responses: {
        200: z.custom<typeof dailyExpenses.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/daily-expenses/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound },
    }
  },
  profitTargets: {
    get: {
      method: 'GET' as const,
      path: '/api/profit-targets' as const,
      responses: { 200: z.custom<typeof profitTargets.$inferSelect>().nullable() },
    },
    createOrUpdate: {
      method: 'POST' as const,
      path: '/api/profit-targets' as const,
      input: insertProfitTargetSchema,
      responses: {
        200: z.custom<typeof profitTargets.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
