import { useState, useEffect, useCallback } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  useCreateDailyExpense, 
  useCreateOrUpdateDailySale, 
  useDailyExpenses,
  useDeleteDailyExpense,
  useUpdateDailyExpense
} from "@/hooks/use-restaurant-data";
import { format, subDays, startOfYesterday, startOfWeek, setDate, setMonth } from "date-fns";

const CATEGORIES = ["Chicken", "Veg", "Grocery", "Gas", "Koyla", "Mutton", "Kabab", "Masala", "Staff Food", "Cleaning", "Maintenance", "Other"];

export function VoiceCommand() {
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();
  const createExpense = useCreateDailyExpense();
  const createSale = useCreateOrUpdateDailySale();
  const deleteExpense = useDeleteDailyExpense();
  const updateExpense = useUpdateDailyExpense();
  
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const monthStr = format(new Date(), "yyyy-MM");
  const { data: expenses } = useDailyExpenses(monthStr);

  const speak = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const utterance = new window.SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const parseDateFromText = (text: string): Date => {
    const lowercase = text.toLowerCase();
    const now = new Date();

    if (lowercase.includes("yesterday") || lowercase.includes("kal")) {
      return startOfYesterday();
    }

    if (lowercase.includes("last friday")) {
      const day = now.getDay();
      const diff = (day <= 5) ? (day + 2) : (day - 5);
      return subDays(now, diff);
    }

    // Match "10th February" or "February 10th" or "10 February"
    const dateMatch = lowercase.match(/(\d+)(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december)/i) ||
                     lowercase.match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d+)/i);
    
    if (dateMatch) {
      const day = parseInt(dateMatch[1] || dateMatch[2]);
      const monthName = (dateMatch[2] || dateMatch[1]).toLowerCase();
      const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
      const month = months.indexOf(monthName);
      let targetDate = setMonth(now, month);
      targetDate = setDate(targetDate, day);
      if (targetDate > now) targetDate = subDays(targetDate, 365); // Assume last year if future
      return targetDate;
    }

    // "Pichli das tareek" (last 10th)
    if (lowercase.includes("das tareek")) {
      let targetDate = setDate(now, 10);
      if (now.getDate() < 10) targetDate = subDays(targetDate, 30);
      return targetDate;
    }

    return now;
  };

  const processCommand = useCallback(async (transcript: string) => {
    const lowercase = transcript.toLowerCase();
    
    // 1. Date Recognition
    const targetDate = parseDateFromText(lowercase);
    const dateStr = format(targetDate, "yyyy-MM-dd");
    const dateReadable = lowercase.includes("yesterday") || lowercase.includes("kal") ? "yesterday" : format(targetDate, "do MMMM");
    
    // 2. Intent Recognition
    const isSale = lowercase.includes("sale") || lowercase.includes("bikri");
    const isDelete = lowercase.includes("delete") || lowercase.includes("hatao");
    const isLess = lowercase.includes("less") || lowercase.includes("kam karo") || lowercase.includes("minus");
    
    // 3. Smart Parsing - Extract Amount
    const amountMatch = lowercase.match(/(\d+)/);
    
    // 4. Validation
    if (!amountMatch && !isDelete) {
      speak("Please tell me the amount.");
      toast({ 
        variant: "destructive", 
        title: "Amount Required", 
        description: "I couldn't find an amount in your command." 
      });
      return;
    }

    const amount = amountMatch ? parseInt(amountMatch[1]) : 0;
    
    // Extract description (remaining words)
    let description = lowercase
      .replace(/add expense|expense|add|sale|bikri|delete|hatao|for|amount|is|less|kam karo|minus|yesterday|kal/g, "")
      .replace(/\d+(?:st|nd|rd|th)?/g, "")
      .replace(/january|february|march|april|may|june|july|august|september|october|november|december/g, "")
      .trim();

    if (isDelete) {
      const todayExpenses = expenses?.filter(e => e.date === dateStr) || [];
      const lastExpense = todayExpenses[todayExpenses.length - 1];
      
      if (lastExpense) {
        try {
          await deleteExpense.mutateAsync(lastExpense.id);
          const feedback = `Deleted last expense for ${dateReadable}: ${lastExpense.item} for ${lastExpense.amount}`;
          speak(feedback);
          toast({ title: "Deleted", description: feedback });
        } catch (error) {
          speak("Failed to delete.");
        }
      } else {
        speak(`No expenses found to delete for ${dateReadable}.`);
      }
      return;
    }

    if (isLess) {
      // Adjustment Logic
      const category = CATEGORIES.find(c => 
        description.includes(c.toLowerCase()) || c.toLowerCase().includes(description)
      ) || "Other";

      const targetExpense = expenses?.filter(e => e.date === dateStr && e.category === category)
        .sort((a, b) => b.id - a.id)[0];

      if (targetExpense) {
        try {
          const newAmount = Math.max(0, targetExpense.amount - amount);
          await updateExpense.mutateAsync({
            id: targetExpense.id,
            data: { amount: newAmount }
          });
          const feedback = `Updated ${category} expense to ${newAmount} for ${dateReadable}`;
          speak(feedback);
          toast({ title: "Adjustment Successful", description: feedback });
        } catch (error) {
          speak("Failed to update adjustment.");
        }
      } else {
        speak(`Item ${category} not found in ${dateReadable}'s list.`);
      }
      return;
    }

    if (isSale) {
      try {
        await createSale.mutateAsync({
          date: dateStr,
          cashSale: amount,
          onlineSale: 0
        });
        const feedback = `Sale of ${amount} added for ${dateReadable}`;
        speak(feedback);
        toast({ title: "Sale Added", description: feedback });
      } catch (error) {
        speak("Failed to add sale.");
      }
    } else {
      // Default: Expense
      const category = CATEGORIES.find(c => 
        description.includes(c.toLowerCase()) || c.toLowerCase().includes(description)
      ) || "Other";

      try {
        await createExpense.mutateAsync({
          date: dateStr,
          category,
          item: description || "Voice Entry",
          amount
        });
        
        const feedback = `Expense of ${amount} for ${category} added for ${dateReadable}`;
        speak(feedback);
        toast({ title: "Expense Added", description: feedback });
      } catch (error) {
        speak("Failed to add expense.");
      }
    }
  }, [createExpense, createSale, deleteExpense, updateExpense, expenses, toast]);

  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      toast({ 
        variant: "destructive", 
        title: "Not Supported", 
        description: "Your browser doesn't support voice commands." 
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      // speak("Listening for expense command"); // Removed redundant feedback
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      console.log("Voice Transcript:", transcript); // Added logging for debugging
      processCommand(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  return (
    <Button
      variant={isListening ? "destructive" : "secondary"}
      size="lg"
      className="w-full h-14 rounded-2xl shadow-lg flex items-center gap-3 transition-all active:scale-95"
      onClick={toggleListening}
    >
      {isListening ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="font-semibold">Listening...</span>
        </>
      ) : (
        <>
          <Mic className="w-5 h-5" />
          <span className="font-semibold">Voice Add</span>
        </>
      )}
    </Button>
  );
}