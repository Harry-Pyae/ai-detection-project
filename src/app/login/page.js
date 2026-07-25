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
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { signIn, signUp, signInWithOAuth } = useAuth();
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
    <main className="relative min-h-screen overflow-hidden bg-[#f7fafc] px-4 py-8 text-slate-900">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-cyan-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Top bar */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50"
            aria-label="Return to main menu"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-200 bg-white text-teal-600 shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>

            <div className="hidden text-left sm:block">
              <p className="font-bold">AI Tools Hub</p>
              <p className="text-xs text-slate-400">
                Your AI companion
              </p>
            </div>
          </Link>
        </header>

        {/* Login card */}
        <section className="mx-auto mt-10 grid max-w-4xl overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_25px_90px_rgba(15,23,42,0.12)] md:grid-cols-[0.9fr_1.1fr]">
          {/* Left visual panel */}
          <div className="relative hidden min-h-[650px] overflow-hidden bg-gradient-to-br from-cyan-50 via-white to-teal-50 p-10 md:flex md:flex-col md:justify-between">
            <div>
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-200 bg-white text-teal-600 shadow-sm">
                <Sparkles className="h-7 w-7" />
              </div>

              <h1 className="mt-8 text-4xl font-bold tracking-tight">
                Detect AI with confidence
              </h1>

              <p className="mt-4 max-w-sm leading-7 text-slate-500">
                Sign in to save detection history, continue quizzes,
                build streaks, and access your progress across devices.
              </p>
            </div>

            <div className="relative mx-auto flex h-52 w-52 items-center justify-center rounded-[42px] border border-teal-200 bg-white/80 text-teal-600 shadow-2xl backdrop-blur">
              <Sparkles className="absolute left-5 top-5 h-5 w-5" />
              <ShieldCheck className="h-24 w-24" />
              <Sparkles className="absolute bottom-6 right-5 h-5 w-5" />
            </div>

            <div className="rounded-2xl border border-teal-100 bg-white/70 p-4 backdrop-blur">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />

                <p className="text-sm leading-6 text-slate-500">
                  Your scan history and quiz progress will be linked
                  securely to your account.
                </p>
              </div>
            </div>
          </div>

          {/* Form panel */}
          <div className="p-6 sm:p-10">
            {/* Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setStatusMessage("");
                }}
                className={`relative flex h-14 items-center justify-center gap-2 font-semibold transition ${
                  mode === "signin"
                    ? "text-teal-600"
                    : "text-slate-400 hover:text-slate-600"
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
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Sign Up

                {mode === "signup" && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-teal-500" />
                )}
              </button>
            </div>

            <div className="mt-9">
              <h2 className="text-3xl font-bold">
                {mode === "signin"
                  ? "Welcome back"
                  : "Create your account"}
              </h2>

              <p className="mt-2 text-slate-500">
                {mode === "signin"
                  ? "Sign in to continue to AI Tools Hub."
                  : "Join to save your scans and quiz progress."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold"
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
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold"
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
                    className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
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
                className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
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
                  ? "bg-red-50 text-red-700"
                  : "bg-teal-50 text-teal-700"
              }`}>
                {statusMessage}
              </div>
            )}

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-sm text-slate-400">or</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => handleOAuth("google")}
                  disabled={submitting}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white font-semibold shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <Globe className="h-5 w-5" />
                  Continue with Google
                </button>

                <button
                  type="button"
                  onClick={() => handleOAuth("apple")}
                  disabled={submitting}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white font-semibold shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
                >
                  <Apple className="h-6 w-6" />
                  Continue with Apple
                </button>
            </div>

            <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />

                <p className="text-sm leading-6 text-slate-500">
                  Two-step verification can be enabled later from
                  account security settings.
                </p>
              </div>
            </div>
          </div>
        </section>

        <p className="mt-8 text-center text-xs leading-6 text-slate-400">
          By continuing, you agree to the Terms of Service and
          Privacy Policy.
        </p>
      </div>
    </main>
  );
}