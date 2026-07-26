"use client";

import Link from "next/link";
import UserMenu from "@/components/UserMenu";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clipboard,
  Download,
  FileText,
  GraduationCap,
  History,
  Image as ImageIcon,
  Menu,
  MessageCircle,
  Moon,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  WandSparkles,
  X,
  Upload,
  Trophy,
} from "lucide-react";

const navigationItems = [
  { title: "AI Detection", href: "/detect", icon: Search },
  { title: "AI Masking", href: "/masking", icon: ShieldCheck },
  { title: "AI Humanizing", href: "/humanize", icon: WandSparkles },
  { title: "Quiz", href: "/quiz", icon: GraduationCap },
  { title: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { title: "FAQ & Feedback", href: "/feedback", icon: MessageCircle },
];

const maskingModes = [
  { key: "text", label: "Text Masking", icon: FileText, description: "Rewrite AI-generated text patterns" },
  { key: "image", label: "Image Masking", icon: ImageIcon, description: "Perturb images to evade detection" },
];

const maskingLevels = [
  { key: "light", label: "Light", description: "Minimal changes" },
  { key: "balanced", label: "Balanced", description: "Moderate transformation" },
  { key: "strong", label: "Strong", description: "Aggressive rewriting" },
];

const textReplacementRules = {
  light: [
    ["Furthermore", "Also"],
    ["Additionally", "In addition"],
    ["In conclusion", "To conclude"],
    ["It is important to note that", "It is worth noting that"],
    ["utilize", "use"],
    ["demonstrates", "shows"],
    ["significant", "notable"],
    ["numerous", "several"],
    ["therefore", "thus"],
    ["consequently", "as a result"],
    ["overall", "all things considered"],
    ["for instance", "for example"],
    ["In today's world", "Today"],
    ["in order to", "to"],
  ],
  balanced: [
    ["Furthermore", "On top of that"],
    ["Additionally", "Another point is that"],
    ["In conclusion", "Taking everything together"],
    ["It is important to note that", "One thing to keep in mind is that"],
    ["It is worth noting that", "It helps to remember that"],
    ["utilize", "use"],
    ["demonstrates", "makes clear"],
    ["significant", "important"],
    ["numerous", "many"],
    ["therefore", "so"],
    ["consequently", "because of this"],
    ["overall", "when you look at the big picture"],
    ["for instance", "as an example"],
    ["In today's world", "The way things are now"],
    ["in order to", "so that"],
    ["This highlights", "This shows"],
    ["It is essential to", "We need to"],
    ["It is crucial that", "It really matters that"],
  ],
  strong: [
    ["Furthermore", "There is another angle to this"],
    ["Additionally", "On top of all that"],
    ["In conclusion", "Looking at everything together"],
    ["It is important to note that", "One useful point here is that"],
    ["It is worth noting that", "A helpful thing to realise is that"],
    ["utilize", "work with"],
    ["demonstrates", "helps show"],
    ["significant", "meaningful"],
    ["numerous", "a wide range of"],
    ["therefore", "because of this"],
    ["consequently", "that is why"],
    ["overall", "when you consider all of this"],
    ["for instance", "take this example"],
    ["In today's world", "The way things are today"],
    ["in order to", "with the aim of"],
    ["This highlights", "This makes it easier to see"],
    ["It is essential to", "It is really necessary to"],
    ["it is crucial that", "it makes a real difference that"],
    ["paradigm shift", "major change in thinking"],
    ["cutting-edge", "latest"],
    ["leverage", "make the most of"],
    ["facilitate", "help with"],
    ["optimize", "get the best out of"],
    ["transformative", "game-changing"],
    ["groundbreaking", "very new and important"],
    ["state-of-the-art", "most advanced"],
    ["synergy", "combined effect"],
    ["robust", "strong and reliable"],
    ["streamline", "make smoother"],
  ],
};

const imageLevels = {
  light: { noise: 8, temp: 5, quality: 0.92 },
  balanced: { noise: 18, temp: 12, quality: 0.85 },
  strong: { noise: 32, temp: 22, quality: 0.75 },
};

function getWordCount(text) {
  if (!text.trim()) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function applyReplacements(text, rules) {
  let output = text;
  rules.forEach((pair) => {
    const [original, replacement] = pair;
    if (original && replacement) {
      output = output.replaceAll(original, replacement);
      output = output.replaceAll(original.toLowerCase(), replacement.toLowerCase());
    }
  });
  return output;
}

function restructureSentences(text, level) {
  if (level === "light") return text;
  const sentences = text.split(/(?<=[.!?])\s+/);
  return sentences
    .map((s, i) => {
      let s2 = s;
      if (level === "strong" && s2.length > 60 && Math.random() < 0.3) {
        const mid = Math.floor(s2.length / 2);
        const breakPoint = s2.indexOf(", ", mid - 15);
        if (breakPoint > 0 && breakPoint < s2.length - 10) {
          s2 = s2.slice(0, breakPoint) + ".\n" + s2.slice(breakPoint + 2).replace(/^[a-z]/, (c) => c.toUpperCase());
        }
      }
      if (i > 0 && level !== "light") {
        const starters = ["Interestingly, ", "Notably, ", "It is worth adding that ", "Also, ", "On a related note, "];
        if (Math.random() < 0.2) {
          s2 = starters[Math.floor(Math.random() * starters.length)] + s2[0].toLowerCase() + s2.slice(1);
        }
      }
      return s2;
    })
    .join(" ");
}

function createMaskedText(text, level) {
  let output = text.trim();
  const rules = textReplacementRules[level] || textReplacementRules.balanced;
  output = applyReplacements(output, rules);
  output = restructureSentences(output, level);
  return output;
}

function applyImageMask(canvas, level) {
  const ctx = canvas.getContext("2d");
  const { noise, temp, quality } = imageLevels[level] || imageLevels.balanced;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    if (noise > 0) {
      data[i] += Math.round((Math.random() - 0.5) * noise);
      data[i + 1] += Math.round((Math.random() - 0.5) * noise);
      data[i + 2] += Math.round((Math.random() - 0.5) * noise);
    }
    if (temp !== 0) {
      data[i] += temp;
      data[i + 2] -= temp;
    }
  }
  ctx.putImageData(imageData, 0, 0);

  const seed = Math.floor(quality * 100);
  for (let i = 0; i < data.length; i += 4) {
    const quant = 8 - Math.floor(seed / 14);
    data[i] = Math.round(data[i] / quant) * quant;
    data[i + 1] = Math.round(data[i + 1] / quant) * quant;
    data[i + 2] = Math.round(data[i + 2] / quant) * quant;
  }
  ctx.putImageData(imageData, 0, 0);
}

export default function MaskingPage() {
  const { darkMode, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [maskingMode, setMaskingMode] = useState("text");

  const [originalText, setOriginalText] = useState("");
  const [maskedText, setMaskedText] = useState("");
  const [maskingLevel, setMaskingLevel] = useState("balanced");

  const [selectedFile, setSelectedFile] = useState(null);
  const [originalImageUrl, setOriginalImageUrl] = useState(null);
  const [maskedImageUrl, setMaskedImageUrl] = useState(null);
  const [imageLevel, setImageLevel] = useState("balanced");

  const [isMasking, setIsMasking] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const [historyItems, setHistoryItems] = useState([]);
  const [historySearch, setHistorySearch] = useState("");
  const [imageHistory, setImageHistory] = useState([]);

  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem("ai-masking-history");
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) setHistoryItems(parsed);
      }
    } catch {}
    if (user) {
      fetch("/api/masking")
        .then((r) => r.json())
        .then((data) => {
          if (data.history) setImageHistory(data.history);
        })
        .catch(() => {});
    } else {
      try {
        const saved = localStorage.getItem("ai-masking-image-history");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setImageHistory(parsed.map((item) => ({ ...item, originalUrl: null, maskedUrl: null })));
        }
      } catch {}
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem("ai-masking-history", JSON.stringify(historyItems));
  }, [historyItems]);

  useEffect(() => {
    if (!user) {
      try {
        const meta = imageHistory.map(({ id, title, time, strength }) => ({ id, title, time, strength }));
        localStorage.setItem("ai-masking-image-history", JSON.stringify(meta));
      } catch {}
    }
  }, [imageHistory, user]);

  const filteredHistory = useMemo(() => {
    return historyItems.filter((item) =>
      item.title.toLowerCase().includes(historySearch.toLowerCase())
    );
  }, [historyItems, historySearch]);

  const filteredImageHistory = useMemo(() => {
    const search = historySearch.toLowerCase();
    return imageHistory.filter((item) =>
      item.title.toLowerCase().includes(search)
    );
  }, [imageHistory, historySearch]);

  function handleFileSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setOriginalImageUrl(URL.createObjectURL(file));
    setMaskedImageUrl(null);
    setStatusMessage("");
  }

  function removeSelectedFile() {
    setSelectedFile(null);
    setOriginalImageUrl(null);
    setMaskedImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setStatusMessage("");
  }

  async function handleMaskText() {
    if (!originalText.trim()) {
      setStatusMessage("Enter some text before masking.");
      return;
    }
    setIsMasking(true);
    setStatusMessage("Masking AI-style patterns...");
    setCopied(false);
    await new Promise((r) => setTimeout(r, 700));
    const result = createMaskedText(originalText, maskingLevel);
    setMaskedText(result);
    const strength = maskingLevel.charAt(0).toUpperCase() + maskingLevel.slice(1);
    setHistoryItems((items) => [
      {
        id: Date.now(),
        title: originalText.trim().slice(0, 36) || "New masking result",
        time: "Just now",
        strength,
        originalText,
        maskedText: result,
        maskingLevel,
      },
      ...items,
    ]);
    setStatusMessage("Masking complete.");
    setIsMasking(false);
  }

  async function handleMaskImage() {
    if (!selectedFile || !originalImageUrl) {
      setStatusMessage("Upload an image before masking.");
      return;
    }
    setIsMasking(true);
    setStatusMessage("Applying anti-detection perturbations...");
    await new Promise((r) => setTimeout(r, 500));

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = originalImageUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    applyImageMask(canvas, imageLevel);
    canvasRef.current = canvas;

    const maskedUrl = canvas.toDataURL("image/png");
    setMaskedImageUrl(maskedUrl);

    const strength = imageLevel.charAt(0).toUpperCase() + imageLevel.slice(1);
    const title = selectedFile.name || "Image masking";

    const entry = { id: Date.now(), title, time: "Just now", strength };

    if (user) {
      try {
        const toBlob = (dataUrl) => fetch(dataUrl).then((r) => r.blob());
        const [originalBlob, maskedBlob] = await Promise.all([
          toBlob(originalImageUrl),
          toBlob(maskedUrl),
        ]);

        const uploadFile = async (blob, name) => {
          const fd = new FormData();
          fd.append("file", blob, name);
          const res = await fetch("/api/upload", { method: "POST", body: fd });
          if (!res.ok) throw new Error("Upload failed");
          return res.json();
        };

        const [origResult, maskResult] = await Promise.all([
          uploadFile(originalBlob, `original_${selectedFile.name}`),
          uploadFile(maskedBlob, `masked_${selectedFile.name}`),
        ]);

        const dbRes = await fetch("/api/masking", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            strength,
            originalImageUrl: origResult.url,
            originalImagePath: origResult.path,
            maskedImageUrl: maskResult.url,
            maskedImagePath: maskResult.path,
          }),
        });

        if (dbRes.ok) {
          const dbData = await dbRes.json();
          entry.id = dbData.history.id;
          entry.originalUrl = origResult.url;
          entry.maskedUrl = maskResult.url;
          setImageHistory((items) => [entry, ...items]);
          setStatusMessage(`Image masked (${strength}) and saved.`);
        } else {
          throw new Error("DB save failed");
        }
      } catch {
        entry.originalUrl = originalImageUrl;
        entry.maskedUrl = maskedUrl;
        setImageHistory((items) => [entry, ...items]);
        setStatusMessage(`Image masked (${strength}) but could not save to server.`);
      }
    } else {
      entry.originalUrl = originalImageUrl;
      entry.maskedUrl = maskedUrl;
      setImageHistory((items) => [entry, ...items]);
      setStatusMessage(`Image masked (${strength}). Anti-detection perturbations applied.`);
    }

    setIsMasking(false);
  }

  function handleDownload() {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = "masked-image.png";
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  }

  function handleCopy() {
    if (!maskedText) return;
    navigator.clipboard.writeText(maskedText).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      },
      () => setStatusMessage("Could not copy the result.")
    );
  }

  function handleReset() {
    setOriginalText("");
    setMaskedText("");
    setStatusMessage("");
    setCopied(false);
    removeSelectedFile();
  }

  function handleSelectHistory(item) {
    if (!item.originalText || !item.maskedText) return;
    setOriginalText(item.originalText);
    setMaskedText(item.maskedText);
    setMaskingLevel(item.maskingLevel || "balanced");
    setStatusMessage("");
    setCopied(false);
  }

  function handleSelectImageHistory(item) {
    if (!item.maskedUrl) {
      setStatusMessage("Image data is no longer available (session ended). Mask a new image to continue.");
      return;
    }
    setOriginalImageUrl(item.originalUrl);
    setMaskedImageUrl(item.maskedUrl);
    setStatusMessage("");
  }

  function handleDeleteHistory(id, event) {
    event.stopPropagation();
    setHistoryItems((items) => items.filter((item) => item.id !== id));
  }

  function handleDeleteImageHistory(id) {
    setImageHistory((items) => items.filter((item) => item.id !== id));
    if (user) {
      fetch("/api/masking", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      }).catch(() => {});
    }
  }

  const maskDisabled = isMasking || (maskingMode === "text" && originalText.trim().length === 0);
  const imageMaskDisabled = isMasking || !selectedFile;

  return (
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

        <aside
          className={`fixed inset-y-0 left-0 z-40 h-screen overflow-hidden border-r border-slate-200 bg-white transition-[width,transform] duration-300 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:shrink-0 lg:translate-x-0 ${
            sidebarOpen ? "w-[310px] translate-x-0" : "w-[310px] -translate-x-full lg:w-0"
          }`}
        >
          <div className="no-scrollbar h-full w-[310px] overflow-y-auto p-5">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-200 bg-gradient-to-br from-white to-cyan-50 text-teal-600 shadow-sm dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/50">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-xl font-bold">AI Tools Hub</h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Your AI companion</p>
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

            <nav className="mt-6 space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/masking";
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

            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Masking History</h2>
              <History className="h-5 w-5 text-teal-600" />
            </div>

            <div className="relative mt-4">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search history"
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
              />
            </div>

            <div className="mt-4 space-y-2">
              {maskingMode === "text" ? (
                filteredHistory.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    No matching history found.
                  </div>
                ) : (
                  filteredHistory.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectHistory(item)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleSelectHistory(item); }}
                      className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition hover:border-teal-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{item.strength} • {item.time}</p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete history item"
                        onClick={(e) => handleDeleteHistory(item.id, e)}
                        className="rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )
              ) : (
                filteredImageHistory.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    No image history yet.
                  </div>
                ) : (
                  filteredImageHistory.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelectImageHistory(item)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleSelectImageHistory(item); }}
                      className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition hover:border-teal-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300">
                        <ImageIcon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.title}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{item.strength} • {item.time}</p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete image history"
                        onClick={() => handleDeleteImageHistory(item.id)}
                        className="rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )
              )}
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-[#f7fafc]/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:h-24 sm:px-8">
            <button
              type="button"
              aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
              onClick={() => setSidebarOpen((c) => !c)}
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
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle colour theme"
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:h-12 sm:gap-2 sm:rounded-2xl sm:px-3"
              >
                <Sun className="h-4 w-4 text-amber-500 sm:h-5 sm:w-5" />
                <span className="relative h-5 w-9 rounded-full bg-slate-200 transition dark:bg-teal-600 sm:h-6 sm:w-11">
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all sm:top-1 ${darkMode ? "left-[18px] sm:left-6" : "left-0.5 sm:left-1"}`} />
                </span>
                <Moon className="h-4 w-4 text-slate-500 dark:text-teal-200 sm:h-5 sm:w-5" />
              </button>
              <UserMenu />
            </div>
          </header>

          <div className="mx-auto max-w-7xl px-4 pb-10 pt-4 sm:px-8 sm:pt-6">
            {/* Hero */}
            <section className="relative overflow-hidden rounded-[24px] sm:rounded-[30px] border border-cyan-100 bg-white p-7 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:bg-slate-900 sm:p-10">
              <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
                <div className="max-w-xl">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-200 bg-white text-teal-600 shadow-sm dark:border-teal-800 dark:bg-slate-900">
                    <ShieldCheck className="h-7 w-7" />
                  </div>
                  <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                    Mask AI{" "}
                    <span className="text-teal-600 dark:text-teal-300">Content</span>
                  </h1>
                  <p className="mt-4 max-w-lg leading-7 text-slate-500 dark:text-slate-400">
                    Mask text and images to evade AI detection. Multi-modal protection against content scanners.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <Check className="h-4 w-4 text-teal-600" />
                      Text rewriting
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <Sparkles className="h-4 w-4 text-teal-600" />
                      Image perturbation
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <ShieldCheck className="h-4 w-4 text-teal-600" />
                      Anti-detection blend
                    </div>
                  </div>
                </div>
                <div className="flex h-48 w-full max-w-xs items-center justify-center rounded-[40px] border border-cyan-200 bg-gradient-to-br from-white to-cyan-50 text-teal-600 shadow-xl dark:border-teal-800 dark:from-slate-900 dark:to-teal-950/40">
                  <ShieldCheck className="h-24 w-24" />
                </div>
              </div>
              <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-cyan-100/70 blur-3xl dark:bg-teal-500/10" />
            </section>

            {/* Mode selector */}
            <section className="mt-6 rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <div className="grid gap-3 sm:grid-cols-2">
                {maskingModes.map((mode) => {
                  const Icon = mode.icon;
                  const active = maskingMode === mode.key;
                  return (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => {
                        setMaskingMode(mode.key);
                        setStatusMessage("");
                        handleReset();
                      }}
                      className={`rounded-2xl border p-4 text-left transition-all duration-300 ${
                        active
                          ? "border-teal-400 bg-teal-50 ring-4 ring-teal-100 dark:border-teal-700 dark:bg-teal-500/10 dark:ring-teal-900/30"
                          : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          active ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold">{mode.label}</p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{mode.description}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Text masking section */}
            {maskingMode === "text" && (
              <>
                <section className="mt-6 rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                  <h2 className="text-xl font-bold">Masking strength</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Choose how aggressively patterns should be transformed.
                  </p>
                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    {maskingLevels.map((level) => {
                      const active = maskingLevel === level.key;
                      return (
                        <button
                          key={level.key}
                          type="button"
                          onClick={() => setMaskingLevel(level.key)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            active
                              ? "border-teal-400 bg-teal-50 ring-4 ring-teal-100 dark:border-teal-700 dark:bg-teal-500/10 dark:ring-teal-900/30"
                              : "border-slate-200 bg-white hover:border-teal-300 dark:border-slate-700 dark:bg-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-semibold">{level.label}</p>
                            {active && <Check className="h-5 w-5 text-teal-600" />}
                          </div>
                          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{level.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="mt-6 grid gap-6 xl:grid-cols-2">
                  <article className="rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold">Original Text</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Paste the content you want to mask.</p>
                      </div>
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-teal-600 dark:bg-teal-500/10">
                        <FileText className="h-6 w-6" />
                      </div>
                    </div>
                    <textarea
                      value={originalText}
                      onChange={(e) => { setOriginalText(e.target.value); setStatusMessage(""); }}
                      rows={15}
                      placeholder="Paste your AI-generated or AI-style text here..."
                      className="mt-5 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 leading-7 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
                    />
                    <div className="mt-3 flex justify-between text-xs text-slate-400">
                      <span>{getWordCount(originalText)} words</span>
                      <span>{originalText.length} characters</span>
                    </div>
                  </article>

                  <article className="rounded-[24px] sm:rounded-[30px] border border-cyan-200 bg-gradient-to-br from-white to-cyan-50/60 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:from-slate-900 dark:to-teal-950/30 sm:p-8">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-xl font-bold">Masked Text</h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Transformed result appears here.</p>
                      </div>
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15">
                        <ShieldCheck className="h-6 w-6" />
                      </div>
                    </div>
                    <div className="mt-5 min-h-[374px] rounded-2xl border border-cyan-200 bg-white p-4 leading-7 dark:border-teal-800 dark:bg-slate-800">
                      {maskedText ? (
                        <p className="whitespace-pre-wrap">{maskedText}</p>
                      ) : (
                        <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
                          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan-100 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300">
                            <ShieldCheck className="h-9 w-9" />
                          </div>
                          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Your masked text will appear here.</p>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 flex justify-between text-xs text-slate-400">
                      <span>{getWordCount(maskedText)} words</span>
                      <span>{maskedText.length} characters</span>
                    </div>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        disabled={!maskedText}
                        onClick={handleCopy}
                        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-teal-300 bg-white font-semibold text-teal-700 transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-300"
                      >
                        {copied ? <Check className="h-5 w-5" /> : <Clipboard className="h-5 w-5" />}
                        {copied ? "Copied" : "Copy result"}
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

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={handleMaskText}
                    disabled={maskDisabled}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-600 px-6 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-600 hover:to-teal-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className={`h-5 w-5 ${isMasking ? "animate-spin" : ""}`} />
                    {isMasking ? "Masking text..." : "Mask Text"}
                  </button>
                  {statusMessage && (
                    <div className="mt-4 rounded-xl bg-cyan-50 px-4 py-3 text-center text-sm text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                      {statusMessage}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Image masking section */}
            {maskingMode === "image" && (
              <>
                <section className="mt-6 rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                  <h2 className="text-xl font-bold">Perturbation strength</h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Controls the intensity of anti-detection image modifications.
                  </p>
                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    {maskingLevels.map((level) => {
                      const active = imageLevel === level.key;
                      return (
                        <button
                          key={level.key}
                          type="button"
                          onClick={() => setImageLevel(level.key)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            active
                              ? "border-teal-400 bg-teal-50 ring-4 ring-teal-100 dark:border-teal-700 dark:bg-teal-500/10 dark:ring-teal-900/30"
                              : "border-slate-200 bg-white hover:border-teal-300 dark:border-slate-700 dark:bg-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-semibold">{level.label}</p>
                            {active && <Check className="h-5 w-5 text-teal-600" />}
                          </div>
                          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{level.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="mt-6 rounded-[24px] sm:rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                  {/* Upload area */}
                  {!selectedFile ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="flex min-h-64 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-cyan-300 bg-cyan-50/50 p-8 transition hover:border-teal-400 hover:bg-cyan-50 dark:border-teal-800 dark:bg-teal-950/20 dark:hover:border-teal-600"
                    >
                      <div className="text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-sm dark:bg-slate-800">
                          <Upload className="h-9 w-9" />
                        </div>
                        <p className="mt-5 font-semibold">Click to upload an image</p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">JPG, PNG, or WebP supported</p>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ImageIcon className="h-5 w-5 text-teal-600" />
                          <span className="font-semibold truncate">{selectedFile.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={removeSelectedFile}
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-6 grid gap-6 xl:grid-cols-2">
                        <div>
                          <p className="mb-3 text-sm font-semibold text-slate-500 dark:text-slate-400">Original</p>
                          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                            <img src={originalImageUrl} alt="Original" className="w-full object-contain max-h-80" />
                          </div>
                        </div>
                        <div>
                          <p className="mb-3 text-sm font-semibold text-slate-500 dark:text-slate-400">Masked</p>
                          <div className="overflow-hidden rounded-2xl border border-cyan-200 bg-white dark:border-teal-800 dark:bg-slate-800">
                            {maskedImageUrl ? (
                              <img src={maskedImageUrl} alt="Masked" className="w-full object-contain max-h-80" />
                            ) : (
                              <div className="flex min-h-[200px] items-center justify-center">
                                <p className="text-sm text-slate-400">Apply masking to see result</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <button
                          type="button"
                          onClick={handleMaskImage}
                          disabled={imageMaskDisabled}
                          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:from-cyan-600 hover:to-teal-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Sparkles className={`h-5 w-5 ${isMasking ? "animate-spin" : ""}`} />
                          {isMasking ? "Perturbing image..." : "Mask Image"}
                        </button>
                        {maskedImageUrl && (
                          <button
                            type="button"
                            onClick={handleDownload}
                            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-teal-300 bg-white px-5 font-semibold text-teal-700 transition hover:bg-teal-50 dark:border-teal-800 dark:bg-slate-900 dark:text-teal-300"
                          >
                            <Download className="h-5 w-5" />
                            Download
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {statusMessage && (
                    <div className="mt-4 rounded-xl bg-cyan-50 px-4 py-3 text-center text-sm text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                      {statusMessage}
                    </div>
                  )}
                </section>

                <section className="mt-6 rounded-[24px] sm:rounded-[30px] border border-cyan-100 bg-gradient-to-r from-cyan-50 to-white p-6 dark:border-teal-900 dark:from-teal-950/40 dark:to-slate-900">
                  <h3 className="font-bold text-teal-700 dark:text-teal-300">How image masking works</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Subtle pixel-level noise, color temperature shifts, and quantization artifacts are applied
                    to the image. These modifications are invisible to the human eye but disrupt the statistical
                    patterns that multimodal AI detectors rely on. Metadata is stripped automatically.
                  </p>
                </section>
              </>
            )}

            {/* Important note */}
            <section className="mt-6 rounded-[26px] border border-cyan-100 bg-gradient-to-r from-cyan-50 to-white p-6 dark:border-teal-900 dark:from-teal-950/40 dark:to-slate-900">
              <h3 className="font-bold text-teal-700 dark:text-teal-300">Note</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Text masking uses local replacement rules. Image masking applies canvas-based perturbations
                directly in your browser — no data is uploaded to any server.
              </p>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
