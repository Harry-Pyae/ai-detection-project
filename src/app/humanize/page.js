"use client";

import Link from "next/link";
import UserMenu from "@/components/UserMenu";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "@/context/ThemeContext";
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
  WandSparkles,
  Waves,
  X,
  Trophy,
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
    title: "Leaderboard",
    href: "/leaderboard",
    icon: Trophy,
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



const commonReplacements = [
  [/In today's rapidly evolving world/gi, "These days"],
  [/In today’s rapidly evolving world/gi, "These days"],
  [/\bartificial intelligence\b/gi, "AI"],
  [/has become an indispensable force/gi, "is becoming a major part of daily life"],
  [/It is important to note that/gi, "The good news is that"],
  [/it is important to note that/gi, "the good news is that"],
  [/numerous benefits/gi, "real advantages"],
  [/ranging from/gi, "including"],
  [/enhanced decision.making/gi, "smarter decisions"],
  [/\bFurthermore\b/gi, "Also"],
  [/\bAdditionally\b/gi, "On top of that"],
  [/In conclusion/gi, "Overall"],
  [/in conclusion/gi, "overall"],
  [/\bultilize\b/gi, "use"],
  [/\bdemonstrates\b/gi, "shows"],
  [/\bsignificant\b/gi, "important"],
  [/\btherefore\b/gi, "so"],
  [/\bconsequently\b/gi, "as a result"],
  [/\bnevertheless\b/gi, "even so"],
  [/\bnotwithstanding\b/gi, "despite that"],
  [/\bendeavor\b/gi, "try"],
  [/\bcommence\b/gi, "start"],
  [/\bfacilitate\b/gi, "help"],
  [/\bimplement\b/gi, "put in place"],
  [/\boptimize\b/gi, "improve"],
  [/\bleverage\b/gi, "use"],
  [/\bparadigm\b/gi, "model"],
  [/\binnovative\b/gi, "new"],
  [/\bcutting.edge\b/gi, "leading"],
  [/\bgroundbreaking\b/gi, "important"],
  [/\bstate.of.the.art\b/gi, "modern"],
  [/\bgame.changer\b/gi, "big change"],
  [/\bdisruptive\b/gi, "transformative"],
  [/\brobust\b/gi, "strong"],
  [/\bscalable\b/gi, "flexible"],
  [/\bseamless\b/gi, "smooth"],
  [/\bstreamline\b/gi, "simplify"],
  [/\bsynergy\b/gi, "cooperation"],
  [/\bholistic\b/gi, "complete"],
  [/\bdynamic\b/gi, "active"],
  [/\bdelve into\b/gi, "explore"],
  [/\belucidate\b/gi, "explain"],
  [/\bnecessitate\b/gi, "require"],
  [/\bparamount\b/gi, "essential"],
  [/\bpivotal\b/gi, "key"],
  [/\bsubstantiate\b/gi, "support"],
  [/\butilize\b/gi, "use"],
];

function applyReplacements(text, rules) {
  let output = text;
  rules.forEach(([pattern, replacement]) => {
    output = output.replace(pattern, replacement);
  });
  return output;
}

function addContractions(text) {
  return text
    .replace(/\bhe is\b/gi, "he's")
    .replace(/\bshe is\b/gi, "she's")
    .replace(/\bit is\b/gi, "it's")
    .replace(/\bthat is\b/gi, "that's")
    .replace(/\bthere is\b/gi, "there's")
    .replace(/\bhere is\b/gi, "here's")
    .replace(/\bwhat is\b/gi, "what's")
    .replace(/\bwho is\b/gi, "who's")
    .replace(/\bwhere is\b/gi, "where's")
    .replace(/\bwhen is\b/gi, "when's")
    .replace(/\bwhy is\b/gi, "why's")
    .replace(/\bhow is\b/gi, "how's")
    .replace(/\bi am\b/gi, "I am")
    .replace(/\byou are\b/gi, "you're")
    .replace(/\bwe are\b/gi, "we're")
    .replace(/\bthey are\b/gi, "they're")
    .replace(/\bis not\b/gi, "isn't")
    .replace(/\bare not\b/gi, "aren't")
    .replace(/\bwas not\b/gi, "wasn't")
    .replace(/\bwere not\b/gi, "weren't")
    .replace(/\bdo not\b/gi, "don't")
    .replace(/\bdoes not\b/gi, "doesn't")
    .replace(/\bdid not\b/gi, "didn't")
    .replace(/\bhave not\b/gi, "haven't")
    .replace(/\bhas not\b/gi, "hasn't")
    .replace(/\bhad not\b/gi, "hadn't")
    .replace(/\bwill not\b/gi, "won't")
    .replace(/\bwould not\b/gi, "wouldn't")
    .replace(/\bcould not\b/gi, "couldn't")
    .replace(/\bshould not\b/gi, "shouldn't")
    .replace(/\bcannot\b/gi, "can't");
}

function varySentenceOpeners(text) {
  const starters = [
    "Actually,", "Honestly,", "To be honest,", "The thing is,",
    "You see,", "Here's the deal:", "I'd say", "In my experience,",
    "When you think about it,", "At the end of the day,",
    "What I mean is,", "Essentially,", "Simply put,",
  ];
  const sentences = text.split(/(?<=[.!?])\s+/);
  if (sentences.length <= 1) return text;
  return sentences.map((s, i) => {
    if (i === 0 || s.length < 30) return s;
    if (Math.random() > 0.35) return s;
    const starter = starters[Math.floor(Math.random() * starters.length)];
    return starter + " " + s.charAt(0).toLowerCase() + s.slice(1);
  }).join(" ");
}

function breakLongSentences(text) {
  const sentences = text.split(/(?<=[.!?])\s+/);
  return sentences.map((s) => {
    if (s.length < 100 || !s.match(/,/)) return s;
    const breakWords = ["and", "but", "or", "so", "because", "which", "that", "while"];
    for (const w of breakWords) {
      const regex = new RegExp(`,\\s+(${w})\\s+`, "i");
      const match = s.match(regex);
      if (match && s.length > 80) {
        return s.replace(regex, ". " + match[1].charAt(0).toUpperCase() + match[1].slice(1) + " ");
      }
    }
    return s;
  }).join(" ");
}

function getWordCount(text) {
  if (!text.trim()) return 0;

  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function humanizeNatural(text) {
  let output = applyReplacements(text.trim(), commonReplacements);

  output = output
    .replace(/\bwhich is transforming\b/gi, "and it is changing")
    .replace(/\bthe way we live, work, and communicate\b/gi, "how we live, work, and talk to one another")
    .replace(/\bincreased efficiency\b/gi, "saving time and getting more done");

  output = addContractions(output);
  output = breakLongSentences(output);
  output = varySentenceOpeners(output);
  output = output.replace(/\bin order to\b/gi, "to");

  return output;
}

function humanizeFriendly(text) {
  let output = humanizeNatural(text);

  output = output
    .replace(/\bThe good news is that\b/gi, "One great thing is that")
    .replace(/\bOverall\b/gi, "When you look at it all")
    .replace(/\bimportant\b/gi, "helpful")
    .replace(/\bmajor part\b/gi, "big part")
    .replace(/\bpeople\b/gi, "all of us")
    .replace(/\bprovide\b/gi, "give")
    .replace(/\bobtain\b/gi, "get")
    .replace(/\bassist\b/gi, "help")
    .replace(/\bregarding\b/gi, "about")
    .replace(/\bhowever\b/gi, "but")
    .replace(/\bthus\b/gi, "so")
    .replace(/\bwill be able to\b/gi, "can");

  output = addContractions(output);

  const friendlyMarkers = [
    "Honestly,", "I think", "To me,", "If you ask me,",
    "You know,", "The way I see it,", "I believe",
  ];
  const sentences = output.split(/(?<=[.!?])\s+/);
  if (sentences.length > 1) {
    const idx = Math.floor(sentences.length / 2);
    const marker = friendlyMarkers[Math.floor(Math.random() * friendlyMarkers.length)];
    sentences[idx] = marker + " " + sentences[idx].charAt(0).toLowerCase() + sentences[idx].slice(1);
  }

  return sentences.join(" ");
}

function humanizeProfessional(text) {
  let output = applyReplacements(text.trim(), [
    [/In today's rapidly evolving world/gi, "In the current environment"],
    [/In today’s rapidly evolving world/gi, "In the current environment"],
    [/\bartificial intelligence\b/gi, "artificial intelligence"],
    [/has become an indispensable force/gi, "has become an essential technology"],
    [/It is important to note that/gi, "It is also worth recognizing that"],
    [/numerous benefits/gi, "several practical benefits"],
    [/ranging from/gi, "including"],
    [/enhanced decision.making/gi, "more informed decision-making"],
    [/\bFurthermore\b/gi, "Moreover"],
    [/\bAdditionally\b/gi, "In addition"],
    [/In conclusion/gi, "In summary"],
    [/in conclusion/gi, "in summary"],
    [/\butilize\b/gi, "use"],
  ]);

  output = output
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => {
      if (sentence.length < 80) return sentence;
      return sentence.replace(
        /,\s+(and|but|so|because)\s+/i,
        ". $1 "
      );
    })
    .join(" ");

  return output;
}

function humanizeSimple(text) {
  let output = applyReplacements(text.trim(), [
    [/In today's rapidly evolving world/gi, "Today"],
    [/In today’s rapidly evolving world/gi, "Today"],
    [/\bartificial intelligence\b/gi, "AI"],
    [/has become an indispensable force/gi, "has become very important"],
    [/It is important to note that/gi, "It is also useful to know that"],
    [/numerous benefits/gi, "many benefits"],
    [/ranging from/gi, "such as"],
    [/increased efficiency/gi, "saving time"],
    [/enhanced decision.making/gi, "making better decisions"],
    [/\bFurthermore\b/gi, "Also"],
    [/\bAdditionally\b/gi, "Also"],
    [/In conclusion/gi, "To sum up"],
    [/in conclusion/gi, "to sum up"],
    [/\butilize\b/gi, "use"],
    [/\bdemonstrates\b/gi, "shows"],
    [/\bsignificant\b/gi, "important"],
  ]);

  output = output
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => {
      if (sentence.length < 120) return sentence;
      return sentence.replace(
        /,\s+(and|but|while|which)\s+/i,
        ". $1 "
      );
    })
    .join(" ");

  output = addContractions(output);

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
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [originalText, setOriginalText] = useState("");
  const [humanizedText, setHumanizedText] = useState("");
  const [selectedTone, setSelectedTone] =
    useState("natural");

  const [historyItems, setHistoryItems] =
    useState([]);
  const [historySearch, setHistorySearch] =
    useState("");

  const [isHumanizing, setIsHumanizing] =
    useState(false);
  const [statusMessage, setStatusMessage] =
    useState("");
  const [copied, setCopied] = useState(false);

  const { darkMode, toggleTheme } = useTheme();

  useEffect(() => {
    if (user) {
      fetch("/api/humanize")
        .then((r) => r.json())
        .then((data) => {
          if (data.history) setHistoryItems(data.history);
        })
        .catch(() => {});
    } else {
      try {
        const savedHistory = localStorage.getItem("ai-humanizing-history");
        if (savedHistory) {
          const parsed = JSON.parse(savedHistory);
          if (Array.isArray(parsed)) setHistoryItems(parsed);
        }
      } catch {}
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem("ai-humanizing-history", JSON.stringify(historyItems));
    }
  }, [historyItems, user]);

  const filteredHistory = useMemo(() => {
    return historyItems.filter((item) =>
      item.title
        .toLowerCase()
        .includes(historySearch.toLowerCase())
    );
  }, [historyItems, historySearch]);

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

    if (user) {
      try {
        const res = await fetch("/api/humanize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: newHistoryItem.title,
            tone: formattedTone,
            selectedTone,
            originalText,
            humanizedText: result,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          newHistoryItem.id = data.history.id;
        }
      } catch {}
    }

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

    if (user) {
      fetch("/api/humanize", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      }).catch(() => {});
    }
  }

  const humanizeDisabled =
    isHumanizing ||
    originalText.trim().length === 0;

  return (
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
            <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-[#f7fafc]/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:h-24 sm:px-8">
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
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 sm:h-12 sm:w-12 sm:rounded-2xl"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3">
                <Link
                  href="/leaderboard"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-amber-500 shadow-sm transition hover:border-amber-300 hover:text-amber-400 dark:border-slate-700 dark:bg-slate-900 sm:h-12 sm:w-12 sm:rounded-2xl"
                  aria-label="Leaderboard"
                >
                  <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />
                </Link>
                {/* Theme switch */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle colour theme"
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:h-12 sm:gap-2 sm:rounded-2xl sm:px-3"
                >
                  <Sun className="h-4 w-4 text-amber-500 sm:h-5 sm:w-5" />

                  <span className="relative h-5 w-9 rounded-full bg-slate-200 transition dark:bg-teal-600 sm:h-6 sm:w-11">
                    <span
                      className={`absolute top-1 h-3 w-3 rounded-full bg-white shadow transition-all sm:h-4 sm:w-4 ${
                        darkMode
                          ? "left-[14px] sm:left-6"
                          : "left-1"
                      }`}
                    />
                  </span>

                  <Moon className="h-4 w-4 text-slate-500 dark:text-teal-200 sm:h-5 sm:w-5" />
                </button>

                <UserMenu />
              </div>
            </header>

            <div className="mx-auto max-w-7xl px-4 pb-10 pt-4 sm:px-8 sm:pt-6">
              {/* ================= HERO ================= */}
              <section className="relative overflow-hidden rounded-[24px] sm:rounded-[30px] border border-cyan-100 bg-white p-7 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:bg-slate-900 sm:p-10">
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
              <section className="mt-6 rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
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
                <article className="rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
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


                  </div>
                </article>

                {/* Humanized result */}
                <article className="rounded-[24px] sm:rounded-[30px] border border-cyan-200 bg-gradient-to-br from-white to-cyan-50/60 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/30 sm:p-8">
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
  );
}