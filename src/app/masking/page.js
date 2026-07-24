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
  Moon,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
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

const starterHistory = [
  {
    id: 1,
    title: "Marketing introduction",
    time: "10m ago",
    strength: "Balanced",
  },
  {
    id: 2,
    title: "Product description",
    time: "Yesterday",
    strength: "Strong",
  },
];

const maskingLevels = [
  {
    key: "light",
    label: "Light",
    description: "Small wording changes",
  },
  {
    key: "balanced",
    label: "Balanced",
    description: "Moderate pattern masking",
  },
  {
    key: "strong",
    label: "Strong",
    description: "More noticeable rewriting",
  },
];

const replacementRules = {
  light: [
    ["Furthermore", "Also"],
    ["Additionally", "In addition"],
    ["In conclusion", "To conclude"],
    [
      "It is important to note that",
      "It is worth noting that",
    ],
    ["utilize", "use"],
    ["demonstrates", "shows"],
  ],

  balanced: [
    ["Furthermore", "On top of that"],
    ["Additionally", "Another point is that"],
    ["In conclusion", "Overall"],
    [
      "It is important to note that",
      "One thing to keep in mind is that",
    ],
    ["utilize", "use"],
    ["demonstrates", "makes clear"],
    ["significant", "important"],
    ["numerous", "many"],
    ["therefore", "so"],
  ],

  strong: [
    ["Furthermore", "There is another side to this"],
    ["Additionally", "There is also"],
    [
      "In conclusion",
      "Looking at everything together",
    ],
    [
      "It is important to note that",
      "One useful point here is that",
    ],
    ["utilize", "work with"],
    ["demonstrates", "helps show"],
    ["significant", "meaningful"],
    ["numerous", "a wide range of"],
    ["therefore", "because of this"],
    [
      "This highlights",
      "This makes it easier to see",
    ],
    ["In today's world", "Today"],
  ],
};

function createMaskedText(text, level) {
  let output = text.trim();

  replacementRules[level].forEach(
    ([original, replacement]) => {
      output = output.replaceAll(original, replacement);
      output = output.replaceAll(
        original.toLowerCase(),
        replacement.toLowerCase()
      );
    }
  );

  if (level === "strong") {
    output = output
      .split(/(?<=[.!?])\s+/)
      .map((sentence, index) => {
        if (index % 2 === 1 && sentence.length > 35) {
          return sentence.replace(
            /^([A-Z][^,]{8,40}),\s*/,
            "$1. "
          );
        }

        return sentence;
      })
      .join(" ");
  }

  return output;
}

