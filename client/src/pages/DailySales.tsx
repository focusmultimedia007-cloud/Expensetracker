import { useState } from "react";
import { format } from "date-fns";
import { Plus, Save, Loader2, DollarSign } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDailySales, useCreateOrUpdateDailySale } from "@/hooks/use-restaurant-data";
import { insertDailySaleSchema } from "@shared/schema";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { useToast } from "@/hooks/use-toast";

export default function DailySales() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const monthStr = format(currentMonth, "yyyy-MM");
  
  const { data: sales, isLoading } = useDailySales(monthStr);

  return (
    <Layout
      header={
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-display font-bold text-primary">Daily Sales</h2>
            <p className="text-slate-500">Track revenue for {format(currentMonth, "MMMM yyyy")}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <MonthSelector currentMonth={currentMonth} onMonthChange={setCurrentMonth} />
            <SaleDialog currentMonth={currentMonth} />
          </div>
        </div>
      }
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Cash Sale</TableHead>
              <TableHead className="text-right">Online Sale</TableHead>
              <TableHead className="text-right font-bold text-primary">Total Sale</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary/50" />
                </TableCell>
              </TableRow>
            ) : sales?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <EmptyState 
                    icon={DollarSign} 
                    title="No sales recorded" 
                    description="Start tracking your daily revenue." 
                  />
                </TableCell>
              </TableRow>
            ) : (
              sales?.map((sale) => (
                <TableRow key={sale.id} className="hover:bg-slate-50 transition-colors">
                  <TableCell className="font-medium font-mono text-slate-600">
                    {sale.date}
                  </TableCell>
                  <TableCell className="text-right text-slate-600">
                    ₹{sale.cashSale.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right text-slate-600">
                    ₹{sale.onlineSale.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right font-bold text-emerald-600">
                    ₹{(sale.cashSale + sale.onlineSale).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <SaleDialog saleToEdit={sale} currentMonth={currentMonth} />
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

// Reuse schema but enforce coercion for numbers from inputs
const formSchema = insertDailySaleSchema.extend({
  cashSale: z.coerce.number().min(0),
  onlineSale: z.coerce.number().min(0),
});

function SaleDialog({ saleToEdit, currentMonth }: { saleToEdit?: any, currentMonth: Date }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const mutation = useCreateOrUpdateDailySale();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: saleToEdit?.date || format(new Date(), "yyyy-MM-dd"),
      cashSale: saleToEdit?.cashSale || 0,
      onlineSale: saleToEdit?.onlineSale || 0,
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    mutation.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        toast({ title: "Success", description: "Sale record saved successfully" });
        if (!saleToEdit) form.reset();
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {saleToEdit ? (
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/5">
            Edit
          </Button>
        ) : (
          <Button className="gap-2 bg-primary text-primary-foreground shadow-md hover:shadow-lg hover:bg-primary/90 transition-all">
            <Plus className="w-4 h-4" /> Add Sale
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>{saleToEdit ? "Edit Sale" : "New Daily Sale"}</DialogTitle>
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600">Cash Sale</label>
              <Input 
                type="number" 
                placeholder="0"
                className="rounded-xl border-slate-200"
                {...form.register("cashSale")} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600">Online Sale</label>
              <Input 
                type="number" 
                placeholder="0"
                className="rounded-xl border-slate-200"
                {...form.register("onlineSale")} 
              />
            </div>
          </div>
          <Button 
            type="submit" 
            className="w-full mt-4 rounded-xl"
            disabled={mutation.isPending}
          >
            {mutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {saleToEdit ? "Update Sale" : "Save Sale"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
