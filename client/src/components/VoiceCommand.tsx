import { useState, useEffect, useCallback } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  useCreateDailyExpense, 
  useCreateOrUpdateDailySale, 
  useDailyExpenses,
  useDeleteDailyExpense 
} from "@/hooks/use-restaurant-data";
import { format } from "date-fns";

const CATEGORIES = ["Chicken", "Veg", "Grocery", "Gas", "Koyla", "Mutton", "Kabab", "Masala", "Staff Food", "Cleaning", "Maintenance", "Other"];

export function VoiceCommand() {
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();
  const createExpense = useCreateDailyExpense();
  const createSale = useCreateOrUpdateDailySale();
  const deleteExpense = useDeleteDailyExpense();
  
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const monthStr = format(new Date(), "yyyy-MM");
  const { data: expenses } = useDailyExpenses(monthStr);

  const speak = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const utterance = new window.SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const processCommand = useCallback(async (transcript: string) => {
    const lowercase = transcript.toLowerCase();
    
    // 1. Intent Recognition
    const isSale = lowercase.includes("sale") || lowercase.includes("bikri");
    const isDelete = lowercase.includes("delete") || lowercase.includes("hatao");
    
    // 2. Smart Parsing - Extract Amount
    const amountMatch = lowercase.match(/(\d+)/);
    
    // 3. Validation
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
      .replace(/add expense|expense|add|sale|bikri|delete|hatao|for|amount|is/g, "")
      .replace(/\d+/g, "")
      .trim();

    if (isDelete) {
      // Find last entry for today
      const todayExpenses = expenses?.filter(e => e.date === todayStr) || [];
      const lastExpense = todayExpenses[todayExpenses.length - 1];
      
      if (lastExpense) {
        try {
          await deleteExpense.mutateAsync(lastExpense.id);
          const feedback = `Deleted last expense: ${lastExpense.item} for ${lastExpense.amount}`;
          speak(feedback);
          toast({ title: "Deleted", description: feedback });
        } catch (error) {
          speak("Failed to delete the entry.");
        }
      } else {
        speak("I couldn't find any expenses to delete for today.");
      }
      return;
    }

    if (isSale) {
      try {
        await createSale.mutateAsync({
          date: todayStr,
          cashSale: amount,
          onlineSale: 0
        });
        const feedback = `Sale of ${amount} added successfully`;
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
          date: todayStr,
          category,
          item: description || "Voice Entry",
          amount
        });
        
        const feedback = `Expense of ${amount} for ${category} added successfully`;
        speak(feedback);
        toast({ title: "Expense Added", description: feedback });
      } catch (error) {
        speak("Failed to add expense.");
      }
    }
  }, [createExpense, createSale, deleteExpense, expenses, todayStr, toast]);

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