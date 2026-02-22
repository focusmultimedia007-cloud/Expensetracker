import { useState, useMemo } from "react";
import { format, isWithinInterval, parseISO } from "date-fns";
import { Plus, Trash2, Loader2, Receipt, Filter, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDailyExpenses, useCreateDailyExpense, useDeleteDailyExpense } from "@/hooks/use-restaurant-data";
import { insertDailyExpenseSchema } from "@shared/schema";
import { Layout } from "@/components/Layout";
import { MonthSelector } from "@/components/MonthSelector";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Card } from "@/components/ui/card";

const CATEGORIES = ["Chicken", "Veg", "Grocery", "Gas", "Koyla", "Mutton", "Kabab", "Masala", "Staff Food", "Cleaning", "Maintenance", "Other"];

export default function DailyExpenses() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const monthStr = format(currentMonth, "yyyy-MM");
  
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const { data: expenses, isLoading } = useDailyExpenses(monthStr);
  const deleteMutation = useDeleteDailyExpense();
  const { toast } = useToast();

  const filteredExpenses = useMemo(() => {
    if (!expenses) return [];
    return expenses.filter(expense => {
      const matchesCategory = filterCategory === "all" || expense.category === filterCategory;
      
      let matchesDate = true;
      if (startDate && endDate) {
        const expenseDate = parseISO(expense.date);
        matchesDate = isWithinInterval(expenseDate, {
          start: parseISO(startDate),
          end: parseISO(endDate)
        });
      } else if (startDate) {
        matchesDate = expense.date >= startDate;
      } else if (endDate) {
        matchesDate = expense.date <= endDate;
      }

      return matchesCategory && matchesDate;
    });
  }, [expenses, filterCategory, startDate, endDate]);

  const totalAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredExpenses]);

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => toast({ title: "Deleted", description: "Expense removed successfully" }),
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to delete" }),
    });
  };

  const clearFilters = () => {
    setFilterCategory("all");
    setStartDate("");
    setEndDate("");
  };

  return (
    <Layout
      header={
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-display font-bold text-primary">Daily Expenses</h2>
            <p className="text-slate-500">Track costs for {format(currentMonth, "MMMM yyyy")}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <MonthSelector currentMonth={currentMonth} onMonthChange={setCurrentMonth} />
            <ExpenseDialog />
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <Card className="p-4 bg-slate-50/50 border-slate-200">
          <div className="flex flex-col lg:flex-row lg:items-end gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</label>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="bg-white rounded-xl border-slate-200 shadow-sm">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">All Categories</SelectItem>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">From Date</label>
                <Input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-white rounded-xl border-slate-200 shadow-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">To Date</label>
                <Input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-white rounded-xl border-slate-200 shadow-sm"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                onClick={clearFilters}
                className="rounded-xl border-slate-200 hover:bg-white hover:text-destructive shrink-0"
                title="Clear Filters"
              >
                <X className="w-4 h-4" />
              </Button>
              <div className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl shadow-md min-w-[160px] text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 leading-none mb-1">Total Spent</p>
                <p className="text-xl font-display font-bold leading-none">₹{totalAmount.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Item Name</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary/50" />
                  </TableCell>
                </TableRow>
              ) : filteredExpenses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <EmptyState 
                      icon={Receipt} 
                      title="No matching expenses" 
                      description={expenses?.length === 0 ? "Track daily costs here." : "Adjust filters to see other records."} 
                    />
                  </TableCell>
                </TableRow>
              ) : (
                filteredExpenses.map((expense) => (
                  <TableRow key={expense.id} className="hover:bg-slate-50 transition-colors group">
                    <TableCell className="font-mono text-slate-600">{expense.date}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        {expense.category}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{expense.item}</TableCell>
                    <TableCell className="text-right font-medium text-rose-600">
                      ₹{expense.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-2xl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Expense?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete {expense.item}? This cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => handleDelete(expense.id)}
                              className="bg-rose-600 hover:bg-rose-700 rounded-xl"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}

const formSchema = insertDailyExpenseSchema.extend({
  amount: z.coerce.number().min(1, "Amount must be greater than 0"),
});

function ExpenseDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const mutation = useCreateDailyExpense();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: format(new Date(), "yyyy-MM-dd"),
      category: "",
      item: "",
      amount: 0,
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    mutation.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
        toast({ title: "Success", description: "Expense added" });
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-primary text-primary-foreground shadow-md hover:shadow-lg hover:bg-primary/90 transition-all">
          <Plus className="w-4 h-4" /> Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>Add Daily Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Date</label>
            <Input 
              type="date" 
              className="rounded-xl border-slate-200"
              {...form.register("date")} 
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Category</label>
            <Select onValueChange={(val) => form.setValue("category", val)}>
              <SelectTrigger className="rounded-xl border-slate-200">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.category && (
              <p className="text-xs text-rose-500">{form.formState.errors.category.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Item Name</label>
            <Input 
              placeholder="e.g. Tomatoes" 
              className="rounded-xl border-slate-200"
              {...form.register("item")} 
            />
            {form.formState.errors.item && (
              <p className="text-xs text-rose-500">{form.formState.errors.item.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Amount</label>
            <Input 
              type="number" 
              placeholder="0.00"
              className="rounded-xl border-slate-200"
              {...form.register("amount")} 
            />
          </div>

          <Button 
            type="submit" 
            className="w-full mt-4 rounded-xl"
            disabled={mutation.isPending}
          >
            {mutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save Expense
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
