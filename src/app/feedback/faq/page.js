"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bot,
  ChevronDown,
  ChevronRight,
  Maximize2,
  MessageCircleQuestion,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from "lucide-react";

const faqItems = [
  {
    id: 1,
    question: "What is AI detection?",
    answer:
      "AI detection estimates whether text, images, audio, or other content may have been generated using artificial intelligence. It analyzes patterns and returns a probability estimate rather than absolute proof.",
  },
  {
    id: 2,
    question: "How accurate are the detection results?",
    answer:
      "Detection results are probability estimates and may sometimes produce false positives or false negatives. Use them as supporting information rather than final proof.",
  },
  {
    id: 3,
    question: "Can I analyze images and audio?",
    answer:
      "Yes. The detection tool currently supports text, image, and audio analysis. Video analysis is planned for a later version.",
  },
  {
    id: 4,
    question:
      "What is the difference between AI masking and humanizing?",
    answer:
      "AI masking changes recognizable AI-style patterns, while AI humanizing improves natural flow, wording, readability, and tone.",
  },
  {
    id: 5,
    question: "Is my data stored or shared?",
    answer:
      "Content should only be processed for the requested operation. Before deployment, your privacy policy should clearly explain whether data is temporarily processed, stored, or sent to an external AI provider.",
  },
  {
    id: 6,
    question: "Do I need an account to use the tools?",
    answer:
      "Basic tools may be available without an account. Signing in can later unlock saved history, synchronized preferences, usage limits, and additional features.",
  },
  {
    id: 7,
    question: "What file types are supported?",
    answer:
      "The current interface supports TXT, PDF, DOC, DOCX, JPG, PNG, WebP, and common audio formats. Some document formats still require text-extraction support before analysis.",
  },
  {
    id: 8,
    question: "Is there a limit on how much I can analyze?",
    answer:
      "Limits depend on your application settings and AI provider. You may apply character limits, file-size limits, daily request limits, or different limits for signed-in users.",
  },
  {
    id: 9,
    question:
      "Is content generated with these tools guaranteed to be original?",
    answer:
      "No. Masked or humanized content should still be reviewed for accuracy, originality, appropriate citations, and compliance with academic or workplace rules.",
  },
  {
    id: 10,
    question: "How can I get the best results?",
    answer:
      "Provide clear content, choose the correct tool and mode, review the output carefully, and verify important information before using it.",
  },
  {
    id: 11,
    question: "Can AI detection identify ChatGPT specifically?",
    answer:
      "AI detection usually estimates whether content resembles AI-generated material. It cannot reliably prove that a specific model or service created the content.",
  },
  {
    id: 12,
    question: "Why might human writing be marked as AI-generated?",
    answer:
      "Formal wording, predictable sentence structures, repeated transitions, and highly consistent grammar can sometimes resemble AI writing and lead to a false positive.",
  },
  {
    id: 13,
    question: "What does AI masking do?",
    answer:
      "AI masking rewrites recognizable patterns such as repetitive transitions, overly formal phrases, and predictable wording while trying to preserve the original meaning.",
  },
  {
    id: 14,
    question: "What does AI humanizing do?",
    answer:
      "AI humanizing rewrites content to sound more natural, conversational, clear, and appropriate for the selected tone.",
  },
  {
    id: 15,
    question: "Can I use these tools for school assignments?",
    answer:
      "You may use them as learning and editing tools when your school allows it. You remain responsible for accuracy, citations, originality, and following academic-integrity rules.",
  },
];

function QuestionSticker() {
  return (
    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
      <div className="absolute inset-4 rounded-full bg-cyan-200/60 blur-2xl dark:bg-teal-500/20" />

      <Sparkles className="absolute left-1 top-8 h-6 w-6 text-cyan-300" />
      <Sparkles className="absolute right-1 top-2 h-5 w-5 text-teal-300" />
      <Sparkles className="absolute bottom-5 right-2 h-4 w-4 text-cyan-300" />

      <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-cyan-100 via-white to-teal-100 text-teal-600 shadow-[0_18px_45px_rgba(13,148,136,0.22)] dark:border-slate-900 dark:from-teal-950 dark:via-slate-900 dark:to-cyan-950">
        <MessageCircleQuestion className="h-16 w-16" />
      </div>
    </div>
  );
}

function AssistantSticker() {
  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <div className="absolute inset-2 rounded-full bg-cyan-200/60 blur-xl dark:bg-teal-500/20" />

      <Sparkles className="absolute left-0 top-1 h-4 w-4 text-cyan-300" />
      <Sparkles className="absolute right-0 bottom-2 h-4 w-4 text-teal-300" />

      <div className="relative flex h-20 w-20 items-center justify-center rounded-[26px] border border-cyan-200 bg-gradient-to-br from-white to-cyan-100 text-teal-600 shadow-lg dark:border-teal-800 dark:from-slate-900 dark:to-teal-950">
        <Bot className="h-11 w-11" />
      </div>
    </div>
  );
}

