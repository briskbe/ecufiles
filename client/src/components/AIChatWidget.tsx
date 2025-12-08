import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, X, Send, Loader2, Bot, User } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const tuneBotTranslations: Record<string, {
  title: string;
  subtitle: string;
  greeting: string;
  greetingSubtext: string;
  placeholder: string;
  thinking: string;
  you: string;
  error: string;
}> = {
  en: { title: "TuneBot", subtitle: "AI Tuning Assistant", greeting: "Hi! I'm TuneBot", greetingSubtext: "Ask me anything about ECU tuning, chiptuning, or vehicle performance.", placeholder: "Ask about tuning...", thinking: "Thinking...", you: "You", error: "Sorry, I encountered an error. Please try again." },
  de: { title: "TuneBot", subtitle: "KI-Tuning-Assistent", greeting: "Hallo! Ich bin TuneBot", greetingSubtext: "Fragen Sie mich alles über ECU-Tuning, Chiptuning oder Fahrzeugleistung.", placeholder: "Fragen zum Tuning...", thinking: "Nachdenken...", you: "Sie", error: "Entschuldigung, ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut." },
  nl: { title: "TuneBot", subtitle: "AI Tuning Assistent", greeting: "Hallo! Ik ben TuneBot", greetingSubtext: "Vraag me alles over ECU-tuning, chiptuning of voertuigprestaties.", placeholder: "Vraag over tuning...", thinking: "Nadenken...", you: "Jij", error: "Sorry, er is een fout opgetreden. Probeer het opnieuw." },
  fr: { title: "TuneBot", subtitle: "Assistant IA de Tuning", greeting: "Bonjour! Je suis TuneBot", greetingSubtext: "Posez-moi des questions sur le tuning ECU, le chiptuning ou les performances du véhicule.", placeholder: "Posez une question...", thinking: "Réflexion...", you: "Vous", error: "Désolé, une erreur s'est produite. Veuillez réessayer." },
  tr: { title: "TuneBot", subtitle: "AI Tuning Asistanı", greeting: "Merhaba! Ben TuneBot", greetingSubtext: "ECU ayarı, chip tuning veya araç performansı hakkında her şeyi sorabilirsiniz.", placeholder: "Tuning hakkında sor...", thinking: "Düşünüyor...", you: "Siz", error: "Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin." },
  hr: { title: "TuneBot", subtitle: "AI Tuning Asistent", greeting: "Bok! Ja sam TuneBot", greetingSubtext: "Pitajte me bilo što o ECU tuningu, chiptuningu ili performansama vozila.", placeholder: "Pitajte o tuningu...", thinking: "Razmišljam...", you: "Vi", error: "Oprostite, dogodila se greška. Molimo pokušajte ponovo." },
  sr: { title: "TuneBot", subtitle: "AI Тунинг Асистент", greeting: "Здраво! Ја сам TuneBot", greetingSubtext: "Питајте ме било шта о ECU тунингу, чип тунингу или перформансама возила.", placeholder: "Питајте о тунингу...", thinking: "Размишљам...", you: "Ви", error: "Извините, дошло је до грешке. Молимо покушајте поново." },
};

export default function AIChatWidget() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const t = tuneBotTranslations[language] || tuneBotTranslations.en;

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = inputValue.trim();
    setInputValue("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          message: userMessage,
          conversationHistory: messages,
          language: language
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: t.error 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!user) return null;

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center hover:scale-110"
          data-testid="ai-chat-button"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {isOpen && (
        <Card className="fixed bottom-6 right-6 z-50 w-[380px] h-[500px] shadow-2xl flex flex-col animate-in slide-in-from-bottom-5 duration-300" data-testid="ai-chat-widget">
          <CardHeader className="pb-3 border-b flex flex-row items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">{t.title}</CardTitle>
                <p className="text-xs text-muted-foreground">{t.subtitle}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          
          <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
            <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  <Bot className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm font-medium mb-1">{t.greeting}</p>
                  <p className="text-xs">
                    {t.greetingSubtext}
                  </p>
                </div>
              )}
              
              <div className="space-y-4">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-br-sm"
                          : "bg-secondary text-secondary-foreground rounded-bl-sm"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        {msg.role === "assistant" ? (
                          <Bot className="h-3 w-3" />
                        ) : (
                          <User className="h-3 w-3" />
                        )}
                        <span className="text-xs font-medium">
                          {msg.role === "assistant" ? t.title : t.you}
                        </span>
                      </div>
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-secondary text-secondary-foreground rounded-2xl rounded-bl-sm px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm">{t.thinking}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            
            <div className="p-3 border-t shrink-0">
              <div className="flex gap-2">
                <Input
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={t.placeholder}
                  disabled={isLoading}
                  className="flex-1"
                  data-testid="ai-chat-input"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isLoading}
                  size="icon"
                  data-testid="ai-chat-send"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
