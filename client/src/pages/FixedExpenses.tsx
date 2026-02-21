import { useState } from "react";
import { format } from "date-fns";
import { Plus, Trash2, Loader2, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useFixedExpenses, useCreateFixedExpense, useDeleteFixedExpense } from "@/hooks/use-restaurant-data";
import { insertFixedExpenseSchema } from "@shared/schema";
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

const FIXED_TYPES = ["Rent", "Salary", "Other"];

export default function FixedExpenses() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const monthStr = format(currentMonth, "yyyy-MM");
  
  const { data: expenses, isLoading } = useFixedExpenses(monthStr);
  const deleteMutation = useDeleteFixedExpense();
  const { toast } = useToast();

  const totalFixed = expenses?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
  const fixedPerDay = Math.round(totalFixed / 30);

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => toast({ title: "Deleted", description: "Fixed expense removed" }),
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to delete" }),
    });
  };

  return (
    <Layout
      header={
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-display font-bold text-primary">Fixed Expenses</h2>
            <p className="text-slate-500">Monthly overheads for {format(currentMonth, "MMMM yyyy")}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <MonthSelector currentMonth={currentMonth} onMonthChange={setCurrentMonth} />
            <FixedExpenseDialog currentMonth={currentMonth} />
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-primary text-primary-foreground p-6 rounded-2xl shadow-lg shadow-primary/20">
          <p className="text-primary-foreground/80 font-medium mb-1">Total Monthly Fixed</p>
          <h3 className="text-3xl font-display font-bold">${totalFixed.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-slate-500 font-medium mb-1">Fixed Per Day (Avg)</p>
          <h3 className="text-3xl font-display font-bold text-slate-800">${fixedPerDay.toLocaleString()}</h3>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead>Type</TableHead>
              <TableHead>Name / Staff</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary/50" />
                </TableCell>
              </TableRow>
            ) : expenses?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>
                  <EmptyState 
                    icon={Users} 
                    title="No fixed expenses" 
                    description="Add rent, salaries, or other recurring costs." 
                  />
                </TableCell>
              </TableRow>
            ) : (
              expenses?.map((expense) => (
                <TableRow key={expense.id} className="hover:bg-slate-50 transition-colors group">
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                      {expense.type}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium">{expense.name}</TableCell>
                  <TableCell className="text-right font-medium text-slate-700">
                    ${expense.amount.toLocaleString()}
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
                          <AlertDialogTitle>Delete Fixed Expense?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to remove {expense.name}?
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

const formSchema = insertFixedExpenseSchema.extend({
  amount: z.coerce.number().min(1),
});

function FixedExpenseDialog({ currentMonth }: { currentMonth: Date }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const mutation = useCreateFixedExpense();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      month: format(currentMonth, "yyyy-MM"),
      type: "Salary",
      name: "",
      amount: 0,
    },
  });

  // Update month hidden field when parent month changes
  if (form.getValues("month") !== format(currentMonth, "yyyy-MM")) {
    form.setValue("month", format(currentMonth, "yyyy-MM"));
  }

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    mutation.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset({ month: format(currentMonth, "yyyy-MM"), type: "Salary", name: "", amount: 0 });
        toast({ title: "Success", description: "Fixed expense added" });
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
          <Plus className="w-4 h-4" /> Add Fixed Cost
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>Add Fixed Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <Input type="hidden" {...form.register("month")} />
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Type</label>
            <Select 
              defaultValue="Salary" 
              onValueChange={(val) => form.setValue("type", val)}
            >
              <SelectTrigger className="rounded-xl border-slate-200">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {FIXED_TYPES.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Name / Description</label>
            <Input 
              placeholder="e.g. John Doe or Shop Rent" 
              className="rounded-xl border-slate-200"
              {...form.register("name")} 
            />
            {form.formState.errors.name && (
              <p className="text-xs text-rose-500">{form.formState.errors.name.message}</p>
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
            Save Fixed Expense
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
