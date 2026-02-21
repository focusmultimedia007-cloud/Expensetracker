import { useLocation, Link } from "wouter";
import { LayoutDashboard, DollarSign, Receipt, Users, Target, PiggyBank } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/sales", icon: DollarSign, label: "Sales" },
    { href: "/expenses", icon: Receipt, label: "Expenses" },
    { href: "/fixed", icon: Users, label: "Fixed" },
    { href: "/profit", icon: PiggyBank, label: "Profit" },
    { href: "/target", icon: Target, label: "Target" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-5px_10px_rgba(0,0,0,0.02)] z-50 md:relative md:border-t-0 md:shadow-none md:bg-transparent">
      <div className="max-w-7xl mx-auto px-2">
        <div className="flex justify-between items-center md:flex-col md:space-y-4 md:items-start md:pt-8">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center p-3 md:flex-row md:justify-start md:w-full md:px-6 md:py-4 rounded-xl transition-all duration-200",
                  isActive 
                    ? "text-primary bg-primary/5 md:bg-white md:shadow-sm" 
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                )}
              >
                <item.icon 
                  className={cn(
                    "w-6 h-6 mb-1 md:mb-0 md:mr-3 transition-transform duration-200",
                    isActive ? "scale-110" : "scale-100"
                  )} 
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className={cn(
                  "text-[10px] md:text-base font-medium",
                  isActive ? "text-primary" : "text-slate-500"
                )}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
