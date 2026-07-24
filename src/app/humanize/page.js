"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Clipboard,
  FileText,
  GraduationCap,
  History,
  Menu,
  MessageCircle,
  Mic,
  Moon,
  RefreshCcw,
  Search,
  Sparkles,
  Sun,
  Trash2,
  User,
  WandSparkles,
  Waves,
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
    icon: Sparkles,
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

const toneOptions = [
  {
    key: "natural",
    label: "Natural",
    description: "Clear and conversational",
  },
  {
    key: "friendly",
    label: "Friendly",
    description: "Warm and approachable",
  },
  {
    key: "professional",
    label: "Professional",
    description: "Polished and confident",
  },
  {
    key: "simple",
    label: "Simple",
    description: "Easy to read and direct",
  },
];

const starterHistory = [
  {
    id: 1,
    title: "AI technology introduction",
    time: "15m ago",
    tone: "Natural",
  },
  {
    id: 2,
    title: "Business proposal summary",
    time: "Yesterday",
    tone: "Professional",
  },
];

const sampleText =
  "In today's rapidly evolving world, artificial intelligence has become an indispensable force that is transforming the way we live, work, and communicate. It is important to note that AI technologies offer numerous benefits, ranging from increased efficiency to enhanced decision-making.";

const commonReplacements = [
  ["In today's rapidly evolving world", "These days"],
  ["In today’s rapidly evolving world", "These days"],
  ["artificial intelligence", "AI"],
  ["has become an indispensable force", "is becoming a major part of daily life"],
  ["It is important to note that", "The good news is that"],
  ["it is important to note that", "the good news is that"],
  ["numerous benefits", "real advantages"],
  ["ranging from", "including"],
  ["enhanced decision-making", "smarter decisions"],
  ["Furthermore", "Also"],
  ["Additionally", "On top of that"],
  ["In conclusion", "Overall"],
  ["utilize", "use"],
  ["demonstrates", "shows"],
  ["significant", "important"],
  ["therefore", "so"],
];

function getWordCount(text) {
  if (!text.trim()) return 0;

  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function applyReplacements(text, replacements) {
  let output = text;

  replacements.forEach(([original, replacement]) => {
    output = output.replaceAll(original, replacement);
  });

  return output;
}

function humanizeNatural(text) {
  let output = applyReplacements(
    text.trim(),
    commonReplacements
  );

  output = output
    .replaceAll("which is transforming", "and it is changing")
    .replaceAll(
      "the way we live, work, and communicate",
      "how we live, work, and talk to one another"
    )
    .replaceAll(
      "increased efficiency",
      "saving time and getting more done"
    );

  return output;
}

function humanizeFriendly(text) {
  let output = humanizeNatural(text);

  output = output
    .replaceAll("The good news is that", "One great thing is that")
    .replaceAll("Overall", "When you look at it all")
    .replaceAll("important", "helpful")
    .replaceAll("major part", "big part")
    .replaceAll("people", "all of us");

  return output;
}

function humanizeProfessional(text) {
  let output = applyReplacements(text.trim(), [
    ["In today's rapidly evolving world", "In the current environment"],
    ["In today’s rapidly evolving world", "In the current environment"],
    ["artificial intelligence", "artificial intelligence"],
    [
      "has become an indispensable force",
      "has become an essential technology"
    ],
    [
      "It is important to note that",
      "It is also worth recognizing that"
    ],
    ["numerous benefits", "several practical benefits"],
    ["ranging from", "including"],
    [
      "enhanced decision-making",
      "more informed decision-making"
    ],
    ["Furthermore", "Moreover"],
    ["Additionally", "In addition"],
    ["In conclusion", "In summary"],
    ["utilize", "use"],
  ]);

  return output;
}

function humanizeSimple(text) {
  let output = applyReplacements(text.trim(), [
    ["In today's rapidly evolving world", "Today"],
    ["In today’s rapidly evolving world", "Today"],
    ["artificial intelligence", "AI"],
    [
      "has become an indispensable force",
      "has become very important"
    ],
    [
      "It is important to note that",
      "It is also useful to know that"
    ],
    ["numerous benefits", "many benefits"],
    ["ranging from", "such as"],
    ["increased efficiency", "saving time"],
    ["enhanced decision-making", "making better decisions"],
    ["Furthermore", "Also"],
    ["Additionally", "Also"],
    ["In conclusion", "To sum up"],
    ["utilize", "use"],
    ["demonstrates", "shows"],
    ["significant", "important"],
  ]);

  output = output
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => {
      if (sentence.length < 120) {
        return sentence;
      }

      return sentence.replace(
        /,\s+(and|but|while|which)\s+/i,
        ". $1 "
      );
    })
    .join(" ");

  return output;
}

