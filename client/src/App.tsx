import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/Dashboard";
import DailySales from "@/pages/DailySales";
import DailyExpenses from "@/pages/DailyExpenses";
import FixedExpenses from "@/pages/FixedExpenses";
import ProfitTargetPage from "@/pages/ProfitTarget";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/sales" component={DailySales} />
      <Route path="/expenses" component={DailyExpenses} />
      <Route path="/fixed" component={FixedExpenses} />
      {/* Route 'profit' redirects to Dashboard as it's the main view for profit */}
      <Route path="/profit" component={Dashboard} /> 
      <Route path="/target" component={ProfitTargetPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
