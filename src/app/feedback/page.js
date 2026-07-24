"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Menu,
  MessageCircle,
  Moon,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  WandSparkles,
  X,
} from "lucide-react";

const navigationItems = [
  {
    title: "AI Detection",
    href: "/detect",
    icon: Search,
  },
  {
    title: "AI Masking",
    href: "/masking",
    icon: ShieldCheck,
  },
  {
    title: "AI Humanizing",
    href: "/humanize",
    icon: WandSparkles,
  },
  {
    title: "Quiz",
    href: "/quiz",
    icon: GraduationCap,
  },
  {
    title: "FAQ & Feedback",
    href: "/feedback",
    icon: MessageCircle,
  },
];

const faqItems = [
  {
    id: 1,
    question: "What is AI detection?",
    answer:
      "AI detection estimates whether text, images, or other content may have been created using artificial intelligence.",
  },
  {
    id: 2,
    question: "How accurate are the detection results?",
    answer:
      "Detection results are probability estimates. They should be used as supporting information rather than final proof.",
  },
  {
    id: 3,
    question: "Can I analyze images and audio?",
    answer:
      "The detection page currently supports text, image, and audio analysis. Video analysis is planned for a later version.",
  },
  {
    id: 4,
    question: "What is the difference between masking and humanizing?",
    answer:
      "Masking changes recognizable AI-style patterns, while humanizing focuses on improving natural flow, wording, and tone.",
  },
];

function FAQSticker() {
  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
      <div className="absolute inset-2 rounded-full bg-cyan-200/60 blur-xl dark:bg-teal-500/20" />

      <Sparkles className="absolute -left-1 top-1 h-4 w-4 text-cyan-300" />
      <Sparkles className="absolute -right-1 bottom-2 h-4 w-4 text-teal-300" />

      <div className="relative flex h-16 w-16 items-center justify-center rounded-[22px] border border-cyan-200 bg-gradient-to-br from-white via-cyan-50 to-teal-100 text-teal-600 shadow-[0_12px_30px_rgba(13,148,136,0.18)] dark:border-teal-800 dark:from-slate-900 dark:to-teal-950">
        <MessageCircle className="h-8 w-8" />
      </div>
    </div>
  );
}

function FeedbackSticker() {
  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
      <div className="absolute inset-2 rounded-full bg-emerald-200/60 blur-xl dark:bg-emerald-500/20" />

      <Sparkles className="absolute -right-1 top-0 h-4 w-4 text-emerald-300" />

      <div className="relative flex h-16 w-16 items-center justify-center rounded-[22px] border border-emerald-200 bg-gradient-to-br from-white via-emerald-50 to-cyan-100 text-teal-600 shadow-[0_12px_30px_rgba(13,148,136,0.18)] dark:border-teal-800 dark:from-slate-900 dark:to-teal-950">
        <Send className="h-7 w-7" />
      </div>
    </div>
  );
}

