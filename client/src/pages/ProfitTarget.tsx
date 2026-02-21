import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calculator, Target, Save, Loader2 } from "lucide-react";
import { useProfitTarget, useUpdateProfitTarget, useFixedExpenses } from "@/hooks/use-restaurant-data";
import { insertProfitTargetSchema } from "@shared/schema";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const formSchema = insertProfitTargetSchema.extend({
  targetProfit: z.coerce.number().min(0),
  foodCostPercentage: z.coerce.number().min(0).max(100),
  workingDays: z.coerce.number().min(1).max(31),
});

export default function ProfitTargetPage() {
  const { data: target, isLoading: targetLoading } = useProfitTarget();
  // We use current month to get fixed costs for estimation
  const currentMonthStr = format(new Date(), "yyyy-MM");
  const { data: fixedExpenses } = useFixedExpenses(currentMonthStr);
  
  const mutation = useUpdateProfitTarget();
  const { toast } = useToast();

  const totalFixed = fixedExpenses?.reduce((acc, curr) => acc + curr.amount, 0) || 0;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      targetProfit: 0,
      foodCostPercentage: 0,
      workingDays: 30,
    },
  });

  // Load data when fetched
  useEffect(() => {
    if (target) {
      form.reset({
        targetProfit: target.targetProfit,
        foodCostPercentage: target.foodCostPercentage,
        workingDays: target.workingDays,
      });
    }
  }, [target, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    mutation.mutate(data, {
      onSuccess: () => toast({ title: "Updated", description: "Profit targets updated" }),
      onError: (err) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  // Real-time calculation based on form values
  const values = form.watch();
  const foodCostDecimal = (values.foodCostPercentage || 0) / 100;
  const denominator = 1 - foodCostDecimal;
  let requiredSale = 0;
  
  if (denominator > 0) {
    requiredSale = Math.round((totalFixed + (values.targetProfit || 0)) / denominator);
  }

  const dailyRequiredSale = Math.round(requiredSale / (values.workingDays || 30));

  return (
    <Layout
      header={
        <div>
          <h2 className="text-3xl font-display font-bold text-primary">Target Calculator</h2>
          <p className="text-slate-500">Plan your profitability goals</p>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Input Form */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-primary mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Set Your Targets
          </h3>
          
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600">Desired Monthly Profit (₹)</label>
              <Input 
                type="number" 
                className="rounded-xl border-slate-200 text-lg"
                {...form.register("targetProfit")} 
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600">Food Cost Percentage (%)</label>
              <Input 
                type="number" 
                className="rounded-xl border-slate-200 text-lg"
                {...form.register("foodCostPercentage")} 
              />
              <p className="text-xs text-slate-400">Typical range: 25% - 35%</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-600">Working Days in Month</label>
              <Input 
                type="number" 
                className="rounded-xl border-slate-200 text-lg"
                {...form.register("workingDays")} 
              />
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 rounded-xl text-base"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Targets
            </Button>
          </form>
        </div>

        {/* Results Card */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl shadow-slate-900/20">
            <div className="flex items-center gap-3 mb-6 opacity-80">
              <Calculator className="w-6 h-6" />
              <span className="font-medium tracking-wide text-sm uppercase">Calculated Requirements</span>
            </div>
            
            <div className="space-y-8">
              <div>
                <p className="text-slate-400 text-sm mb-1">Required Monthly Sales</p>
                <div className="text-5xl font-display font-bold text-emerald-400">
                  ₹{requiredSale.toLocaleString()}
                </div>
              </div>
              
              <div className="h-px bg-slate-800 w-full" />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Daily Sales Target</p>
                  <div className="text-2xl font-bold text-white">
                    ₹{dailyRequiredSale.toLocaleString()}
                  </div>
                </div>
                <div>
                  <p className="text-slate-400 text-sm mb-1">Fixed Costs (This Month)</p>
                  <div className="text-2xl font-bold text-white">
                    ₹{totalFixed.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl">
            <h4 className="text-amber-800 font-bold mb-2">How this works</h4>
            <p className="text-amber-700/80 text-sm leading-relaxed">
              We calculate the required sales to cover both your fixed costs (₹{totalFixed}) and your target profit (₹{values.targetProfit}), factoring in your food cost margin ({(100 - (values.foodCostPercentage || 0))}%) to determine revenue needed.
            </p>
          </div>
        </div>

      </div>
    </Layout>
  );
}
