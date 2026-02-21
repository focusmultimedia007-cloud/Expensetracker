import { useState } from "react";
import { format } from "date-fns";
import { Plus, Trash2, Loader2, Receipt } from "lucide-react";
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

const CATEGORIES = ["Chicken", "Veg", "Grocery", "Gas", "Koyla", "Mutton", "Kabab", "Masala", "Staff Food", "Cleaning", "Maintenance", "Other"];

export default function DailyExpenses() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const monthStr = format(currentMonth, "yyyy-MM");
  
  const { data: expenses, isLoading } = useDailyExpenses(monthStr);
  const deleteMutation = useDeleteDailyExpense();
  const { toast } = useToast();

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => toast({ title: "Deleted", description: "Expense removed successfully" }),
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to delete" }),
    });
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
            ) : expenses?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <EmptyState 
                    icon={Receipt} 
                    title="No expenses" 
                    description="Track daily costs here." 
                  />
                </TableCell>
              </TableRow>
            ) : (
              expenses?.map((expense) => (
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
