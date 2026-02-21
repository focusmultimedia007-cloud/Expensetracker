import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  description?: string;
  className?: string;
  color?: "default" | "success" | "destructive" | "warning";
}

export function DashboardCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue, 
  description,
  className,
  color = "default"
}: DashboardCardProps) {
  
  const colorStyles = {
    default: "text-primary",
    success: "text-emerald-600",
    destructive: "text-rose-600",
    warning: "text-amber-600",
  };

  const bgStyles = {
    default: "bg-white",
    success: "bg-emerald-50 border-emerald-100",
    destructive: "bg-rose-50 border-rose-100",
    warning: "bg-amber-50 border-amber-100",
  };

  return (
    <div className={cn(
      "p-6 rounded-2xl border border-slate-100 shadow-sm transition-all duration-300 hover:shadow-md",
      bgStyles[color],
      className
    )}>
      <div className="flex justify-between items-start mb-4">
        <div className={cn("p-2.5 rounded-xl bg-white shadow-sm", colorStyles[color])}>
          <Icon className="w-6 h-6" strokeWidth={2.5} />
        </div>
        {trend && (
          <div className={cn(
            "text-xs font-bold px-2 py-1 rounded-full",
            trend === "up" ? "bg-emerald-100 text-emerald-700" : 
            trend === "down" ? "bg-rose-100 text-rose-700" : 
            "bg-slate-100 text-slate-700"
          )}>
            {trendValue}
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</h3>
        <p className={cn("text-3xl font-display font-bold tracking-tight", colorStyles[color])}>
          {value}
        </p>
        {description && (
          <p className="text-sm text-slate-400 mt-1">{description}</p>
        )}
      </div>
    </div>
  );
}
