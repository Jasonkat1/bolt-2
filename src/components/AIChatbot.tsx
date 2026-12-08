import { useState, useRef, useEffect, memo, forwardRef, lazy, Suspense } from "react";
import { X, Send, Sparkles, User, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import doctorAvatar from "@/assets/doctor-avatar.webp";

const ReactMarkdown = lazy(() => import("react-markdown"));

type Message = {
  role: "user" | "assistant";
  content: string;
};

type AIChatbotProps = {
  initialOpen?: boolean;
  openSignal?: number;
};

const CHAT_URL = "/api/chat";

const STARTER_QUESTIONS = [
  { label: "🏋️ Recovery", text: "What peptides are best for muscle recovery and injury healing?" },
  { label: "⚡ Weight Loss", text: "Which peptides can help with fat loss and metabolic research?" },
  { label: "🧠 Focus", text: "What peptides improve cognitive function and mental clarity?" },
  { label: "😴 Sleep", text: "What's the best peptide for improving sleep quality?" },
  { label: "✨ Anti-Aging", text: "Which peptides are best for anti-aging and skin rejuvenation?" },
  { label: "🛡️ Immunity", text: "What peptides support immune system function?" },
];

async function streamChat({
  messages,
  onDelta,
  onDone,
  onError,
}: {
  messages: Message[];
  onDelta: (deltaText: string) => void;
  onDone: () => void;
  onError: (error: string) => void;
}) {
  try {
    const resp = await fetch(CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });

    if (!resp.ok) {
      const errorData = await resp.json().catch(() => ({}));
      onError(errorData.error || "Failed to get response");
      return;
    }

    if (!resp.body) {
      onError("No response body");
      return;
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let textBuffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      textBuffer += decoder.decode(value, { stream: true });

      let newlineIndex: number;
      while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
        let line = textBuffer.slice(0, newlineIndex);
        textBuffer = textBuffer.slice(newlineIndex + 1);

        if (line.endsWith("\r")) line = line.slice(0, -1);
        if (line.startsWith(":") || line.trim() === "") continue;
        if (!line.startsWith("data: ")) continue;

        const jsonStr = line.slice(6).trim();
        if (jsonStr === "[DONE]") break;

        try {
          const parsed = JSON.parse(jsonStr);
          const content = parsed.choices?.[0]?.delta?.content as string | undefined;
          if (content) onDelta(content);
        } catch {
          textBuffer = line + "\n" + textBuffer;
          break;
        }
      }
    }

    onDone();
  } catch (error) {
    onError(error instanceof Error ? error.message : "Connection failed");
  }
}

export const AIChatbot = memo(forwardRef<HTMLDivElement, AIChatbotProps>(function AIChatbot({ initialOpen = false, openSignal = 0 }, ref) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const closeChat = () => {
    setIsOpen(false);
    setMessages([]);
    setInput("");
    setIsLoading(false);
  };
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (openSignal > 0) setIsOpen(true);
  }, [openSignal]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const msgText = text || input.trim();
    if (!msgText || isLoading) return;

    const userMsg: Message = { role: "user", content: msgText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    let assistantContent = "";

    const updateAssistant = (chunk: string) => {
      assistantContent += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) =>
            i === prev.length - 1 ? { ...m, content: assistantContent } : m
          );
        }
        return [...prev, { role: "assistant", content: assistantContent }];
      });
    };

    await streamChat({
      messages: [...messages, userMsg],
      onDelta: updateAssistant,
      onDone: () => setIsLoading(false),
      onError: (error) => {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `Sorry, I encountered an error: ${error}` },
        ]);
        setIsLoading(false);
      },
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div ref={ref}>
      {/* Floating Close Button - only visible when chat is open */}
      {isOpen && (
        <button
          onClick={closeChat}
          className={cn(
            "fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full",
            "bg-primary text-primary-foreground shadow-lg",
            "hover:scale-105 transition-all duration-300 flex items-center justify-center"
          )}
          aria-label="Close consultant"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      {/* Hidden trigger for hero button */}
      <button
        className="hidden"
        aria-label="Open peptide consultant"
        onClick={() => setIsOpen(true)}
      />

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed inset-0 z-50 sm:inset-auto sm:bottom-24 sm:right-6 sm:w-[360px] sm:h-[480px] sm:max-h-[70vh] bg-card border-0 sm:border sm:border-border sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden sm:shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary/20 to-accent/10 border-b border-border px-4 py-3 sm:px-5 sm:py-4 cursor-pointer safe-top" onClick={closeChat}>
            <div className="flex items-center gap-3">
              <img src={doctorAvatar} alt="Dr. Amino" className="w-12 h-12 rounded-full object-cover ring-2 ring-primary/30" width={48} height={48} />
              <div className="flex-1">
                <h3 className="font-bold text-sm text-foreground tracking-wide">Dr. Amino</h3>
                <p className="text-xs text-muted-foreground">Peptide Specialist • Tell me your goals</p>
              </div>
              <X className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="flex gap-3 mb-2">
                  <img src={doctorAvatar} alt="Dr. Amino" className="w-9 h-9 rounded-full object-cover ring-2 ring-primary/30 flex-shrink-0 mt-0.5" width={36} height={36} />
                  <div className="bg-muted/50 rounded-xl rounded-tl-sm px-4 py-3 max-w-[85%]">
                    <p className="text-sm text-foreground">Welcome to Amino Fuel Labs! 😊 How can we help you today?</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex gap-2",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    {msg.role === "assistant" && (
                      <img src={doctorAvatar} alt="Dr. Amino" className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-1 ring-1 ring-primary/20" width={32} height={32} />
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm",
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/60 text-foreground"
                      )}
                    >
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm prose-invert max-w-none leading-relaxed [&>p]:my-3.5 [&>p]:leading-relaxed [&>ul]:my-3 [&>ol]:my-3 [&>li]:my-1 [&>h2]:mt-5 [&>h2]:mb-3 [&>h2]:text-sm [&>h2]:font-bold [&>h3]:mt-4 [&>h3]:mb-2 [&>h3]:text-sm [&>strong]:text-primary-foreground/90 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&>hr]:my-4 [&>hr]:border-border/30">
                          <Suspense fallback={<span>{msg.content}</span>}>
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </Suspense>
                        </div>
                      ) : (
                        msg.content
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div className="w-7 h-7 rounded-full bg-secondary/50 flex items-center justify-center flex-shrink-0 mt-1">
                        <User className="w-4 h-4 text-secondary-foreground" />
                      </div>
                    )}
                  </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
                  <div className="flex gap-2">
                    <img src={doctorAvatar} alt="Dr. Amino" className="w-8 h-8 rounded-full object-cover ring-1 ring-primary/20 animate-pulse" width={32} height={32} />
                    <div className="bg-muted/60 rounded-xl px-3.5 py-2.5">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce afl-chat-dot-1" />
                        <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce afl-chat-dot-2" />
                        <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce afl-chat-dot-3" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Input */}
          <div className="border-t border-border p-2.5 sm:p-3 bg-muted/20 safe-bottom">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Questions?"
                disabled={isLoading}
                className="flex-1 text-sm bg-background border border-input rounded-lg px-3 py-2.5 placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
              />
              <Button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading}
                size="icon"
                className="flex-shrink-0 rounded-lg h-10 w-10"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground text-center mt-2">
              For research purposes only • Not medical advice
            </p>
          </div>
        </div>
      )}
    </div>
  );
}));
