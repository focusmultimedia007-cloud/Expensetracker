import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Daily Sales
  app.get(api.dailySales.list.path, async (req, res) => {
    const month = req.query.month as string | undefined;
    const sales = await storage.getDailySales(month);
    res.json(sales);
  });

  app.post(api.dailySales.createOrUpdate.path, async (req, res) => {
    try {
      const input = api.dailySales.createOrUpdate.input.parse(req.body);
      const sale = await storage.upsertDailySale(input);
      res.json(sale);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // Fixed Expenses
  app.get(api.fixedExpenses.list.path, async (req, res) => {
    const month = req.query.month as string | undefined;
    const expenses = await storage.getFixedExpenses(month);
    res.json(expenses);
  });

  app.post(api.fixedExpenses.create.path, async (req, res) => {
    try {
      const input = api.fixedExpenses.create.input.parse(req.body);
      const expense = await storage.createFixedExpense(input);
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.delete(api.fixedExpenses.delete.path, async (req, res) => {
    await storage.deleteFixedExpense(Number(req.params.id));
    res.status(204).end();
  });

  // Daily Expenses
  app.get(api.dailyExpenses.list.path, async (req, res) => {
    const month = req.query.month as string | undefined;
    const expenses = await storage.getDailyExpenses(month);
    res.json(expenses);
  });

  app.post(api.dailyExpenses.create.path, async (req, res) => {
    try {
      const input = api.dailyExpenses.create.input.parse(req.body);
      const expense = await storage.createDailyExpense(input);
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.patch(api.dailyExpenses.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.dailyExpenses.update.input.parse(req.body);
      const expense = await storage.updateDailyExpense(id, input);
      res.json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(404).json({ message: "Expense not found" });
    }
  });

  app.delete(api.dailyExpenses.delete.path, async (req, res) => {
    await storage.deleteDailyExpense(Number(req.params.id));
    res.status(204).end();
  });

  // Profit Targets
  app.get(api.profitTargets.get.path, async (req, res) => {
    const target = await storage.getProfitTarget();
    res.json(target);
  });

  app.post(api.profitTargets.createOrUpdate.path, async (req, res) => {
    try {
      const input = api.profitTargets.createOrUpdate.input.parse(req.body);
      const target = await storage.upsertProfitTarget(input);
      res.json(target);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // Seed DB with some realistic restaurant data 
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const existingTargets = await storage.getProfitTarget();
  if (!existingTargets) {
    await storage.upsertProfitTarget({
      targetProfit: 50000,
      foodCostPercentage: 35,
      workingDays: 30
    });
  }

  const existingFixed = await storage.getFixedExpenses(currentMonth);
  if (existingFixed.length === 0) {
    await storage.createFixedExpense({ month: currentMonth, type: "Rent", name: "Shop Rent", amount: 20000 });
    await storage.createFixedExpense({ month: currentMonth, type: "Salary", name: "Chef Ali", amount: 15000 });
    await storage.createFixedExpense({ month: currentMonth, type: "Salary", name: "Waiter Sam", amount: 8000 });
    await storage.createFixedExpense({ month: currentMonth, type: "Other", name: "Electricity", amount: 4000 });
  }

  const existingSales = await storage.getDailySales(currentMonth);
  if (existingSales.length === 0) {
    // Generate data for the last 5 days
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      
      await storage.upsertDailySale({
        date: dateStr,
        cashSale: Math.floor(Math.random() * 2000) + 1000,
        onlineSale: Math.floor(Math.random() * 1500) + 500
      });

      await storage.createDailyExpense({
        date: dateStr,
        category: "Chicken",
        item: "Raw chicken 10kg",
        amount: Math.floor(Math.random() * 1000) + 500
      });
      await storage.createDailyExpense({
        date: dateStr,
        category: "Veg",
        item: "Onions & Tomatoes",
        amount: Math.floor(Math.random() * 400) + 100
      });
    }
  }
}