export default function FullFaqPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [openFaqIds, setOpenFaqIds] = useState([1]);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem(
      "ai-tools-theme"
    );

    if (savedTheme === "dark") {
      setDarkMode(true);
    }
  }, []);

  const filteredFaqItems = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    if (!query) {
      return faqItems;
    }

    return faqItems.filter((item) => {
      return (
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query)
      );
    });
  }, [searchText]);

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
    setOpenFaqIds((current) => {
      if (current.includes(id)) {
        return current.filter((itemId) => itemId !== id);
      }

      return [...current, id];
    });
  }

  function toggleExpandedView() {
    setIsExpanded((current) => !current);
  }

  return (
    <div className={darkMode ? "dark" : ""}>
      <main className="min-h-screen bg-[#f7fafc] px-4 py-4 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-6">
        <div
          className={`mx-auto min-h-[calc(100vh-3rem)] rounded-[32px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)] transition-all dark:border-slate-800 dark:bg-slate-900 ${
            isExpanded ? "max-w-none" : "max-w-6xl"
          }`}
        >
          {/* Header */}
          <header className="sticky top-0 z-20 rounded-t-[32px] border-b border-slate-200/80 bg-white/90 px-5 py-5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-8">
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4">
              <Link
                href="/feedback"
                aria-label="Return to Feedback and FAQ"
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-teal-600 shadow-sm transition hover:-translate-x-0.5 hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-6 w-6" />
              </Link>

              <div className="flex items-center justify-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  FAQ
                </h1>

                <Sparkles className="h-6 w-6 text-teal-500" />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle colour theme"
                  className="hidden h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:flex"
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

                <button
                  type="button"
                  onClick={toggleExpandedView}
                  aria-label={
                    isExpanded
                      ? "Restore page width"
                      : "Expand page"
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-teal-600 shadow-sm transition hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  {isExpanded ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Maximize2 className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile theme button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="mt-4 flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:hidden"
            >
              {darkMode ? (
                <Moon className="h-5 w-5 text-teal-300" />
              ) : (
                <Sun className="h-5 w-5 text-amber-500" />
              )}

              {darkMode ? "Dark mode" : "Light mode"}
            </button>
          </header>

          <div className="px-5 pb-8 pt-6 sm:px-8 sm:pb-10">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={searchText}
                onChange={(event) =>
                  setSearchText(event.target.value)
                }
                placeholder="Search questions..."
                className="h-16 w-full rounded-2xl border border-slate-200 bg-white pl-14 pr-14 text-base outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
              />

              {searchText && (
                <button
                  type="button"
                  aria-label="Clear FAQ search"
                  onClick={() => setSearchText("")}
                  className="absolute right-4 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Introduction */}
            <section className="relative mt-7 overflow-hidden rounded-[28px] border border-cyan-100 bg-gradient-to-br from-white via-white to-cyan-50/70 p-6 dark:border-teal-900 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/30 sm:p-8">
              <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-600 dark:text-teal-300">
                    Help centre
                  </p>

                  <h2 className="mt-2 text-3xl font-bold tracking-tight">
                    Everything you need to know
                  </h2>

                  <p className="mt-3 leading-7 text-slate-500 dark:text-slate-400">
                    Find answers to common questions about
                    the AI tools and how they work.
                  </p>
                </div>

                <QuestionSticker />
              </div>

              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-100/80 blur-3xl dark:bg-teal-500/10" />
            </section>

            {/* FAQ list */}
            <section className="mt-6 space-y-3">
              {filteredFaqItems.map((item) => {
                const open = openFaqIds.includes(item.id);

                return (
                  <article
                    key={item.id}
                    className={`overflow-hidden rounded-[22px] border transition-all duration-300 ${
                      open
                        ? "border-teal-300 bg-teal-50/50 shadow-[0_12px_30px_rgba(13,148,136,0.08)] dark:border-teal-800 dark:bg-teal-500/10"
                        : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => toggleFaq(item.id)}
                      className="flex w-full items-start gap-4 p-5 text-left sm:p-6"
                    >
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold transition ${
                          open
                            ? "bg-gradient-to-br from-cyan-400 to-teal-600 text-white shadow-lg"
                            : "bg-cyan-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300"
                        }`}
                      >
                        {item.id}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3 className="pr-2 text-base font-bold leading-7 sm:text-lg">
                          {item.question}
                        </h3>

                        {!open && (
                          <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                            {item.answer}
                          </p>
                        )}
                      </div>

                      <ChevronDown
                        className={`mt-2 h-5 w-5 shrink-0 text-teal-600 transition-transform duration-300 ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {open && (
                      <div className="border-t border-teal-100 px-5 pb-6 pt-4 dark:border-teal-900 sm:ml-20 sm:px-6">
                        <p className="leading-7 text-slate-600 dark:text-slate-300">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}

              {filteredFaqItems.length === 0 && (
                <div className="rounded-[24px] border border-dashed border-slate-300 px-6 py-16 text-center dark:border-slate-700">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-cyan-50 text-teal-600 dark:bg-teal-500/15">
                    <Search className="h-9 w-9" />
                  </div>

                  <h3 className="mt-5 text-xl font-bold">
                    No matching questions
                  </h3>

                  <p className="mt-2 text-slate-500 dark:text-slate-400">
                    Try using a shorter or more general search
                    phrase.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSearchText("")}
                    className="mt-5 rounded-xl border border-teal-300 bg-white px-5 py-3 font-semibold text-teal-700 transition hover:bg-teal-50 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-300"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </section>

            {/* AI assistant callout */}
            <section className="relative mt-7 overflow-hidden rounded-[28px] border border-cyan-200 bg-gradient-to-r from-cyan-50 via-white to-teal-50 p-5 shadow-[0_16px_45px_rgba(13,148,136,0.08)] dark:border-teal-800 dark:from-teal-950/40 dark:via-slate-900 dark:to-cyan-950/30 sm:p-7">
              <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
                <AssistantSticker />

                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl font-bold">
                    Still need help?
                  </h2>

                  <p className="mt-2 leading-7 text-slate-500 dark:text-slate-400">
                    Ask our AI assistant for more questions or
                    get personalized guidance about the tools.
                  </p>
                </div>

                <Link
                  href="/feedback/chat"
                  className="flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-600 px-7 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-600 hover:to-teal-700"
                >
                  Ask AI Assistant
                  <ChevronRight className="h-5 w-5" />
                </Link>
              </div>

              <Sparkles className="absolute right-8 top-5 h-6 w-6 text-cyan-300" />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}