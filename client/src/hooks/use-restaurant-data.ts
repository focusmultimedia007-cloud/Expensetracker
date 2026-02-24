import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { 
  type InsertDailySale, 
  type InsertFixedExpense, 
  type InsertDailyExpense, 
  type InsertProfitTarget,
  type DailySale,
  type FixedExpense,
  type DailyExpense,
  type ProfitTarget
} from "@shared/schema";

// --- DAILY SALES ---

export function useDailySales(month?: string) {
  return useQuery({
    queryKey: [api.dailySales.list.path, month],
    queryFn: async () => {
      const url = month 
        ? `${api.dailySales.list.path}?month=${month}`
        : api.dailySales.list.path;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch daily sales");
      return api.dailySales.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateOrUpdateDailySale() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertDailySale) => {
      const res = await fetch(api.dailySales.createOrUpdate.path, {
        method: api.dailySales.createOrUpdate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to save daily sale");
      return api.dailySales.createOrUpdate.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.dailySales.list.path] });
    },
  });
}

// --- FIXED EXPENSES ---

export function useFixedExpenses(month?: string) {
  return useQuery({
    queryKey: [api.fixedExpenses.list.path, month],
    queryFn: async () => {
      const url = month 
        ? `${api.fixedExpenses.list.path}?month=${month}`
        : api.fixedExpenses.list.path;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch fixed expenses");
      return api.fixedExpenses.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateFixedExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertFixedExpense) => {
      const res = await fetch(api.fixedExpenses.create.path, {
        method: api.fixedExpenses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create fixed expense");
      return api.fixedExpenses.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.fixedExpenses.list.path] });
    },
  });
}

export function useDeleteFixedExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.fixedExpenses.delete.path, { id });
      const res = await fetch(url, { 
        method: api.fixedExpenses.delete.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete fixed expense");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.fixedExpenses.list.path] });
    },
  });
}

// --- DAILY EXPENSES ---

export function useDailyExpenses(month?: string) {
  return useQuery({
    queryKey: [api.dailyExpenses.list.path, month],
    queryFn: async () => {
      const url = month 
        ? `${api.dailyExpenses.list.path}?month=${month}`
        : api.dailyExpenses.list.path;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch daily expenses");
      return api.dailyExpenses.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateDailyExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertDailyExpense) => {
      const res = await fetch(api.dailyExpenses.create.path, {
        method: api.dailyExpenses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create daily expense");
      return api.dailyExpenses.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.dailyExpenses.list.path] });
    },
  });
}

export function useUpdateDailyExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertDailyExpense> }) => {
      const url = buildUrl(api.dailyExpenses.update.path, { id });
      const res = await fetch(url, {
        method: api.dailyExpenses.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update daily expense");
      return api.dailyExpenses.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.dailyExpenses.list.path] });
    },
  });
}

export function useDeleteDailyExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.dailyExpenses.delete.path, { id });
      const res = await fetch(url, { 
        method: api.dailyExpenses.delete.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete daily expense");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.dailyExpenses.list.path] });
    },
  });
}

// --- PROFIT TARGETS ---

export function useProfitTarget() {
  return useQuery({
    queryKey: [api.profitTargets.get.path],
    queryFn: async () => {
      const res = await fetch(api.profitTargets.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch profit target");
      return api.profitTargets.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateProfitTarget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertProfitTarget) => {
      const res = await fetch(api.profitTargets.createOrUpdate.path, {
        method: api.profitTargets.createOrUpdate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update profit target");
      return api.profitTargets.createOrUpdate.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profitTargets.get.path] });
    },
  });
}
