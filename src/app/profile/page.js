"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Sparkles,
  User,
  Mail,
  Camera,
  Save,
  Loader2,
  ShieldCheck,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export default function ProfilePage() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [message, setMessage] = useState("");

  async function loadProfile() {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setFullName(data.profile?.full_name || "");
        setAvatarUrl(data.profile?.avatar_url || "");
      }
    } catch {} finally {
      setLoadingProfile(false);
    }
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    loadProfile();
  }, [user, authLoading]);

  async function handleSave() {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: fullName }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save");
      }
      setMessage("Profile updated.");
    } catch (err) {
      setMessage(err.message);
    }
    setSaving(false);
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "avatars");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }
      const data = await res.json();
      setAvatarUrl(data.url);
      setMessage("Avatar updated.");
    } catch (err) {
      setMessage(err.message);
    }
    setUploading(false);
  }

  if (authLoading || loadingProfile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7fafc] dark:bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7fafc] px-4 py-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:py-8">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800 sm:h-12 sm:w-12 sm:rounded-2xl"
            aria-label="Back to home"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:h-12 sm:rounded-2xl"
            >
              <Sun className="h-4 w-4 text-amber-500 sm:h-5 sm:w-5" />
              <span className="relative h-6 w-11 rounded-full bg-slate-200 transition dark:bg-teal-600">
                <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${darkMode ? "left-6" : "left-1"}`} />
              </span>
              <Moon className="h-4 w-4 text-slate-500 dark:text-teal-200 sm:h-5 sm:w-5" />
            </button>
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-teal-200 bg-white text-teal-600 shadow-sm dark:border-teal-800 dark:bg-slate-900">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="hidden text-left sm:block">
                <p className="font-bold dark:text-white">AI Tools Hub</p>
                <p className="text-xs text-slate-400">Your AI companion</p>
              </div>
            </Link>
          </div>
        </header>

        {/* Profile card */}
        <section className="mt-10 overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-[0_25px_90px_rgba(15,23,42,0.12)] dark:border-slate-700 dark:bg-slate-900">
          <div className="bg-gradient-to-br from-cyan-50 via-white to-teal-50 px-5 py-7 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/40 sm:px-8 sm:py-10">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              {/* Avatar */}
              <div className="relative">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white shadow-lg dark:border-slate-700">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-10 w-10 text-slate-400" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
                  ) : (
                    <Camera className="h-4 w-4 text-slate-500" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>

              <div className="text-center sm:text-left">
                <h1 className="text-2xl font-bold dark:text-white">{fullName || "Your Profile"}</h1>
                <p className="mt-1 text-sm text-slate-500">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-6 p-6 sm:p-8">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold dark:text-slate-300">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-slate-500 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-400">Email cannot be changed.</p>
            </div>

            <div>
              <label htmlFor="fullName" className="mb-2 block text-sm font-semibold dark:text-slate-300">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-teal-600" />
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-teal-900/40"
                />
              </div>
            </div>

            {message && (
              <div
                className={`rounded-2xl px-4 py-3 text-sm ${
                  message.includes("failed") || message.includes("Error")
                    ? "bg-red-50 text-red-700"
                    : "bg-teal-50 text-teal-700"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 active:scale-[0.99] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Save className="h-5 w-5" />
              )}
              Save Changes
            </button>

            <div className="border-t border-slate-200 pt-6 dark:border-slate-700">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await signOut();
                    router.push("/");
                  } catch {}
                }}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:bg-transparent dark:hover:bg-red-950/30"
              >
                Sign Out
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Your data is stored securely. Profile information and scan
                  history are private to your account.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
