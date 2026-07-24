"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Bot,
  Check,
  FileText,
  Maximize2,
  MessageCircle,
  Minimize2,
  Moon,
  Paperclip,
  RefreshCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  ThumbsDown,
  ThumbsUp,
  WandSparkles,
  X,
} from "lucide-react";

const suggestedQuestions = [
  {
    text: "How does AI detection work?",
    icon: Search,
  },
  {
    text: "What is AI masking?",
    icon: ShieldCheck,
  },
  {
    text: "How can I improve humanized content?",
    icon: WandSparkles,
  },
  {
    text: "What file types are supported?",
    icon: FileText,
  },
];

const followUpQuestions = [
  "How accurate is it?",
  "Can it detect ChatGPT?",
  "What about images?",
];

const starterMessages = [
  {
    id: 1,
    role: "assistant",
    content:
      "Hello! I’m the AI Tools Hub assistant. Ask me about AI detection, masking, humanizing, quizzes, supported files, or how to use the app.",
    time: "Now",
  },
];

function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getLocalAssistantResponse(message) {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("detection") ||
    normalized.includes("detect chatgpt")
  ) {
    return "AI detection examines patterns commonly found in AI-generated content, such as sentence structure, word choice, repetition, predictability, and visual or audio artifacts. It returns an estimated likelihood, not absolute proof.";
  }

  if (normalized.includes("accurate")) {
    return "AI detection results are estimates. They can produce false positives and false negatives, so you should use them as supporting information and review the content carefully.";
  }

  if (
    normalized.includes("masking") ||
    normalized.includes("mask")
  ) {
    return "AI masking changes recognizable AI-style patterns, such as repetitive transitions, overly formal wording, and predictable phrasing, while trying to preserve the original meaning.";
  }

  if (
    normalized.includes("humanizing") ||
    normalized.includes("humanized")
  ) {
    return "AI humanizing improves natural flow, tone, readability, and word choice. For better results, select the appropriate tone and review the rewritten text before using it.";
  }

  if (
    normalized.includes("file") ||
    normalized.includes("image") ||
    normalized.includes("audio")
  ) {
    return "The current interface supports text, common image formats, and common audio formats. Some document formats may still require text extraction, and video analysis is planned for a later version.";
  }

  if (normalized.includes("quiz")) {
    return "The quiz helps users practise identifying AI-generated and real content. It includes multiple-choice and AI-or-Real questions, progress tracking, scores, streaks, and milestones.";
  }

  if (
    normalized.includes("privacy") ||
    normalized.includes("stored") ||
    normalized.includes("secure")
  ) {
    return "Before deployment, the privacy policy should explain whether content is stored, temporarily processed, or sent to an external AI provider. API keys should only be stored on the server.";
  }

  return "I can help with AI detection, masking, humanizing, quizzes, supported files, privacy, and using the tools. Could you make your question a little more specific?";
}

function AssistantSticker() {
  return (
    <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
      <div className="absolute inset-5 rounded-full bg-cyan-200/70 blur-3xl dark:bg-teal-500/20" />

      <Sparkles className="absolute left-3 top-8 h-6 w-6 text-cyan-300" />
      <Sparkles className="absolute right-4 top-3 h-5 w-5 text-teal-300" />
      <Sparkles className="absolute bottom-7 right-1 h-4 w-4 text-cyan-300" />

      <div className="relative flex h-32 w-32 items-center justify-center rounded-[40px] border border-cyan-200 bg-gradient-to-br from-white via-cyan-50 to-teal-100 shadow-[0_20px_50px_rgba(13,148,136,0.2)] dark:border-teal-800 dark:from-slate-900 dark:via-teal-950 dark:to-slate-900">
        <div className="absolute top-3 h-5 w-2 rounded-full bg-teal-500" />
        <div className="absolute top-0 h-4 w-4 rounded-full bg-cyan-400 shadow-lg" />

        <div className="flex h-20 w-24 flex-col items-center justify-center rounded-[28px] border-4 border-white bg-gradient-to-br from-cyan-400 to-teal-600 text-white shadow-lg dark:border-slate-800">
          <div className="flex gap-5">
            <span className="h-3 w-3 rounded-full bg-white" />
            <span className="h-3 w-3 rounded-full bg-white" />
          </div>

          <div className="mt-3 h-2 w-9 rounded-full bg-white/90" />
        </div>

        <MessageCircle className="absolute -right-5 top-3 h-10 w-10 fill-cyan-300 text-cyan-300" />
      </div>
    </div>
  );
}

function SmallBotAvatar() {
  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <div className="absolute inset-1 rounded-full bg-cyan-200/60 blur-lg dark:bg-teal-500/20" />

      <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-600 text-white shadow-md">
        <Bot className="h-6 w-6" />
      </div>
    </div>
  );
}

