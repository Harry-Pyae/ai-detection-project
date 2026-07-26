"use client";

import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Crown,
  Flame,
  GraduationCap,
  History,
  Medal,
  Menu,
  MessageCircle,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  User,
  WandSparkles,
} from "lucide-react";
import UserMenu from "@/components/UserMenu";

const tools = [
  { title: "AI Detection", href: "/detect", icon: Search },
  { title: "AI Masking", href: "/masking", icon: ShieldCheck },
  { title: "AI Humanizing", href: "/humanize", icon: WandSparkles },
  { title: "Quiz", href: "/quiz", icon: GraduationCap },
  { title: "Leaderboard", href: "/leaderboard", icon: Trophy },
];

export default function LeaderboardPage() {
  const { darkMode, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);
  const [streakLeaderboard, setStreakLeaderboard] = useState([]);
  const [tab, setTab] = useState("score");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/quiz/leaderboard")
      .then((r) => r.json())
      .then((data) => {
        if (data.leaderboard) setLeaderboard(data.leaderboard);
        if (data.streakLeaderboard) setStreakLeaderboard(data.streakLeaderboard);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const activeLeaderboard = tab === "score" ? leaderboard : streakLeaderboard;

  return (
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
          className={`fixed inset-y-0 left-0 z-40 h-screen overflow-hidden border-r border-slate-200 bg-white transition-[width,transform] duration-300 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:shrink-0 lg:translate-x-0 ${
            sidebarOpen
              ? "w-[310px] translate-x-0"
              : "w-[310px] -translate-x-full lg:w-0"
          }`}
        >
          <div className="no-scrollbar h-full w-[310px] overflow-y-auto p-5">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 text-teal-600 shadow-sm dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/50">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">AI Tools Hub</h1>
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
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>

            <nav className="mt-6 space-y-2">
              {tools.map((tool) => {
                const Icon = tool.icon;
                const active = tool.href === "/leaderboard";
                return (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className={`flex h-14 items-center gap-3 rounded-2xl border px-4 font-medium shadow-sm transition-all duration-300 ${
                      active
                        ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-500/10 dark:text-teal-300"
                        : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    }`}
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

            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
              No recent activity yet. Start by using one of the tools above.
            </div>
          </div>
        </aside>

        {/* Main content */}
        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-[#f7fafc]/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:h-24 sm:px-8">
            <button
              type="button"
              aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
              onClick={() => setSidebarOpen((current) => !current)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 sm:h-12 sm:w-12 sm:rounded-2xl"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/leaderboard"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-amber-500 shadow-sm transition hover:border-amber-300 hover:text-amber-400 dark:border-slate-700 dark:bg-slate-900 sm:h-12 sm:w-12 sm:rounded-2xl"
                aria-label="Leaderboard"
              >
                <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
              <Link
                href="/quiz"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-amber-500 shadow-sm transition hover:border-amber-300 hover:text-amber-400 dark:border-slate-700 dark:bg-slate-900 sm:h-12 sm:w-12 sm:rounded-2xl"
                aria-label="Take Quiz"
              >
                <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle colour theme"
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:h-12 sm:gap-2 sm:rounded-2xl sm:px-3"
              >
                <Sun className="h-4 w-4 text-amber-500 sm:h-5 sm:w-5" />
                <span className="relative h-5 w-8 rounded-full bg-slate-200 transition dark:bg-teal-600 sm:h-6 sm:w-11">
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all sm:top-1 ${
                      darkMode ? "left-[18px] sm:left-6" : "left-0.5 sm:left-1"
                    }`}
                  />
                </span>
                <Moon className="h-4 w-4 text-slate-500 dark:text-teal-200 sm:h-5 sm:w-5" />
              </button>
              <UserMenu />
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-6 px-4 pb-10 sm:px-8">
            <style>{`
              @keyframes float {
                0%, 100% { transform: translateY(0) rotate(0deg); }
                50% { transform: translateY(-12px) rotate(6deg); }
              }
              @keyframes float-delayed {
                0%, 100% { transform: translateY(0) rotate(0deg); }
                50% { transform: translateY(-16px) rotate(-4deg); }
              }
              @keyframes shimmer {
                0% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
                100% { background-position: 0% 50%; }
              }
              .animate-float { animation: float 4s ease-in-out infinite; }
              .animate-float-delayed { animation: float-delayed 5s ease-in-out infinite; }
              .animate-shimmer {
                background-size: 200% 200%;
                animation: shimmer 6s ease-in-out infinite;
              }
            `}</style>

            {/* Hero */}
            <section className="relative mt-4 overflow-hidden rounded-[30px] border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-amber-900/40 dark:from-slate-900 dark:via-amber-950/10 dark:to-slate-900 sm:mt-6 sm:p-10">
              <div className="pointer-events-none absolute -right-16 top-4 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl dark:bg-amber-500/10" />
              <div className="pointer-events-none absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-orange-200/30 blur-3xl dark:bg-orange-500/10" />

              <div className="pointer-events-none absolute right-12 top-8 hidden sm:block">
                <Sparkles className="animate-float h-8 w-8 text-amber-300/60" />
              </div>
              <div className="pointer-events-none absolute bottom-6 left-16 hidden sm:block">
                <Sparkles className="animate-float-delayed h-6 w-6 text-orange-300/50" />
              </div>

              <div className="relative z-10 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                <div className="animate-float flex h-20 w-20 shrink-0 items-center justify-center rounded-[20px] bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 text-white shadow-lg sm:h-24 sm:w-24">
                  <Trophy className="h-10 w-10 sm:h-12 sm:w-12" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    Leaderboard
                  </h2>
                  <p className="mt-2 text-slate-500 dark:text-slate-400">
                    Top quiz scorers across all users. Take quizzes to climb the ranks!
                  </p>
                </div>
              </div>
            </section>

            {/* Tabs */}
            <div className="flex gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-1.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setTab("score")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  tab === "score"
                    ? "bg-white text-teal-700 shadow-sm dark:bg-slate-900 dark:text-teal-300"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <Trophy className="h-4 w-4" />
                Top Scores
              </button>
              <button
                type="button"
                onClick={() => setTab("streak")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  tab === "streak"
                    ? "bg-white text-orange-600 shadow-sm dark:bg-slate-900 dark:text-orange-400"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <Flame className="h-4 w-4" />
                Best Streaks
              </button>
            </div>

            {/* Leaderboard table */}
            <div className="rounded-[30px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              {loading ? (
                <div className="flex items-center justify-center px-8 py-24">
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-teal-200 border-t-teal-600" />
                    <p className="text-sm text-slate-400">Loading leaderboard...</p>
                  </div>
                </div>
              ) : activeLeaderboard.length === 0 ? (
                <div className="flex flex-col items-center gap-4 px-8 py-16 text-center">
                  <Trophy className="h-16 w-16 text-slate-300 dark:text-slate-600" />
                  <p className="text-lg font-medium text-slate-500 dark:text-slate-400">
                    No {tab === "score" ? "score" : "streak"} data yet.
                  </p>
                  <p className="text-sm text-slate-400 dark:text-slate-500">
                    Be the first to take a quiz!
                  </p>
                  <Link
                    href="/quiz"
                    className="mt-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 px-6 py-3 font-medium text-white shadow-lg shadow-teal-500/20 transition hover:from-teal-600 hover:to-cyan-700"
                  >
                    Take a Quiz
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activeLeaderboard.map((entry, index) => {
                    const rank = index + 1;
                    const isTop3 = rank <= 3;
                    const medalIcons = [
                      <div key="1" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 shadow-md">
                        <Crown className="h-6 w-6 text-white" />
                      </div>,
                      <div key="2" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-slate-300 to-slate-400 shadow-md">
                        <Medal className="h-6 w-6 text-white" />
                      </div>,
                      <div key="3" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 to-amber-700 shadow-md">
                        <Medal className="h-6 w-6 text-white" />
                      </div>,
                    ];
                    const rowBg = [
                      "bg-gradient-to-r from-amber-50/80 via-amber-50/40 to-transparent dark:from-amber-500/8",
                      "bg-gradient-to-r from-slate-50/80 via-slate-50/40 to-transparent dark:from-slate-800/50",
                      "bg-gradient-to-r from-amber-50/40 via-amber-50/20 to-transparent dark:from-amber-900/10",
                    ];

                    return (
                      <div
                        key={entry.userId}
                        className={`flex items-center gap-4 px-6 py-5 sm:px-8 ${
                          isTop3 ? rowBg[index] : ""
                        }`}
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold text-lg">
                          {isTop3 ? medalIcons[index] : (
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              {rank}
                            </span>
                          )}
                        </div>

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-teal-100 to-cyan-100 text-teal-600 ring-2 ring-teal-200 dark:from-teal-500/20 dark:to-cyan-500/20 dark:text-teal-300 dark:ring-teal-800">
                          {entry.avatarUrl ? (
                            <img src={entry.avatarUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <User className="h-5 w-5" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-base font-semibold dark:text-white">
                            {entry.name}
                            {isTop3 && (
                              <span className="ml-2 text-xs font-medium text-slate-400">
                                {rank === 1 ? "1st" : rank === 2 ? "2nd" : "3rd"}
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-slate-400">
                            {tab === "score" ? (
                              <>{entry.percentage}% accuracy &middot; {entry.quizzesTaken} quiz{entry.quizzesTaken !== 1 ? "zes" : ""}</>
                            ) : (
                              <><Flame className="mr-0.5 inline h-3.5 w-3.5 text-orange-400" /> {entry.bestStreak} day best streak &middot; {entry.percentage}% accuracy</>
                            )}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          {tab === "score" ? (
                            <>
                              <p className="text-xl font-bold text-teal-600 dark:text-teal-300">{entry.totalScore}</p>
                              <p className="text-xs text-slate-400">total points</p>
                            </>
                          ) : (
                            <>
                              <p className="flex items-center justify-end gap-1 text-xl font-bold text-orange-500 dark:text-orange-400">
                                <Flame className="h-5 w-5" /> {entry.bestStreak}
                              </p>
                              <p className="text-xs text-slate-400">best streak</p>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
