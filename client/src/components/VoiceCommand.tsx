import { useState, useEffect, useCallback } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCreateDailyExpense } from "@/hooks/use-restaurant-data";
import { format } from "date-fns";

const CATEGORIES = ["Chicken", "Veg", "Grocery", "Gas", "Koyla", "Mutton", "Kabab", "Masala", "Staff Food", "Cleaning", "Maintenance", "Other"];

export function VoiceCommand() {
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();
  const createExpense = useCreateDailyExpense();

  const speak = (text: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const utterance = new window.SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const processCommand = useCallback(async (transcript: string) => {
    const lowercase = transcript.toLowerCase();
    
    // Pattern: "add expense [amount] for [category]"
    // Support more natural phrasing: "add 500 for chicken", "expense 200 veg"
    const match = lowercase.match(/(?:add expense|expense|add) (\d+)(?: for | )(.+)/i) || 
                  lowercase.match(/(\d+)(?: for | )(.+)/i);
    
    if (match) {
      const amount = parseInt(match[1]);
      let spokenCategory = match[2].trim().replace(/[.,!?;:]/g, '');
      
      console.log("Parsed Amount:", amount, "Spoken Category:", spokenCategory);
      
      // Find closest matching category
      const category = CATEGORIES.find(c => 
        spokenCategory.toLowerCase().includes(c.toLowerCase()) || 
        c.toLowerCase().includes(spokenCategory.toLowerCase())
      ) || "Other";

      try {
        await createExpense.mutateAsync({
          date: format(new Date(), "yyyy-MM-dd"),
          category,
          item: spokenCategory,
          amount
        });
        
        const feedback = `Expense of ${amount} for ${category} added successfully`;
        toast({ title: "Voice Success", description: feedback });
        speak(feedback);
      } catch (error) {
        speak("Failed to add expense. Please try again.");
      }
    } else {
      speak("I didn't understand that. Please say something like: add expense 500 for vegetables");
    }
  }, [createExpense, toast]);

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