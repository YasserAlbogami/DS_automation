"use client";

import React from "react";
import ReactMarkdown from "react-markdown";

import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  MessageSquare,
  Send,
  Bot,
  User,
  Loader2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { sendChatMessage } from "@/services/analysisService";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  reasoning_steps?: Array<{
    action: string;
    input: string;
    observation: string;
  }>;
}

interface LLMChatProps {
  sessionId: string | null;
  datasetName?: string;
}

export function LLMChat({ sessionId, datasetName }: LLMChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        textareaRef.current.scrollHeight + "px";
    }
  }, [input]);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    // Check if session exists
    if (!sessionId) {
      setError("No dataset session found. Please upload a dataset first.");
      return;
    }

    // Create user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      // Send question to AI Assistant endpoint
      const response = await sendChatMessage({
        sessionId: sessionId,
        question: userMessage.content,
      });

      if (response.success && response.data) {
        // Create assistant message from response
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            response.data.answer ||
            "I apologize, I couldn't generate a response.",
          timestamp: new Date(response.data.timestamp),
          reasoning_steps: response.data.reasoning_steps,
        };

        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        // Handle error response
        setError(response.error || "Failed to get response from AI assistant.");

        // If session expired, show helpful message
        if (
          response.error?.includes("expired") ||
          response.error?.includes("invalid")
        ) {
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content:
              "Your session has expired. Please upload your dataset again to continue chatting.",
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, errorMessage]);
        }
      }
    } catch (error: any) {
      console.error("[LLM Chat] Error:", error);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Card className="p-6">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-chart-2 to-chart-2/70 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-card-foreground">
              Chat with AI Assistant
            </h3>
            <p className="text-sm text-muted-foreground">
              Ask questions about your dataset
            </p>
          </div>
          <Badge variant="secondary" className="ml-auto gap-1">
            <Sparkles className="w-3 h-3" />
            AI Powered
          </Badge>
        </div>
      </div>

      <div className="space-y-4">
        {/* Error alert */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat messages */}
        <ScrollArea className="h-[400px] pr-4" ref={scrollRef}>
          <div className="space-y-4">
            <AnimatePresence>
              {messages.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center h-[350px] text-center space-y-4 px-6"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-chart-2/20 to-chart-2/5 flex items-center justify-center">
                    <Bot className="w-8 h-8 text-chart-2" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-card-foreground">
                      Chat with AI Assistant
                    </h4>
                    {!sessionId ? (
                      <p className="text-sm text-muted-foreground max-w-md">
                        Upload a dataset from the Dashboard to start chatting
                        with the AI Assistant.
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground max-w-md">
                        Ask me anything about your dataset. I can help with
                        insights, patterns, statistics, and recommendations.
                      </p>
                    )}
                  </div>
                  {!sessionId ? (
                    <Badge variant="outline" className="text-xs">
                      No active session
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">
                      {datasetName || "Dataset loaded"} • Session active
                    </Badge>
                  )}

                  {/* Privacy Notice - Shows always but emphasizes when no session */}
                  <Alert className="max-w-lg bg-muted/50 border-muted-foreground/20">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs text-muted-foreground text-left">
                      <strong className="text-foreground">
                        Privacy Notice:
                      </strong>{" "}
                      We don't store your raw datasets on our servers.
                      {!sessionId &&
                        " If you're viewing from Analysis History, please re-upload the dataset to enable chat."}
                    </AlertDescription>
                  </Alert>
                </motion.div>
              ) : (
                messages.map((message, index) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={cn(
                      "flex gap-3",
                      message.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    {message.role === "assistant" && (
                      <Avatar className="w-8 h-8 bg-gradient-to-br from-chart-2 to-chart-2/70 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-white" />
                      </Avatar>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-4 py-3",
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {message.role === "assistant" ? (
                        <div className="text-sm leading-relaxed prose prose-sm max-w-none dark:prose-invert">
                          <ReactMarkdown
                            components={{
                              // Custom styling for markdown elements
                              p: ({ children }) => (
                                <p className="mb-2 last:mb-0">{children}</p>
                              ),
                              strong: ({ children }) => (
                                <strong className="font-bold text-foreground">
                                  {children}
                                </strong>
                              ),
                              em: ({ children }) => (
                                <em className="italic">{children}</em>
                              ),
                              ul: ({ children }) => (
                                <ul className="list-disc list-inside mb-2 space-y-1">
                                  {children}
                                </ul>
                              ),
                              ol: ({ children }) => (
                                <ol className="list-decimal list-inside mb-2 space-y-1">
                                  {children}
                                </ol>
                              ),
                              li: ({ children }) => (
                                <li className="ml-2">{children}</li>
                              ),
                              code: ({ children }) => (
                                <code className="bg-background/50 px-1.5 py-0.5 rounded text-xs font-mono">
                                  {children}
                                </code>
                              ),
                              h1: ({ children }) => (
                                <h1 className="text-lg font-bold mb-2">
                                  {children}
                                </h1>
                              ),
                              h2: ({ children }) => (
                                <h2 className="text-base font-bold mb-2">
                                  {children}
                                </h2>
                              ),
                              h3: ({ children }) => (
                                <h3 className="text-sm font-bold mb-1">
                                  {children}
                                </h3>
                              ),
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {message.content}
                        </p>
                      )}
                      <span className="text-xs opacity-70 mt-1 block">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {message.role === "user" && (
                      <Avatar className="w-8 h-8 bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </Avatar>
                    )}
                  </motion.div>
                ))
              )}
            </AnimatePresence>

            {/* Loading indicator */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex gap-3"
                >
                  <Avatar className="w-8 h-8 bg-gradient-to-br from-chart-2 to-chart-2/70 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </Avatar>
                  <div className="bg-muted rounded-2xl px-4 py-3 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-chart-2" />
                    <span className="text-sm text-muted-foreground">
                      Thinking...
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>

        {/* Input area */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your data..."
              className="resize-none min-h-[60px] max-h-[120px] pr-12"
              disabled={isLoading}
            />
          </div>
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            size="lg"
            className="self-end bg-gradient-to-r from-primary to-chart-1 hover:from-primary/90 hover:to-chart-1/90"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
