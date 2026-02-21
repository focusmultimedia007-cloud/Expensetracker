import { format, subMonths, addMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";

interface MonthSelectorProps {
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
}

export function MonthSelector({ currentMonth, onMonthChange }: MonthSelectorProps) {
  const handlePrev = () => onMonthChange(subMonths(currentMonth, 1));
  const handleNext = () => onMonthChange(addMonths(currentMonth, 1));

  return (
    <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-slate-200 p-1.5 w-full max-w-xs mx-auto md:mx-0">
      <button 
        onClick={handlePrev}
        className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      
      <div className="flex items-center space-x-2 font-display font-bold text-lg text-primary">
        <Calendar className="w-5 h-5 text-primary/70" />
        <span>{format(currentMonth, "MMMM yyyy")}</span>
      </div>

      <button 
        onClick={handleNext}
        className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
