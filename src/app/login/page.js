"use client";

import { Globe, Apple } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export default function LoginPage() {
  const { signIn, signUp, signInWithOAuth } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const router = useRouter();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage("");

    if (!email.trim()) {
      setStatusMessage("Enter your email address.");
      return;
    }

    if (!password.trim()) {
      setStatusMessage("Enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "signin") {
        await signIn(email, password);
      } else {
        await signUp(email, password);
        setStatusMessage(
          "Check your email for a confirmation link before signing in."
        );
        setSubmitting(false);
        return;
      }
      router.push("/");
    } catch (err) {
      setStatusMessage(err.message || "Something went wrong.");
    }
    setSubmitting(false);
  }

  async function handleOAuth(provider) {
    setStatusMessage("");
    setSubmitting(true);
    try {
      await signInWithOAuth(provider);
    } catch (err) {
      setStatusMessage(err.message || "OAuth sign-in failed.");
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7fafc] px-4 py-6 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-8">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-cyan-100/60 blur-3xl dark:bg-cyan-500/10" />
      <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl dark:bg-teal-500/10" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            aria-label="Return to main menu"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="flex items-center gap-2">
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

            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-200 bg-white text-teal-600 shadow-sm dark:border-teal-800 dark:bg-slate-900">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="hidden text-left sm:block">
                <p className="font-bold dark:text-white">AI Tools Hub</p>
                <p className="text-xs text-slate-400">
                  Your AI companion
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* Login card */}
        <section className="mx-auto mt-8 grid max-w-4xl overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_25px_90px_rgba(15,23,42,0.12)] dark:border-slate-700 dark:bg-slate-900 sm:mt-10 md:grid-cols-[0.9fr_1.1fr]">
          {/* Left visual panel */}
          <div className="relative hidden min-h-[650px] overflow-hidden bg-gradient-to-br from-cyan-50 via-white to-teal-50 p-10 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/40 md:flex md:flex-col md:justify-between">
            <div>
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-200 bg-white text-teal-600 shadow-sm dark:border-teal-800 dark:bg-slate-900">
                <Sparkles className="h-7 w-7" />
              </div>

              <h1 className="mt-8 text-4xl font-bold tracking-tight dark:text-white">
                Detect AI with confidence
              </h1>

              <p className="mt-4 max-w-sm leading-7 text-slate-500 dark:text-slate-400">
                Sign in to save detection history, continue quizzes,
                build streaks, and access your progress across devices.
              </p>
            </div>

            <div className="relative mx-auto flex h-52 w-52 items-center justify-center rounded-[42px] border border-teal-200 bg-white/80 text-teal-600 shadow-2xl backdrop-blur dark:border-teal-800 dark:bg-slate-900/80">
              <Sparkles className="absolute left-5 top-5 h-5 w-5" />
              <ShieldCheck className="h-24 w-24" />
              <Sparkles className="absolute bottom-6 right-5 h-5 w-5" />
            </div>

            <div className="rounded-2xl border border-teal-100 bg-white/70 p-4 backdrop-blur dark:border-teal-800 dark:bg-slate-900/70">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Your scan history and quiz progress will be linked
                  securely to your account.
                </p>
              </div>
            </div>
          </div>

          {/* Form panel */}
          <div className="p-6 sm:p-8 lg:p-10">
            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setStatusMessage("");
                }}
                className={`relative flex h-14 items-center justify-center gap-2 font-semibold transition ${
                  mode === "signin"
                    ? "text-teal-600"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
              >
                Sign In
                {mode === "signin" && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-teal-500" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setStatusMessage("");
                }}
                className={`relative flex h-14 items-center justify-center gap-2 font-semibold transition ${
                  mode === "signup"
                    ? "text-teal-600"
                    : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
              >
                Sign Up
                {mode === "signup" && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-teal-500" />
                )}
              </button>
            </div>

            <div className="mt-7 sm:mt-9">
              <h2 className="text-2xl font-bold sm:text-3xl">
                {mode === "signin"
                  ? "Welcome back"
                  : "Create your account"}
              </h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400">
                {mode === "signin"
                  ? "Sign in to continue to AI Tools Hub."
                  : "Join to save your scans and quiz progress."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold dark:text-slate-300"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-teal-600" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) =>
                      setEmail(event.target.value)
                    }
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-teal-900/40"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold dark:text-slate-300"
                  >
                    Password
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      className="text-sm font-medium text-teal-600 hover:text-teal-700"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>

                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-teal-600" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder={
                      mode === "signin"
                        ? "Enter your password"
                        : "Create a password"
                    }
                    autoComplete={
                      mode === "signin"
                        ? "current-password"
                        : "new-password"
                    }
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-teal-900/40"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-300"
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {mode === "signin" ? "Signing in..." : "Creating account..."}
                  </span>
                ) : (
                  <>
                    {mode === "signin" ? "Sign In" : "Create Account"}
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </form>

            {statusMessage && (
              <div className={`mt-4 rounded-2xl px-4 py-3 text-sm ${
                statusMessage.includes("failed") || statusMessage.includes("Invalid") || statusMessage.includes("wrong")
                  ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"
                  : "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300"
              }`}>
                {statusMessage}
              </div>
            )}

            <div className="my-6 flex items-center gap-4 sm:my-7">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
              <span className="text-sm text-slate-400">or</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            </div>

            <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => handleOAuth("google")}
                  disabled={submitting}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white font-semibold shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <Globe className="h-5 w-5" />
                  Continue with Google
                </button>

                <button
                  type="button"
                  onClick={() => handleOAuth("apple")}
                  disabled={submitting}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white font-semibold shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <Apple className="h-6 w-6" />
                  Continue with Apple
                </button>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50 sm:mt-7">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Two-step verification can be enabled later from
                  account security settings.
                </p>
              </div>
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-xs leading-6 text-slate-400 sm:mt-8">
          By continuing, you agree to the Terms of Service and
          Privacy Policy.
        </p>
      </div>
    </main>
  );
}
