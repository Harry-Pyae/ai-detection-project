"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ChevronDown,
  FileText,
  GraduationCap,
  History,
  Menu,
  MessageCircle,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  WandSparkles,
} from "lucide-react";

const tools = [
  {
    title: "AI Detection",
    description:
      "Analyze text, images, audio, and videos for AI-generated patterns.",
    href: "/detect",
    icon: Search,
    accent:
      "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-300",
    button:
      "border-cyan-200 text-cyan-700 hover:bg-cyan-50 dark:border-cyan-800 dark:text-cyan-300 dark:hover:bg-cyan-500/10",
    preview: "detection",
  },
  {
    title: "AI Masking",
    description:
      "Mask likely AI patterns for review, comparison, and learning.",
    href: "/masking",
    icon: ShieldCheck,
    accent:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300",
    button:
      "border-violet-200 text-violet-700 hover:bg-violet-50 dark:border-violet-800 dark:text-violet-300 dark:hover:bg-violet-500/10",
    preview: "masking",
  },
  {
    title: "AI Humanizing",
    description:
      "Improve clarity, flow, tone, and naturalness in generated text.",
    href: "/humanize",
    icon: WandSparkles,
    accent:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
    button:
      "border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-500/10",
    preview: "humanize",
  },
  {
    title: "Quiz",
    description:
      "Test your ability to recognize AI-generated content and build a streak.",
    href: "/quiz",
    icon: GraduationCap,
    accent:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
    button:
      "border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-300 dark:hover:bg-amber-500/10",
    preview: "quiz",
  },
];

const recentItems = [
  {
    id: 1,
    title: "Marketing Blog Post",
    category: "AI Detection",
    time: "Today, 2:45 PM",
    icon: FileText,
    style:
      "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-300",
  },
  {
    id: 2,
    title: "Product Description",
    category: "AI Masking",
    time: "Yesterday, 11:10 AM",
    icon: ShieldCheck,
    style:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300",
  },
  {
    id: 3,
    title: "Sample Quiz Set",
    category: "Quiz",
    time: "May 18, 9:32 AM",
    icon: GraduationCap,
    style:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300",
  },
  {
    id: 4,
    title: "Feedback Submission",
    category: "FAQ & Feedback",
    time: "May 17, 4:20 PM",
    icon: MessageCircle,
    style:
      "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300",
  },
];

