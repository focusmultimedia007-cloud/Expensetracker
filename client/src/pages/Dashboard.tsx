import { useState } from "react";
import { format } from "date-fns";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  CreditCard, 
  Calendar,
  Wallet,
  Activity
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from "recharts";
import { useDailySales, useDailyExpenses, useFixedExpenses, useProfitTarget } from "@/hooks/use-restaurant-data";
import { Layout } from "@/components/Layout";
import { MonthSelector } from "@/components/MonthSelector";
import { DashboardCard } from "@/components/DashboardCard";
import { Skeleton } from "@/components/ui/skeleton";

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const monthStr = format(currentMonth, "yyyy-MM");
  const todayStr = format(new Date(), "yyyy-MM-dd");

  const { data: sales, isLoading: salesLoading } = useDailySales(monthStr);
  const { data: expenses, isLoading: expensesLoading } = useDailyExpenses(monthStr);
  const { data: fixedExpenses, isLoading: fixedLoading } = useFixedExpenses(monthStr);
  const { data: profitTarget, isLoading: targetLoading } = useProfitTarget();

  if (salesLoading || expensesLoading || fixedLoading || targetLoading) {
    return <DashboardSkeleton />;
  }

  // --- Calculations ---

  // 1. Fixed Expenses
  const totalFixed = fixedExpenses?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
  const fixedPerDay = Math.round(totalFixed / 30);

  // 2. Today's Data
  const todaySale = sales?.find(s => s.date === todayStr);
  const totalTodaySale = (todaySale?.cashSale || 0) + (todaySale?.onlineSale || 0);
  
  const todayExpenses = expenses?.filter(e => e.date === todayStr) || [];
  const totalTodayExpense = todayExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  
  const todayProfit = totalTodaySale - totalTodayExpense - fixedPerDay;

  // 3. Monthly Data
  const monthlyTotalSale = sales?.reduce((acc, curr) => acc + curr.cashSale + curr.onlineSale, 0) || 0;
  const monthlyTotalExpense = expenses?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
  
  // We approximate monthly fixed based on days passed or just subtract full fixed?
  // User req: "Daily Profit = Total Sale – Daily Expense – Fixed Per Day"
  // So Monthly Profit = Sum(Daily Profit) = Monthly Sale - Monthly Variable Expense - (Days * FixedPerDay)
  // Let's use simple logic: Monthly Profit = Total Sales - Total Variable Expenses - Total Fixed Expenses
  const monthlyProfit = monthlyTotalSale - monthlyTotalExpense - totalFixed;

  // 4. Target Calculation
  // Required Sale = (Total Fixed + Target Profit) / (1 - Food Cost %)
  let requiredSale = 0;
  if (profitTarget) {
    const foodCostDecimal = profitTarget.foodCostPercentage / 100;
    const denominator = 1 - foodCostDecimal;
    if (denominator > 0) {
      requiredSale = Math.round((totalFixed + profitTarget.targetProfit) / denominator);
    }
  }

  // 5. Chart Data
  // Pie Chart: Category expenses
  const expensesByCategory = expenses?.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>) || {};

  const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));

  // Bar Chart: Daily Profit
  // Map all days in month that have data
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const barData = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateStr = `${monthStr}-${String(day).padStart(2, '0')}`;
    
    const daySale = sales?.find(s => s.date === dateStr);
    const totalSale = (daySale?.cashSale || 0) + (daySale?.onlineSale || 0);
    
    const dayExpenses = expenses?.filter(e => e.date === dateStr) || [];
    const totalExpense = dayExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    
    const profit = totalSale - totalExpense - fixedPerDay;
    
    return {
      day: String(day),
      profit: profit,
    };
  });

  return (
    <Layout 
      fullWidth 
      header={
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-display font-bold text-primary">Dashboard</h2>
            <p className="text-slate-500">Overview for {format(currentMonth, "MMMM yyyy")}</p>
          </div>
          <MonthSelector currentMonth={currentMonth} onMonthChange={setCurrentMonth} />
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <DashboardCard 
          title="Today's Sale" 
          value={`₹${totalTodaySale.toLocaleString()}`} 
          icon={DollarSign}
          color="success"
        />
        <DashboardCard 
          title="Today's Expense" 
          value={`₹${totalTodayExpense.toLocaleString()}`} 
          icon={CreditCard}
          color="destructive"
        />
        <DashboardCard 
          title="Today's Profit" 
          value={`₹${todayProfit.toLocaleString()}`} 
          icon={todayProfit >= 0 ? TrendingUp : TrendingDown}
          color={todayProfit >= 0 ? "success" : "destructive"}
          description={`Including fixed: ₹${fixedPerDay}/day`}
        />
        <DashboardCard 
          title="Required Monthly Sale" 
          value={`₹${requiredSale.toLocaleString()}`} 
          icon={Target}
          color="warning"
          description={`To hit ₹${profitTarget?.targetProfit || 0} profit`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <DashboardCard 
          title="Monthly Sales" 
          value={`₹${monthlyTotalSale.toLocaleString()}`} 
          icon={Wallet}
          className="bg-slate-50/50"
        />
        <DashboardCard 
          title="Monthly Expenses" 
          value={`₹${(monthlyTotalExpense + totalFixed).toLocaleString()}`} 
          icon={Activity}
          className="bg-slate-50/50"
          description={`Fixed: ₹${totalFixed} + Var: ₹${monthlyTotalExpense}`}
        />
        <DashboardCard 
          title="Monthly Profit" 
          value={`₹${monthlyProfit.toLocaleString()}`} 
          icon={monthlyProfit >= 0 ? TrendingUp : TrendingDown}
          color={monthlyProfit >= 0 ? "success" : "destructive"}
          className="lg:col-span-2"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Daily Profit Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Daily Profit Trend
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar 
                  dataKey="profit" 
                  radius={[4, 4, 0, 0]}
                >
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Expense Breakdown
          </h3>
          <div className="h-80 w-full">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                No expense data this month
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function DashboardSkeleton() {
  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-40 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Skeleton className="h-96 lg:col-span-2 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    </Layout>
  );
}
