import { db } from "./db";
import {
  dailySales,
  fixedExpenses,
  dailyExpenses,
  profitTargets,
  type DailySale,
  type InsertDailySale,
  type FixedExpense,
  type InsertFixedExpense,
  type DailyExpense,
  type InsertDailyExpense,
  type ProfitTarget,
  type InsertProfitTarget
} from "@shared/schema";
import { eq, like } from "drizzle-orm";

export interface IStorage {
  // Daily Sales
  getDailySales(month?: string): Promise<DailySale[]>;
  upsertDailySale(sale: InsertDailySale): Promise<DailySale>;

  // Fixed Expenses
  getFixedExpenses(month?: string): Promise<FixedExpense[]>;
  createFixedExpense(expense: InsertFixedExpense): Promise<FixedExpense>;
  deleteFixedExpense(id: number): Promise<void>;

  // Daily Expenses
  getDailyExpenses(month?: string): Promise<DailyExpense[]>;
  createDailyExpense(expense: InsertDailyExpense): Promise<DailyExpense>;
  updateDailyExpense(id: number, data: Partial<InsertDailyExpense>): Promise<DailyExpense>;
  deleteDailyExpense(id: number): Promise<void>;

  // Profit Targets
  getProfitTarget(): Promise<ProfitTarget | null>;
  upsertProfitTarget(target: InsertProfitTarget): Promise<ProfitTarget>;
}

export class DatabaseStorage implements IStorage {
  async getDailySales(month?: string): Promise<DailySale[]> {
    if (month) {
      return await db.select().from(dailySales).where(
        like(dailySales.date, `${month}-%`)
      ).orderBy(dailySales.date);
    }
    return await db.select().from(dailySales).orderBy(dailySales.date);
  }

  async upsertDailySale(sale: InsertDailySale): Promise<DailySale> {
    const [existing] = await db.select().from(dailySales).where(eq(dailySales.date, sale.date));
    if (existing) {
      const [updated] = await db.update(dailySales)
        .set(sale)
        .where(eq(dailySales.id, existing.id))
        .returning();
      return updated;
    }
    const [inserted] = await db.insert(dailySales).values(sale).returning();
    return inserted;
  }

  async getFixedExpenses(month?: string): Promise<FixedExpense[]> {
    if (month) {
      return await db.select().from(fixedExpenses).where(eq(fixedExpenses.month, month));
    }
    return await db.select().from(fixedExpenses);
  }

  async createFixedExpense(expense: InsertFixedExpense): Promise<FixedExpense> {
    const [inserted] = await db.insert(fixedExpenses).values(expense).returning();
    return inserted;
  }

  async deleteFixedExpense(id: number): Promise<void> {
    await db.delete(fixedExpenses).where(eq(fixedExpenses.id, id));
  }

  async getDailyExpenses(month?: string): Promise<DailyExpense[]> {
    if (month) {
      return await db.select().from(dailyExpenses).where(
        like(dailyExpenses.date, `${month}-%`)
      ).orderBy(dailyExpenses.date);
    }
    return await db.select().from(dailyExpenses).orderBy(dailyExpenses.date);
  }

  async createDailyExpense(expense: InsertDailyExpense): Promise<DailyExpense> {
    const [inserted] = await db.insert(dailyExpenses).values(expense).returning();
    return inserted;
  }

  async updateDailyExpense(id: number, data: Partial<InsertDailyExpense>): Promise<DailyExpense> {
    const [updated] = await db.update(dailyExpenses)
      .set(data)
      .where(eq(dailyExpenses.id, id))
      .returning();
    if (!updated) throw new Error("Daily expense not found");
    return updated;
  }

  async deleteDailyExpense(id: number): Promise<void> {
    await db.delete(dailyExpenses).where(eq(dailyExpenses.id, id));
  }

  async getProfitTarget(): Promise<ProfitTarget | null> {
    const [target] = await db.select().from(profitTargets).limit(1);
    return target || null;
  }

  async upsertProfitTarget(target: InsertProfitTarget): Promise<ProfitTarget> {
    const [existing] = await db.select().from(profitTargets).limit(1);
    if (existing) {
      const [updated] = await db.update(profitTargets)
        .set(target)
        .where(eq(profitTargets.id, existing.id))
        .returning();
      return updated;
    }
    const [inserted] = await db.insert(profitTargets).values(target).returning();
    return inserted;
  }
}

export const storage = new DatabaseStorage();