function ToolPreview({ type }) {
  if (type === "detection") {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-rose-500">AI-generated</span>
          <span className="font-semibold">82%</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full w-[82%] rounded-full bg-rose-400" />
        </div>

        <div className="mb-2 mt-3 flex items-center justify-between text-xs">
          <span className="text-emerald-600">Human-written</span>
          <span className="font-semibold">18%</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full w-[18%] rounded-full bg-emerald-400" />
        </div>
      </div>
    );
  }

  if (type === "masking") {
    return (
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase text-slate-400">
            Original
          </p>

          <div className="space-y-1.5">
            <div className="h-2 w-full rounded bg-violet-200 dark:bg-violet-500/30" />
            <div className="h-2 w-4/5 rounded bg-violet-200 dark:bg-violet-500/30" />
          </div>
        </div>

        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase text-slate-400">
            Masked
          </p>

          <div className="flex gap-1.5">
            <div className="h-2 w-1/4 rounded bg-teal-300" />
            <div className="h-2 w-1/5 rounded bg-slate-300 dark:bg-slate-600" />
            <div className="h-2 flex-1 rounded bg-teal-300" />
          </div>
        </div>
      </div>
    );
  }

  if (type === "humanize") {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded bg-slate-300 dark:bg-slate-600" />
          <div className="h-2 w-4/5 rounded bg-slate-300 dark:bg-slate-600" />
        </div>

        <ArrowRight className="mx-auto my-2 h-4 w-4 text-emerald-500" />

        <div className="space-y-1.5">
          <div className="h-2 w-full rounded bg-emerald-300 dark:bg-emerald-500/40" />
          <div className="h-2 w-3/4 rounded bg-emerald-300 dark:bg-emerald-500/40" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
      <div className="mb-3 flex items-end justify-between gap-2">
        <div className="flex flex-1 items-end gap-1">
          {[30, 48, 42, 67, 82].map((height, index) => (
            <div
              key={index}
              className="flex-1 rounded-t bg-amber-300 dark:bg-amber-500/50"
              style={{ height }}
            />
          ))}
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-full border-[6px] border-amber-300 text-sm font-bold dark:border-amber-500/50">
          85%
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Your current quiz progress
      </p>
    </div>
  );
}

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("ai-tools-theme");

    if (savedTheme === "dark") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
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

  const displayedHistory = showAllHistory
    ? recentItems
    : recentItems.slice(0, 3);

  return (
    <div className={darkMode ? "dark" : ""}>
          <main className="min-h-screen bg-[#f7fafc] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">        
            <div className="flex min-h-screen">
          {sidebarOpen && (
            <button
              type="button"
              aria-label="Close sidebar overlay"
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
            />
          )}

          {/* Sidebar */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 overflow-hidden border-r border-slate-200 bg-white transition-[width,transform] duration-300 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
              sidebarOpen
                ? "w-[310px] translate-x-0"
                : "w-[310px] -translate-x-full lg:w-0"
            }`}
          >
                <div className="no-scrollbar h-full w-[310px] overflow-y-auto p-5">
                  <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 text-teal-600 shadow-sm dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/50">
                  <Sparkles className="h-6 w-6" />
                </div>

                <div>
                  <h1 className="text-xl font-bold">AI Tools Hub</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Your AI companion
                  </p>
                </div>
              </div>

              <nav className="mt-6 space-y-2">
                {tools.map((tool) => {
                  const Icon = tool.icon;

                  return (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="group flex h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-teal-700 dark:hover:bg-slate-800"
                    >
                      <Icon className="h-5 w-5 text-teal-600 dark:text-teal-300" />
                      <span>{tool.title}</span>
                    </Link>
                  );
                })}

                <Link
                  href="/feedback"
                  className="group flex h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 font-medium shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-teal-700 dark:hover:bg-slate-800"
                >
                  <MessageCircle className="h-5 w-5 text-teal-600 dark:text-teal-300" />
                  FAQ & Feedback
                </Link>
              </nav>

              <div className="my-5 border-t border-slate-200 dark:border-slate-800" />

              <div className="flex items-center justify-between">
                <h2 className="font-semibold">History</h2>
                <History className="h-5 w-5 text-teal-600" />
              </div>

                  <div className="mt-4 space-y-3">
                    {displayedHistory.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      type="button"
                      key={item.id}
                      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-teal-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    >
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.style}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {item.title}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {item.time}
                        </p>

                        <span className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                          {item.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowAllHistory((current) => !current)}
                className="mt-4 flex h-12 items-center justify-center gap-2 rounded-2xl border border-teal-300 font-semibold text-teal-700 transition hover:bg-teal-50 dark:border-teal-800 dark:text-teal-300 dark:hover:bg-teal-500/10"
              >
                {showAllHistory ? "Show Less" : "Show More"}
                <ChevronDown
                  className={`h-4 w-4 transition ${
                    showAllHistory ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>
          </aside>

          {/* Main content */}
          <section className="min-w-0 flex-1">
            <header className="sticky top-0 z-20 flex h-24 items-center justify-between border-b border-slate-200/70 bg-[#f7fafc]/90 px-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:px-8">
              <button
                type="button"
                aria-label={
                  sidebarOpen ? "Close navigation" : "Open navigation"
                }
                onClick={() => setSidebarOpen((current) => !current)}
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
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              </div>
            </header>

            <div className="mx-auto max-w-7xl space-y-6 px-5 pb-10 sm:px-8">
              {/* Hero */}
              <section className="relative overflow-hidden rounded-[30px] border border-teal-100 bg-gradient-to-br from-white via-white to-cyan-50 p-7 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/50 sm:p-10">
                <div className="relative z-10 max-w-xl">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-white text-teal-600 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <Sparkles className="h-6 w-6" />
                  </div>

                  <p className="text-xl font-semibold text-teal-600 dark:text-teal-300">
                    Welcome back!
                  </p>

                  <h2 className="mt-1 text-4xl font-bold tracking-tight sm:text-5xl">
                    AI Tools Hub
                  </h2>

                  <p className="mt-4 max-w-lg text-base leading-7 text-slate-500 dark:text-slate-400">
                    Detect, mask, humanize, and learn with confidence.
                    Choose a tool below to begin.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-bold">120</p>
                      <p className="text-xs text-slate-400">
                        Analyses today
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-bold text-teal-600">98%</p>
                      <p className="text-xs text-slate-400">
                        Average confidence
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-bold">2.5k+</p>
                      <p className="text-xs text-slate-400">
                        Tasks completed
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none absolute -right-16 top-4 hidden h-80 w-80 rounded-full bg-teal-100/60 blur-3xl md:block dark:bg-teal-500/10" />

                <div className="pointer-events-none absolute right-16 top-16 hidden h-48 w-48 items-center justify-center rounded-[42px] border border-teal-200 bg-white/75 text-teal-600 shadow-2xl backdrop-blur md:flex dark:border-teal-800 dark:bg-slate-900/70">
                  <Bot className="h-24 w-24" />
                </div>
              </section>

              {/* Tools */}
              <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {tools.map((tool) => {
                  const Icon = tool.icon;

                  return (
                    <article
                      key={tool.href}
                      className="group flex min-h-[390px] flex-col rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-800"
                    >
                      <div
                        className={`flex h-16 w-16 items-center justify-center rounded-full ${tool.accent}`}
                      >
                        <Icon className="h-8 w-8" />
                      </div>

                      <h3 className="mt-5 text-xl font-bold">
                        {tool.title}
                      </h3>

                      <p className="mt-2 min-h-20 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {tool.description}
                      </p>

                      <div className="mt-auto">
                        <ToolPreview type={tool.preview} />

                        <Link
                          href={tool.href}
                          className={`mt-4 flex h-12 items-center justify-center gap-2 rounded-xl border font-semibold transition ${tool.button}`}
                        >
                          {tool.title === "Quiz"
                            ? "Start Quiz"
                            : "Open"}
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* Tip */}
              <section className="flex flex-col gap-4 rounded-[26px] border border-teal-100 bg-gradient-to-r from-cyan-50 to-white p-6 dark:border-teal-900 dark:from-teal-950/40 dark:to-slate-900 sm:flex-row sm:items-center">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-teal-200 bg-white text-teal-600 dark:border-teal-800 dark:bg-slate-900">
                  <Sparkles className="h-6 w-6" />
                </div>

                <div>
                  <h3 className="font-bold text-teal-700 dark:text-teal-300">
                    Pro Tip
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Review automated results carefully. AI detection
                    scores should be treated as supporting evidence,
                    not absolute proof.
                  </p>
                </div>
              </section>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}