function ChatSticker({ expanded }) {
  return (
    <div className="relative flex h-16 w-16 items-center justify-center">
      <div
        className={`absolute inset-1 rounded-full bg-cyan-300/70 blur-xl transition ${
          expanded ? "scale-125 opacity-100" : "opacity-60"
        }`}
      />

      <Sparkles className="absolute -left-2 top-0 h-5 w-5 text-cyan-300" />
      <Sparkles className="absolute -right-2 bottom-1 h-4 w-4 text-teal-300" />

      <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-cyan-400 to-teal-600 text-white shadow-[0_14px_35px_rgba(13,148,136,0.35)] transition hover:scale-105 dark:border-slate-900">
        <Bot className="h-8 w-8" />
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [openFaqId, setOpenFaqId] = useState(1);
  const [feedback, setFeedback] = useState("");
  const [feedbackStatus, setFeedbackStatus] = useState("");
  const [isSending, setIsSending] = useState(false);

  const [chatBubbleExpanded, setChatBubbleExpanded] =
    useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem(
      "ai-tools-theme"
    );

    if (savedTheme === "dark") {
      setDarkMode(true);
    }
  }, []);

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

  function toggleFaq(id) {
    setOpenFaqId((current) =>
      current === id ? null : id
    );
  }

  async function handleFeedbackSubmit(event) {
    event.preventDefault();

    if (!feedback.trim()) {
      setFeedbackStatus(
        "Please enter your feedback before sending."
      );
      return;
    }

    setIsSending(true);
    setFeedbackStatus("Sending your feedback...");

    await new Promise((resolve) =>
      window.setTimeout(resolve, 700)
    );

    const savedFeedback = JSON.parse(
      localStorage.getItem("ai-tools-feedback") || "[]"
    );

    const newFeedback = {
      id: Date.now(),
      message: feedback.trim(),
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "ai-tools-feedback",
      JSON.stringify([newFeedback, ...savedFeedback])
    );

    setFeedback("");
    setFeedbackStatus(
      "Thank you. Your feedback was submitted."
    );
    setIsSending(false);
  }

  function handleChatBubbleClick() {
    if (!chatBubbleExpanded) {
      setChatBubbleExpanded(true);
      return;
    }

    window.location.href = "/feedback/chat";
  }

  return (
    <div className={darkMode ? "dark" : ""}>
      <main className="min-h-screen bg-[#f7fafc] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        <div className="flex min-h-screen">
          {sidebarOpen && (
            <button
              type="button"
              aria-label="Close sidebar overlay"
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-30 bg-black/25 lg:hidden"
            />
          )}

          {/* ================= SIDEBAR ================= */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 h-screen overflow-hidden border-r border-slate-200 bg-white transition-[width,transform] duration-300 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:shrink-0 lg:translate-x-0 ${
              sidebarOpen
                ? "w-[310px] translate-x-0"
                : "w-[310px] -translate-x-full lg:w-0"
            }`}
          >
            <div className="h-full w-[310px] overflow-y-auto p-5">
              {/* Brand */}
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  className="flex items-center gap-3"
                >
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-cyan-50 text-teal-600 shadow-sm dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/50">
                    <Sparkles className="h-6 w-6" />
                    <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-cyan-300" />
                  </div>

                  <div>
                    <h1 className="text-xl font-bold">
                      AI Tools Hub
                    </h1>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Your AI companion
                    </p>
                  </div>
                </Link>

                <button
                  type="button"
                  aria-label="Close sidebar"
                  onClick={() => setSidebarOpen(false)}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 lg:hidden"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Navigation only—no settings or history */}
              <nav className="mt-7 space-y-2">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/feedback";

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex h-14 items-center gap-3 rounded-2xl border px-4 font-medium shadow-sm transition-all duration-300 ${
                        active
                          ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-500/10 dark:text-teal-300"
                          : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-teal-300 hover:bg-slate-50 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Friendly help card */}
              <div className="relative mt-7 overflow-hidden rounded-[26px] border border-cyan-100 bg-gradient-to-br from-white to-cyan-50 p-5 dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/30">
                <Sparkles className="absolute right-4 top-4 h-5 w-5 text-cyan-300" />

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15">
                  <MessageCircle className="h-7 w-7" />
                </div>

                <h2 className="mt-4 font-bold">
                  Need some help?
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Browse common questions or send feedback
                  about your experience.
                </p>
              </div>
            </div>
          </aside>

          {/* ================= MAIN CONTENT ================= */}
          <section className="min-w-0 flex-1">
            <header className="sticky top-0 z-20 flex h-24 items-center justify-between border-b border-slate-200/70 bg-[#f7fafc]/90 px-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:px-8">
              <button
                type="button"
                aria-label={
                  sidebarOpen
                    ? "Close sidebar"
                    : "Open sidebar"
                }
                onClick={() =>
                  setSidebarOpen((current) => !current)
                }
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle colour theme"
                  className="flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <Sun className="h-5 w-5 text-amber-500" />

                  <span className="relative h-6 w-11 rounded-full bg-slate-200 transition dark:bg-teal-600">
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
                        darkMode ? "left-6" : "left-1"
                      }`}
                    />
                  </span>

                  <Moon className="h-5 w-5 text-slate-500 dark:text-teal-200" />
                </button>

                <Link
                  href="/login"
                  className="flex h-12 items-center gap-2 rounded-2xl border border-teal-300 bg-white px-4 font-semibold text-teal-700 shadow-sm transition hover:bg-teal-50 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-300 dark:hover:bg-teal-500/10"
                >
                  <User className="h-5 w-5" />

                  <span className="hidden sm:inline">
                    Sign In
                  </span>
                </Link>
              </div>
            </header>

            <div className="mx-auto max-w-7xl px-5 pb-28 pt-8 sm:px-8">
              {/* Page heading */}
              <section className="relative overflow-hidden rounded-[30px] border border-cyan-100 bg-white p-7 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:bg-slate-900 sm:p-9">
                <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center">
                  <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-[28px] border border-cyan-200 bg-gradient-to-br from-white via-cyan-50 to-teal-100 text-teal-600 shadow-lg dark:border-teal-800 dark:from-slate-900 dark:to-teal-950">
                    <MessageCircle className="h-12 w-12" />
                    <Sparkles className="absolute -right-2 -top-2 h-6 w-6 text-cyan-300" />
                  </div>

                  <div>
                    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                      Feedback &{" "}
                      <span className="text-teal-600 dark:text-teal-300">
                        FAQ
                      </span>
                    </h1>

                    <p className="mt-3 max-w-2xl leading-7 text-slate-500 dark:text-slate-400">
                      Find quick answers, share your ideas,
                      or ask our AI assistant for more help.
                    </p>
                  </div>
                </div>

                <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-cyan-100/70 blur-3xl dark:bg-teal-500/10" />
              </section>

              {/* ================= FAQ SECTION ================= */}
              <section className="mt-6 rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <FAQSticker />

                    <div>
                      <h2 className="text-2xl font-bold">
                        Frequently Asked Questions
                      </h2>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Quick answers to common questions
                        about the AI tools.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/feedback/faq"
                    className="flex h-11 items-center justify-center gap-2 rounded-xl border border-teal-300 bg-white px-5 font-semibold text-teal-700 transition hover:bg-teal-50 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-300"
                  >
                    More
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-6 space-y-3">
                  {faqItems.slice(0, 3).map((item) => {
                    const open = openFaqId === item.id;

                    return (
                      <article
                        key={item.id}
                        className={`overflow-hidden rounded-2xl border transition ${
                          open
                            ? "border-teal-300 bg-teal-50/60 dark:border-teal-800 dark:bg-teal-500/10"
                            : "border-slate-200 bg-white hover:border-teal-300 dark:border-slate-700 dark:bg-slate-800"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleFaq(item.id)}
                          aria-expanded={open}
                          className="flex w-full items-center justify-between gap-4 p-5 text-left"
                        >
                          <div className="flex items-center gap-4">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-100 font-bold text-teal-600 dark:bg-teal-500/15">
                              {item.id}
                            </span>

                            <span className="font-semibold">
                              {item.question}
                            </span>
                          </div>

                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-teal-600 transition-transform ${
                              open ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {open && (
                          <div className="border-t border-teal-100 px-5 pb-5 pt-4 text-sm leading-7 text-slate-600 dark:border-teal-900 dark:text-slate-300">
                            {item.answer}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* ================= FEEDBACK SECTION ================= */}
              <section className="mt-6 rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                <div className="flex items-center gap-4">
                  <FeedbackSticker />

                  <div>
                    <h2 className="text-2xl font-bold">
                      Feedback
                    </h2>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Share a suggestion or report a problem.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleFeedbackSubmit}
                  className="mt-6"
                >
                  <label
                    htmlFor="feedback-message"
                    className="mb-2 block font-semibold"
                  >
                    Leave feedback
                  </label>

                  <textarea
                    id="feedback-message"
                    value={feedback}
                    onChange={(event) => {
                      setFeedback(event.target.value);
                      setFeedbackStatus("");
                    }}
                    rows={8}
                    maxLength={2000}
                    placeholder="Share your feedback, suggestions, or report an issue..."
                    className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-5 leading-7 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
                  />

                  <div className="mt-2 flex justify-end text-xs text-slate-400">
                    {feedback.length} / 2000 characters
                  </div>

                  <div className="mt-4 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-h-6 text-sm">
                      {feedbackStatus && (
                        <span
                          className={
                            feedbackStatus.startsWith(
                              "Thank you"
                            )
                              ? "text-emerald-600 dark:text-emerald-300"
                              : "text-slate-500 dark:text-slate-400"
                          }
                        >
                          {feedbackStatus}
                        </span>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={
                        isSending || !feedback.trim()
                      }
                      className="flex h-12 min-w-36 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 px-6 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-600 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSending ? (
                        <Sparkles className="h-5 w-5 animate-spin" />
                      ) : (
                        <Send className="h-5 w-5" />
                      )}

                      {isSending ? "Sending..." : "Send"}
                    </button>
                  </div>
                </form>
              </section>
            </div>
          </section>
        </div>

        {/* ================= CHAT AGENT BUBBLE ================= */}
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
          {chatBubbleExpanded && (
            <button
              type="button"
              onClick={() => {
                window.location.href = "/feedback/chat";
              }}
              className="group flex items-center gap-3 rounded-2xl border border-cyan-200 bg-white px-5 py-3 text-left shadow-[0_15px_40px_rgba(15,23,42,0.15)] transition hover:-translate-y-0.5 hover:border-teal-400 dark:border-teal-800 dark:bg-slate-900"
            >
              <div>
                <p className="font-semibold">
                  Ask our AI for more questions
                </p>

                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Tap again to open the assistant
                </p>
              </div>

              <ChevronRight className="h-5 w-5 text-teal-600 transition group-hover:translate-x-1" />
            </button>
          )}

          <button
            type="button"
            aria-label={
              chatBubbleExpanded
                ? "Open AI assistant"
                : "Show AI assistant"
            }
            onClick={handleChatBubbleClick}
          >
            <ChatSticker expanded={chatBubbleExpanded} />
          </button>
        </div>
      </main>
    </div>
  );
}