function createHumanizedText(text, tone) {
  if (tone === "friendly") {
    return humanizeFriendly(text);
  }

  if (tone === "professional") {
    return humanizeProfessional(text);
  }

  if (tone === "simple") {
    return humanizeSimple(text);
  }

  return humanizeNatural(text);
}

export default function HumanizePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [originalText, setOriginalText] = useState("");
  const [humanizedText, setHumanizedText] = useState("");
  const [selectedTone, setSelectedTone] =
    useState("natural");

  const [historyItems, setHistoryItems] =
    useState(starterHistory);
  const [historySearch, setHistorySearch] =
    useState("");

  const [isHumanizing, setIsHumanizing] =
    useState(false);
  const [statusMessage, setStatusMessage] =
    useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem(
      "ai-tools-theme"
    );

    if (savedTheme === "dark") {
      setDarkMode(true);
    }

    try {
      const savedHistory = localStorage.getItem(
        "ai-humanizing-history"
      );

      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);

        if (Array.isArray(parsed)) {
          setHistoryItems(parsed);
        }
      }
    } catch {
      // Ignore invalid localStorage data.
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "ai-humanizing-history",
      JSON.stringify(historyItems)
    );
  }, [historyItems]);

  const filteredHistory = useMemo(() => {
    return historyItems.filter((item) =>
      item.title
        .toLowerCase()
        .includes(historySearch.toLowerCase())
    );
  }, [historyItems, historySearch]);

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

  async function handleHumanize() {
    if (!originalText.trim()) {
      setStatusMessage(
        "Enter some text before humanizing."
      );
      return;
    }

    setIsHumanizing(true);
    setStatusMessage(
      "Improving tone and natural flow..."
    );
    setCopied(false);

    await new Promise((resolve) =>
      window.setTimeout(resolve, 700)
    );

    const result = createHumanizedText(
      originalText,
      selectedTone
    );

    setHumanizedText(result);

    const formattedTone =
      selectedTone.charAt(0).toUpperCase() +
      selectedTone.slice(1);

    const newHistoryItem = {
      id: Date.now(),
      title:
        originalText.trim().slice(0, 36) ||
        "New humanized text",
      time: "Just now",
      tone: formattedTone,
      selectedTone,
      originalText,
      humanizedText: result,
    };

    setHistoryItems((items) => [
      newHistoryItem,
      ...items,
    ]);

    setStatusMessage("Humanizing complete.");
    setIsHumanizing(false);
  }

  async function handleCopy() {
    if (!humanizedText) return;

    try {
      await navigator.clipboard.writeText(
        humanizedText
      );

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      setStatusMessage(
        "Could not copy the humanized text."
      );
    }
  }

  async function handlePaste() {
    try {
      const clipboardText =
        await navigator.clipboard.readText();

      setOriginalText(clipboardText);
      setHumanizedText("");
      setStatusMessage("");
    } catch {
      setStatusMessage(
        "Clipboard access was not allowed."
      );
    }
  }

  function handleSampleText() {
    setOriginalText(sampleText);
    setHumanizedText("");
    setStatusMessage("");
    setCopied(false);
  }

  function handleReset() {
    setOriginalText("");
    setHumanizedText("");
    setStatusMessage("");
    setCopied(false);
    setSelectedTone("natural");
  }

  function handleSelectHistory(item) {
    if (
      !item.originalText ||
      !item.humanizedText
    ) {
      return;
    }

    setOriginalText(item.originalText);
    setHumanizedText(item.humanizedText);
    setSelectedTone(
      item.selectedTone || "natural"
    );
    setStatusMessage("");
    setCopied(false);
  }

  function handleDeleteHistory(id, event) {
    event.stopPropagation();

    setHistoryItems((items) =>
      items.filter((item) => item.id !== id)
    );
  }

  const humanizeDisabled =
    isHumanizing ||
    originalText.trim().length === 0;

  return (
    <div className={darkMode ? "dark" : ""}>
      <main className="min-h-screen bg-[#f7fafc] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        <div className="flex min-h-screen">
          {sidebarOpen && (
            <button
              type="button"
              aria-label="Close sidebar overlay"
              onClick={() =>
                setSidebarOpen(false)
              }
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
            <div className="no-scrollbar h-full w-[310px] overflow-y-auto p-5">
              {/* Brand */}
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  className="flex items-center gap-3"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-cyan-50 text-teal-600 shadow-sm dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/50">
                    <Sparkles className="h-6 w-6" />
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
                  onClick={() =>
                    setSidebarOpen(false)
                  }
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 lg:hidden"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="mt-6 space-y-2">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/humanize";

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

              <div className="my-5 border-t border-slate-200 dark:border-slate-800" />

              {/* History heading */}
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">
                  Humanizing History
                </h2>

                <History className="h-5 w-5 text-teal-600" />
              </div>

              {/* History search */}
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  value={historySearch}
                  onChange={(event) =>
                    setHistorySearch(
                      event.target.value
                    )
                  }
                  placeholder="Search humanizing history"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
                />
              </div>

              {/* History list */}
              <div className="mt-4 space-y-2">
                {filteredHistory.map((item) => (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      handleSelectHistory(item)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        handleSelectHistory(item);
                      }
                    }}
                    className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition hover:border-teal-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300">
                      <WandSparkles className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {item.title}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-400">
                        {item.tone} • {item.time}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label="Delete history item"
                      onClick={(event) =>
                        handleDeleteHistory(
                          item.id,
                          event
                        )
                      }
                      className="rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                {filteredHistory.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    No matching humanizing history
                    found.
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* ================= MAIN CONTENT ================= */}
          <section className="min-w-0 flex-1">
            {/* Header */}
            <header className="sticky top-0 z-20 flex h-24 items-center justify-between border-b border-slate-200/70 bg-[#f7fafc]/90 px-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:px-8">
              <button
                type="button"
                aria-label={
                  sidebarOpen
                    ? "Close sidebar"
                    : "Open sidebar"
                }
                onClick={() =>
                  setSidebarOpen(
                    (current) => !current
                  )
                }
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3">
                {/* Theme switch */}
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
                        darkMode
                          ? "left-6"
                          : "left-1"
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

            <div className="mx-auto max-w-7xl px-5 pb-10 pt-6 sm:px-8">
              {/* ================= HERO ================= */}
              <section className="relative overflow-hidden rounded-[30px] border border-cyan-100 bg-white p-7 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:bg-slate-900 sm:p-10">
                <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
                  <div className="max-w-2xl">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-200 bg-gradient-to-br from-white to-cyan-50 text-teal-600 shadow-sm dark:border-teal-800 dark:from-slate-900 dark:to-teal-950/40">
                      <WandSparkles className="h-7 w-7" />
                    </div>

                    <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                      AI{" "}
                      <span className="text-teal-600 dark:text-teal-300">
                        Humanizing
                      </span>
                    </h1>

                    <p className="mt-4 max-w-xl leading-7 text-slate-500 dark:text-slate-400">
                      Rewrite AI-generated text to
                      sound more natural, warm, and
                      human-like.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <WandSparkles className="h-4 w-4 text-teal-600" />
                        Refine wording
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <Waves className="h-4 w-4 text-teal-600" />
                        Add natural flow
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <Mic className="h-4 w-4 text-teal-600" />
                        Improve tone
                      </div>
                    </div>
                  </div>

                  <div className="flex h-48 w-full max-w-xs items-center justify-center rounded-[40px] border border-cyan-200 bg-gradient-to-br from-white to-cyan-50 text-teal-600 shadow-xl dark:border-teal-800 dark:from-slate-900 dark:to-teal-950/40">
                    <WandSparkles className="h-24 w-24" />
                  </div>
                </div>

                <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-cyan-100/70 blur-3xl dark:bg-teal-500/10" />
              </section>

              {/* ================= TONE OPTIONS ================= */}
              <section className="mt-6 rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                <h2 className="text-xl font-bold">
                  Choose a tone
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Select the style for the humanized
                  result.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {toneOptions.map((tone) => {
                    const active =
                      selectedTone === tone.key;

                    return (
                      <button
                        key={tone.key}
                        type="button"
                        onClick={() =>
                          setSelectedTone(
                            tone.key
                          )
                        }
                        className={`rounded-2xl border p-4 text-left transition ${
                          active
                            ? "border-teal-400 bg-teal-50 ring-4 ring-teal-100 dark:border-teal-700 dark:bg-teal-500/10 dark:ring-teal-900/30"
                            : "border-slate-200 bg-white hover:border-teal-300 dark:border-slate-700 dark:bg-slate-800"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-semibold">
                            {tone.label}
                          </p>

                          {active && (
                            <Check className="h-5 w-5 text-teal-600" />
                          )}
                        </div>

                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                          {tone.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* ================= TEXT PANELS ================= */}
              <section className="mt-6 grid gap-6 xl:grid-cols-2">
                {/* Original text */}
                <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold">
                        Original Text
                      </h2>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Insert or paste the text you
                        want to improve.
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-teal-600 dark:bg-teal-500/10">
                      <FileText className="h-6 w-6" />
                    </div>
                  </div>

                  <textarea
                    value={originalText}
                    onChange={(event) => {
                      setOriginalText(
                        event.target.value
                      );
                      setHumanizedText("");
                      setStatusMessage("");
                      setCopied(false);
                    }}
                    rows={15}
                    placeholder="Insert text or paste content..."
                    className="mt-5 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 leading-7 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
                  />

                  <div className="mt-3 flex justify-between text-xs text-slate-400">
                    <span>
                      {getWordCount(
                        originalText
                      )}{" "}
                      words
                    </span>

                    <span>
                      {originalText.length}{" "}
                      characters
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handlePaste}
                      className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold transition hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    >
                      <Clipboard className="h-4 w-4 text-teal-600" />
                      Paste from clipboard
                    </button>

                    <button
                      type="button"
                      onClick={handleSampleText}
                      className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold transition hover:border-teal-300 hover:bg-teal-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    >
                      <FileText className="h-4 w-4 text-teal-600" />
                      Try sample text
                    </button>
                  </div>
                </article>

                {/* Humanized result */}
                <article className="rounded-[30px] border border-cyan-200 bg-gradient-to-br from-white to-cyan-50/60 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/30 sm:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold">
                        Humanized Text
                      </h2>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        More natural, more readable,
                        and more like you.
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15">
                      <WandSparkles className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="mt-5 min-h-[374px] rounded-2xl border border-cyan-200 bg-white p-4 leading-7 dark:border-teal-800 dark:bg-slate-800">
                    {humanizedText ? (
                      <p className="whitespace-pre-wrap">
                        {humanizedText}
                      </p>
                    ) : (
                      <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300">
                          <WandSparkles className="h-9 w-9" />
                        </div>

                        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                          Your humanized text will
                          appear here.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex justify-between text-xs text-slate-400">
                    <span>
                      {getWordCount(
                        humanizedText
                      )}{" "}
                      words
                    </span>

                    <span>
                      {humanizedText.length}{" "}
                      characters
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      disabled={!humanizedText}
                      onClick={handleCopy}
                      className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-teal-300 bg-white font-semibold text-teal-700 transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-300"
                    >
                      {copied ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <Clipboard className="h-5 w-5" />
                      )}

                      {copied
                        ? "Copied"
                        : "Copy result"}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 font-semibold transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    >
                      <RefreshCcw className="h-5 w-5" />
                      Reset
                    </button>
                  </div>
                </article>
              </section>

              {/* ================= HUMANIZE BUTTON ================= */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleHumanize}
                  disabled={humanizeDisabled}
                  className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-600 hover:to-emerald-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <WandSparkles
                    className={`h-5 w-5 ${
                      isHumanizing
                        ? "animate-spin"
                        : ""
                    }`}
                  />

                  {isHumanizing
                    ? "Humanizing text..."
                    : "Humanize Text"}
                </button>

                {statusMessage && (
                  <div className="mt-4 rounded-xl bg-cyan-50 px-4 py-3 text-center text-sm text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                    {statusMessage}
                  </div>
                )}
              </div>

              {/* Information */}
              <section className="mt-6 rounded-[26px] border border-cyan-100 bg-gradient-to-r from-cyan-50 to-white p-6 dark:border-teal-900 dark:from-teal-950/40 dark:to-slate-900">
                <h3 className="font-bold text-teal-700 dark:text-teal-300">
                  Private and secure
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  This first version uses local text
                  replacement rules for testing the
                  interface. It is not connected to
                  the humanizing API yet.
                </p>
              </section>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}