function getWordCount(text) {
  if (!text.trim()) return 0;

  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export default function MaskingPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [originalText, setOriginalText] = useState("");
  const [maskedText, setMaskedText] = useState("");
  const [maskingLevel, setMaskingLevel] =
    useState("balanced");

  const [isMasking, setIsMasking] = useState(false);
  const [statusMessage, setStatusMessage] =
    useState("");
  const [copied, setCopied] = useState(false);

  const [historyItems, setHistoryItems] =
    useState(starterHistory);
  const [historySearch, setHistorySearch] =
    useState("");

  useEffect(() => {
    const savedTheme = localStorage.getItem(
      "ai-tools-theme"
    );

    if (savedTheme === "dark") {
      setDarkMode(true);
    }

    try {
      const savedHistory = localStorage.getItem(
        "ai-masking-history"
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
      "ai-masking-history",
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

  async function handleMaskText() {
    if (!originalText.trim()) {
      setStatusMessage(
        "Enter some text before masking."
      );
      return;
    }

    setIsMasking(true);
    setStatusMessage(
      "Masking AI-style patterns..."
    );
    setCopied(false);

    await new Promise((resolve) =>
      window.setTimeout(resolve, 700)
    );

    const result = createMaskedText(
      originalText,
      maskingLevel
    );

    setMaskedText(result);

    const formattedStrength =
      maskingLevel.charAt(0).toUpperCase() +
      maskingLevel.slice(1);

    const newHistoryItem = {
      id: Date.now(),
      title:
        originalText.trim().slice(0, 36) ||
        "New masking result",
      time: "Just now",
      strength: formattedStrength,
      originalText,
      maskedText: result,
      maskingLevel,
    };

    setHistoryItems((items) => [
      newHistoryItem,
      ...items,
    ]);

    setStatusMessage("Masking complete.");
    setIsMasking(false);
  }

  async function handleCopy() {
    if (!maskedText) return;

    try {
      await navigator.clipboard.writeText(maskedText);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      setStatusMessage(
        "Could not copy the result."
      );
    }
  }

  function handleReset() {
    setOriginalText("");
    setMaskedText("");
    setStatusMessage("");
    setCopied(false);
  }

  function handleSelectHistory(item) {
    if (!item.originalText || !item.maskedText) {
      return;
    }

    setOriginalText(item.originalText);
    setMaskedText(item.maskedText);
    setMaskingLevel(
      item.maskingLevel || "balanced"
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

  const maskDisabled =
    isMasking || originalText.trim().length === 0;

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
                    item.href === "/masking";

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
                  Masking History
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
                  placeholder="Search masking history"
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
                      <ShieldCheck className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {item.title}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-400">
                        {item.strength} • {item.time}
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
                    No matching masking history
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

                {/* Sign in */}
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
                  <div className="max-w-xl">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-200 bg-white text-teal-600 shadow-sm dark:border-teal-800 dark:bg-slate-900">
                      <ShieldCheck className="h-7 w-7" />
                    </div>

                    <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                      Mask AI{" "}
                      <span className="text-teal-600 dark:text-teal-300">
                        Patterns
                      </span>
                    </h1>

                    <p className="mt-4 max-w-lg leading-7 text-slate-500 dark:text-slate-400">
                      Mask likely AI patterns for
                      study, review, and side-by-side
                      comparison.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <Check className="h-4 w-4 text-teal-600" />
                        Identify AI patterns
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <Sparkles className="h-4 w-4 text-teal-600" />
                        Mask with precision
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        <FileText className="h-4 w-4 text-teal-600" />
                        Compare side-by-side
                      </div>
                    </div>
                  </div>

                  <div className="flex h-48 w-full max-w-xs items-center justify-center rounded-[40px] border border-cyan-200 bg-gradient-to-br from-white to-cyan-50 text-teal-600 shadow-xl dark:border-teal-800 dark:from-slate-900 dark:to-teal-950/40">
                    <ShieldCheck className="h-24 w-24" />
                  </div>
                </div>

                <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-cyan-100/70 blur-3xl dark:bg-teal-500/10" />
              </section>

              {/* ================= MASKING LEVELS ================= */}
              <section className="mt-6 rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                <div>
                  <h2 className="text-xl font-bold">
                    Masking strength
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Choose how strongly the text
                    should be transformed.
                  </p>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-3">
                  {maskingLevels.map((level) => {
                    const active =
                      maskingLevel === level.key;

                    return (
                      <button
                        key={level.key}
                        type="button"
                        onClick={() =>
                          setMaskingLevel(
                            level.key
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
                            {level.label}
                          </p>

                          {active && (
                            <Check className="h-5 w-5 text-teal-600" />
                          )}
                        </div>

                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                          {level.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* ================= EDITOR ================= */}
              <section className="mt-6 grid gap-6 xl:grid-cols-2">
                {/* Original text */}
                <article className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold">
                        Original Text
                      </h2>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Paste the content you want
                        to mask.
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
                      setStatusMessage("");
                    }}
                    rows={15}
                    placeholder="Paste your AI-generated or AI-style text here..."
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
                </article>

                {/* Masked result */}
                <article className="rounded-[30px] border border-cyan-200 bg-gradient-to-br from-white to-cyan-50/60 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/30 sm:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold">
                        Masked Text
                      </h2>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        The transformed result will
                        appear here.
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                  </div>

                  <div className="mt-5 min-h-[374px] rounded-2xl border border-cyan-200 bg-white p-4 leading-7 dark:border-teal-800 dark:bg-slate-800">
                    {maskedText ? (
                      <p className="whitespace-pre-wrap">
                        {maskedText}
                      </p>
                    ) : (
                      <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300">
                          <ShieldCheck className="h-9 w-9" />
                        </div>

                        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                          Your masked text will
                          appear here.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex justify-between text-xs text-slate-400">
                    <span>
                      {getWordCount(maskedText)}{" "}
                      words
                    </span>

                    <span>
                      {maskedText.length}{" "}
                      characters
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      disabled={!maskedText}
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

              {/* ================= MAIN ACTION ================= */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleMaskText}
                  disabled={maskDisabled}
                  className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-600 px-6 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-600 hover:to-teal-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles
                    className={`h-5 w-5 ${
                      isMasking
                        ? "animate-spin"
                        : ""
                    }`}
                  />

                  {isMasking
                    ? "Masking text..."
                    : "Mask Text"}
                </button>

                {statusMessage && (
                  <div className="mt-4 rounded-xl bg-cyan-50 px-4 py-3 text-center text-sm text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                    {statusMessage}
                  </div>
                )}
              </div>

              {/* Information box */}
              <section className="mt-6 rounded-[26px] border border-cyan-100 bg-gradient-to-r from-cyan-50 to-white p-6 dark:border-teal-900 dark:from-teal-950/40 dark:to-slate-900">
                <h3 className="font-bold text-teal-700 dark:text-teal-300">
                  Important
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  This version uses local replacement
                  rules for interface testing. It is
                  not connected to the masking API yet.
                </p>
              </section>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}