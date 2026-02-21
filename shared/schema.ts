import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const dailySales = pgTable("daily_sales", {
  id: serial("id").primaryKey(),
  date: text("date").notNull().unique(), // Format: YYYY-MM-DD
  cashSale: integer("cash_sale").notNull().default(0),
  onlineSale: integer("online_sale").notNull().default(0),
});

export const fixedExpenses = pgTable("fixed_expenses", {
  id: serial("id").primaryKey(),
  month: text("month").notNull(), // Format: YYYY-MM
  type: text("type").notNull(), // Rent, Salary, Other
  name: text("name").notNull(),
  amount: integer("amount").notNull().default(0),
});

export const dailyExpenses = pgTable("daily_expenses", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(), // Format: YYYY-MM-DD
  category: text("category").notNull(), // Chicken, Veg, Grocery, etc.
  item: text("item").notNull(),
  amount: integer("amount").notNull().default(0),
});

export const profitTargets = pgTable("profit_targets", {
  id: serial("id").primaryKey(),
  targetProfit: integer("target_profit").notNull().default(0),
  foodCostPercentage: integer("food_cost_percentage").notNull().default(0),
  workingDays: integer("working_days").notNull().default(30),
});

export const insertDailySaleSchema = createInsertSchema(dailySales).omit({ id: true });
export const insertFixedExpenseSchema = createInsertSchema(fixedExpenses).omit({ id: true });
export const insertDailyExpenseSchema = createInsertSchema(dailyExpenses).omit({ id: true });
export const insertProfitTargetSchema = createInsertSchema(profitTargets).omit({ id: true });

export type DailySale = typeof dailySales.$inferSelect;
export type InsertDailySale = z.infer<typeof insertDailySaleSchema>;

export type FixedExpense = typeof fixedExpenses.$inferSelect;
export type InsertFixedExpense = z.infer<typeof insertFixedExpenseSchema>;

export type DailyExpense = typeof dailyExpenses.$inferSelect;
export type InsertDailyExpense = z.infer<typeof insertDailyExpenseSchema>;

export type ProfitTarget = typeof profitTargets.$inferSelect;
export type InsertProfitTarget = z.infer<typeof insertProfitTargetSchema>;