export default function AssistantChatPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const [messages, setMessages] =
    useState(starterMessages);
  const [input, setInput] = useState("");
  const [isResponding, setIsResponding] =
    useState(false);

  const [copiedMessageId, setCopiedMessageId] =
    useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem(
      "ai-tools-theme"
    );

    if (savedTheme === "dark") {
      setDarkMode(true);
    }

    try {
      const savedMessages = localStorage.getItem(
        "ai-assistant-chat"
      );

      if (savedMessages) {
        const parsed = JSON.parse(savedMessages);

        if (
          Array.isArray(parsed) &&
          parsed.length > 0
        ) {
          setMessages(parsed);
        }
      }
    } catch {
      // Ignore invalid saved chat data.
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "ai-assistant-chat",
      JSON.stringify(messages)
    );

    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isResponding]);

  function toggleTheme() {
    setDarkMode((current) => {
      const nextMode = !current;

      localStorage.setItem(
        "ai-tools-theme",
        nextMode ? "dark" : "light"
      );

      return nextMode;
    });
  }

  function clearChat() {
    setMessages(starterMessages);
    setInput("");
    setCopiedMessageId(null);
    localStorage.removeItem("ai-assistant-chat");
  }

  async function sendMessage(messageText) {
    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || isResponding) {
      return;
    }

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: trimmedMessage,
      time: formatTime(),
    };

    setMessages((current) => [
      ...current,
      userMessage,
    ]);

    setInput("");
    setIsResponding(true);

    await new Promise((resolve) =>
      window.setTimeout(resolve, 700)
    );

    const assistantMessage = {
      id: Date.now() + 1,
      role: "assistant",
      content:
        getLocalAssistantResponse(trimmedMessage),
      time: formatTime(),
    };

    setMessages((current) => [
      ...current,
      assistantMessage,
    ]);

    setIsResponding(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  async function copyMessage(message) {
    try {
      await navigator.clipboard.writeText(
        message.content
      );

      setCopiedMessageId(message.id);

      window.setTimeout(() => {
        setCopiedMessageId(null);
      }, 1500);
    } catch {
      // Clipboard access may be unavailable.
    }
  }

  return (
    <div className={darkMode ? "dark" : ""}>
      <main className="min-h-screen bg-[#f7fafc] p-4 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 sm:p-6">
        <div
          className={`mx-auto flex min-h-[calc(100vh-3rem)] flex-col overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)] transition-all dark:border-slate-800 dark:bg-slate-900 ${
            isExpanded ? "max-w-none" : "max-w-6xl"
          }`}
        >
          {/* ================= HEADER ================= */}
          <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 px-4 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 sm:px-6">
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
              {/* Back button */}
              <Link
                href="/feedback"
                aria-label="Return to Feedback and FAQ"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-teal-600 shadow-sm transition hover:-translate-x-0.5 hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="h-6 w-6" />
              </Link>

              {/* Page title */}
              <div className="flex min-w-0 items-center justify-center gap-2">
                <h1 className="truncate text-xl font-bold tracking-tight sm:text-3xl">
                  <span className="text-teal-600 dark:text-teal-300">
                    AI
                  </span>{" "}
                  Assistant
                </h1>

                <Sparkles className="hidden h-5 w-5 shrink-0 text-teal-500 sm:block" />
              </div>

              {/* Header controls */}
              <div className="flex items-center gap-2">
                {/* Clear chat */}
                <button
                  type="button"
                  onClick={clearChat}
                  aria-label="Clear chat"
                  className="hidden h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-teal-600 shadow-sm transition hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 sm:flex"
                >
                  <RefreshCcw className="h-5 w-5" />
                </button>

                {/* Theme toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle colour theme"
                  className="flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-2.5 shadow-sm transition hover:border-teal-300 dark:border-slate-700 dark:bg-slate-800 sm:px-3"
                >
                  <Sun className="hidden h-4 w-4 text-amber-500 sm:block" />

                  <span
                    className={`relative h-6 w-11 rounded-full transition ${
                      darkMode
                        ? "bg-teal-600"
                        : "bg-slate-200"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
                        darkMode ? "left-6" : "left-1"
                      }`}
                    />
                  </span>

                  <Moon className="hidden h-4 w-4 text-slate-500 dark:text-teal-200 sm:block" />
                </button>

                {/* Expand */}
                <button
                  type="button"
                  onClick={() =>
                    setIsExpanded((current) => !current)
                  }
                  aria-label={
                    isExpanded
                      ? "Restore page width"
                      : "Expand page"
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-teal-600 shadow-sm transition hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  {isExpanded ? (
                    <Minimize2 className="h-5 w-5" />
                  ) : (
                    <Maximize2 className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile clear button */}
            <button
              type="button"
              onClick={clearChat}
              className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-500 dark:border-slate-700 dark:text-slate-300 sm:hidden"
            >
              <RefreshCcw className="h-4 w-4" />
              Clear chat
            </button>
          </header>

          {/* ================= CHAT CONTENT ================= */}
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-5 py-7 sm:px-8">
              {/* Welcome */}
              <section className="mx-auto max-w-4xl text-center">
                <AssistantSticker />

                <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  How can I help you today?
                </h2>

                <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-500 dark:text-slate-400">
                  Ask me anything about the AI tools,
                  their features, or how to get better
                  results.
                </p>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {suggestedQuestions.map((suggestion) => {
                    const Icon = suggestion.icon;

                    return (
                      <button
                        key={suggestion.text}
                        type="button"
                        onClick={() =>
                          sendMessage(suggestion.text)
                        }
                        disabled={isResponding}
                        className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left font-medium shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 hover:shadow-md disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                      >
                        <Icon className="h-5 w-5 shrink-0 text-teal-600" />
                        {suggestion.text}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Messages */}
              <section className="mx-auto mt-10 max-w-4xl space-y-6">
                {messages.map((message) => {
                  const isUser = message.role === "user";

                  return (
                    <div
                      key={message.id}
                      className={`flex items-end gap-3 ${
                        isUser
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      {!isUser && <SmallBotAvatar />}

                      <div
                        className={`max-w-[85%] sm:max-w-[72%] ${
                          isUser ? "text-right" : ""
                        }`}
                      >
                        <div
                          className={`rounded-[24px] px-5 py-4 text-left leading-7 shadow-sm ${
                            isUser
                              ? "rounded-br-md bg-gradient-to-r from-cyan-500 to-teal-600 text-white"
                              : "rounded-bl-md border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">
                            {message.content}
                          </p>
                        </div>

                        <div
                          className={`mt-2 flex items-center gap-2 text-xs text-slate-400 ${
                            isUser
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          <span>{message.time}</span>

                          {isUser && (
                            <Check className="h-3.5 w-3.5 text-teal-500" />
                          )}
                        </div>

                        {!isUser && (
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              aria-label="Helpful answer"
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition hover:border-teal-300 hover:text-teal-600 dark:border-slate-700 dark:bg-slate-800"
                            >
                              <ThumbsUp className="h-4 w-4" />
                            </button>

                            <button
                              type="button"
                              aria-label="Unhelpful answer"
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition hover:border-rose-300 hover:text-rose-500 dark:border-slate-700 dark:bg-slate-800"
                            >
                              <ThumbsDown className="h-4 w-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                copyMessage(message)
                              }
                              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-500 transition hover:border-teal-300 hover:text-teal-600 dark:border-slate-700 dark:bg-slate-800"
                            >
                              {copiedMessageId === message.id
                                ? "Copied"
                                : "Copy"}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {isResponding && (
                  <div className="flex items-end gap-3">
                    <SmallBotAvatar />

                    <div className="rounded-[22px] rounded-bl-md border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                      <div className="flex gap-1.5">
                        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-teal-500 [animation-delay:-0.3s]" />
                        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-teal-500 [animation-delay:-0.15s]" />
                        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-teal-500" />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </section>
            </div>

            {/* Follow-up questions */}
            <div className="border-t border-slate-200 bg-white px-5 pt-4 dark:border-slate-800 dark:bg-slate-900 sm:px-8">
              <div className="mx-auto flex max-w-4xl gap-2 overflow-x-auto pb-3">
                {followUpQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={isResponding}
                    onClick={() => sendMessage(question)}
                    className="shrink-0 rounded-xl border border-teal-200 bg-white px-4 py-2 text-sm font-medium text-teal-700 transition hover:bg-teal-50 disabled:opacity-50 dark:border-teal-800 dark:bg-slate-800 dark:text-teal-300"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            {/* Message input */}
            <div className="border-t border-slate-200 bg-white px-5 pb-5 pt-4 dark:border-slate-800 dark:bg-slate-900 sm:px-8">
              <form
                onSubmit={handleSubmit}
                className="mx-auto flex max-w-4xl items-end gap-3 rounded-[22px] border border-slate-200 bg-white p-3 shadow-[0_12px_35px_rgba(15,23,42,0.08)] focus-within:border-teal-400 focus-within:ring-4 focus-within:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus-within:ring-teal-900/40"
              >
                <button
                  type="button"
                  aria-label="Attach a file"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-teal-600 dark:hover:bg-slate-700"
                >
                  <Paperclip className="h-5 w-5" />
                </button>

                <textarea
                  value={input}
                  onChange={(event) =>
                    setInput(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey
                    ) {
                      event.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  rows={1}
                  placeholder="Ask anything..."
                  className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-1 py-2.5 leading-6 outline-none"
                />

                {input && (
                  <button
                    type="button"
                    aria-label="Clear message"
                    onClick={() => setInput("")}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={
                    isResponding || !input.trim()
                  }
                  aria-label="Send message"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-600 text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-600 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isResponding ? (
                    <Sparkles className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </button>
              </form>

              <p className="mt-3 text-center text-xs text-slate-400">
                AI responses may not always be 100%
                accurate. Verify important information.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}