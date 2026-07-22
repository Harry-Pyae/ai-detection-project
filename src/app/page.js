"use client";

import { useEffect, useRef, useState } from "react";
import {
  AudioWaveform,
  Bot,
  FileText,
  Image as ImageIcon,
  Menu,
  Moon,
  Paperclip,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Video,
  X,
} from "lucide-react";

const starterHistory = [
  { id: 1, title: "Product Launch Blog Post", type: "Text", time: "2m ago" },
  { id: 2, title: "Mountain Photo.jpg", type: "Image", time: "1h ago" },
  { id: 3, title: "Research Summary.pdf", type: "Text", time: "3h ago" },
  { id: 4, title: "Meeting Recording.m4a", type: "Audio", time: "5h ago" },
  { id: 5, title: "AI Robot Concept.png", type: "Image", time: "Yesterday" },
  { id: 6, title: "Marketing Notes.txt", type: "Text", time: "2d ago" },
];

function TypeIcon({ type, className = "" }) {
  if (type === "Image") return <ImageIcon className={className} />;
  if (type === "Audio") return <AudioWaveform className={className} />;
  if (type === "Video") return <Video className={className} />;
  return <FileText className={className} />;
}

function HistoryThumbnail({ item }) {
  const bg = {
    Text: "bg-amber-100 text-amber-600 dark:bg-amber-500/15",
    Image: "bg-cyan-100 text-cyan-600 dark:bg-cyan-500/15",
    Audio: "bg-violet-100 text-violet-600 dark:bg-violet-500/15",
    Video: "bg-rose-100 text-rose-600 dark:bg-rose-500/15",
  };

  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        bg[item.type] || "bg-slate-100 text-slate-600"
      }`}
    >
      <TypeIcon type={item.type} className="h-5 w-5" />
    </div>
  );
}

function Gauge({ value }) {
  const r = 54;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(value ?? 0, 0), 1);
  const offset = circumference * (1 - clamped);

  let color = "stroke-teal-500";
  if (value > 0.5) color = "stroke-amber-500";
  if (value > 0.75) color = "stroke-rose-500";

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="140" height="140" className="-rotate-90">
        <circle
          cx="70" cy="70" r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-slate-100 dark:text-slate-700"
        />
        <circle
          cx="70" cy="70" r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className={`transition-all duration-1000 ${color}`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-3xl font-bold tabular-nums">
        {Math.round(value * 100)}%
      </span>
    </div>
  );
}

function ImageHeatmap({ src, regions }) {
  if (!regions || regions.length === 0) return null;

  return (
    <div className="relative inline-block max-w-full">
      <img
        src={src}
        alt="Analyzed"
        className="max-h-80 w-full rounded-xl object-contain"
      />
      {regions.map((r, i) => (
        <div
          key={i}
          className="absolute border-2 border-rose-500/70 bg-rose-500/15 rounded-lg pointer-events-none"
          style={{
            left: `${r.x * 100}%`,
            top: `${r.y * 100}%`,
            width: `${r.w * 100}%`,
            height: `${r.h * 100}%`,
          }}
          title={r.label}
        />
      ))}
    </div>
  );
}

function HighlightedText({ text, sections }) {
  if (!sections || sections.length === 0) {
    return <p className="whitespace-pre-wrap text-sm">{text}</p>;
  }

  const sorted = [...sections].sort((a, b) => a.start - b.start);
  const segments = [];
  let cursor = 0;

  for (const sec of sorted) {
    if (sec.start > cursor) {
      segments.push({ text: text.slice(cursor, sec.start), highlight: false });
    }
    segments.push({
      text: text.slice(sec.start, sec.end),
      highlight: true,
      label: sec.label,
    });
    cursor = sec.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlight: false });
  }

  return (
    <div className="max-h-48 overflow-y-auto rounded-xl bg-slate-50 p-4 text-left text-sm leading-relaxed dark:bg-slate-800/50">
      {segments.map((seg, i) =>
        seg.highlight ? (
          <span
            key={i}
            className="bg-amber-200/70 text-amber-900 rounded px-0.5 dark:bg-amber-500/30 dark:text-amber-200"
            title={seg.label}
          >
            {seg.text}
          </span>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </div>
  );
}

function CategoryBars({ categories }) {
  if (!categories || categories.length === 0) return null;

  return (
    <div className="space-y-4">
      {categories.map((cat) => {
        const pct = Math.round(cat.score * 100);
        return (
          <div key={cat.label}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {cat.label}
              </span>
              <span className="text-sm font-bold tabular-nums text-slate-500 dark:text-slate-400">
                {pct}%
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${pct}%`,
                  background:
                    pct > 75
                      ? "linear-gradient(90deg, #fb923c, #f43f5e)"
                      : pct > 50
                        ? "linear-gradient(90deg, #34d399, #fb923c)"
                        : "linear-gradient(90deg, #2dd4bf, #34d399)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function safe(arr) {
  return Array.isArray(arr) ? arr : [];
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// async function extractVideoFrames(src, count = 6) {
//   const video = document.createElement("video");
//   video.crossOrigin = "anonymous";
//   video.src = src;
//   video.muted = true;
//   video.preload = "auto";
//
//   await new Promise((resolve, reject) => {
//     video.addEventListener("loadedmetadata", resolve, { once: true });
//     video.addEventListener("error", reject, { once: true });
//   });
//
//   const duration = video.duration;
//   const step = duration / (count + 1);
//   const canvas = document.createElement("canvas");
//   const ctx = canvas.getContext("2d");
//   const frames = [];
//
//   for (let i = 0; i < count; i++) {
//     const time = step * (i + 1);
//     video.currentTime = time;
//     await new Promise((resolve) => {
//       video.addEventListener("seeked", resolve, { once: true });
//     });
//     canvas.width = video.videoWidth || 640;
//     canvas.height = video.videoHeight || 360;
//     ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
//     frames.push({ timestamp: time, dataUrl: canvas.toDataURL("image/jpeg", 0.85) });
//   }
//
//   video.pause();
//   video.removeAttribute("src");
//   return frames;
// }

function ResultCard({ result, previewItem, textContent }) {
  if (!result || typeof result !== "object") return null;

  const confidence = typeof result.confidence === "number" ? result.confidence : 0;
  const regions = safe(result.regions);
  const highlightedSections = safe(result.highlightedSections);
  const highlightedFrames = safe(result.highlightedFrames);
  const categories = safe(result.categories);
  const analysis = typeof result.analysis === "string" ? result.analysis : "";

  const hasImageOverlay = previewItem?.preview && regions.length > 0;
  const hasTextHighlight = !previewItem?.preview && highlightedSections.length > 0;
  const hasVideoFrames = false;

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-col items-center gap-2">
        <Gauge value={confidence} />
        <span className="text-sm text-slate-500 dark:text-slate-400 -mt-1">
          AI likelihood
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            width: `${confidence * 100}%`,
            background:
              confidence > 0.75
                ? "linear-gradient(90deg, #fb923c, #f43f5e)"
                : confidence > 0.5
                  ? "linear-gradient(90deg, #34d399, #fb923c)"
                  : "linear-gradient(90deg, #2dd4bf, #34d399)",
          }}
        />
      </div>

      {hasImageOverlay && (
        <ImageHeatmap src={previewItem.preview} regions={regions} />
      )}

      {hasTextHighlight && textContent && (
        <HighlightedText text={textContent} sections={highlightedSections} />
      )}

      {hasVideoFrames && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/30">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
            Highlighted Frames
          </h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {highlightedFrames.map((f, i) => (
              f.dataUrl ? (
                <div key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                  <img
                    src={f.dataUrl}
                    alt={`Frame at ${formatTime(f.timestamp)}`}
                    className="aspect-video w-full object-cover"
                  />
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-xs text-slate-500">
                      {formatTime(f.timestamp)}
                    </span>
                    <span className="text-xs font-bold text-rose-500">
                      {Math.round(f.confidence * 100)}%
                    </span>
                  </div>
                </div>
              ) : null
            ))}
          </div>
        </div>
      )}

      {categories.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/30">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
            Category Analysis
          </h3>
          <CategoryBars categories={categories} />
        </div>
      )}

      {analysis && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-400">
            Summary
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {analysis}
          </p>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [historyItems, setHistoryItems] = useState(starterHistory);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ai-detection-history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setHistoryItems(parsed);
        }
      }
    } catch {}
  }, []);
  const [historySearch, setHistorySearch] = useState("");
  const [selectedHistory, setSelectedHistory] = useState(null);

  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [detectMode, setDetectMode] = useState("text");

  const fileInputRef = useRef(null);

  useEffect(() => {
    const clean = historyItems.map(({ preview, ...rest }) => rest);
    localStorage.setItem("ai-detection-history", JSON.stringify(clean));
  }, [historyItems]);

  const filteredHistory = historyItems.filter((item) =>
    item.title.toLowerCase().includes(historySearch.toLowerCase())
  );

  function getFileType(file) {
    if (file.type.startsWith("video/")) return "Video";
    if (file.type.startsWith("audio/")) return "Audio";
    if (file.type.startsWith("image/")) return "Image";
    if (file.type.startsWith("text/")) return "Text";
    return "File";
  }

  function handleFileSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const type = getFileType(file);
    const preview =
      type === "Image" || type === "Audio" || type === "Video"
        ? URL.createObjectURL(file)
        : null;

    setSelectedFile({ file, type, preview });
    setSelectedHistory(null);
    setStatusMessage("");
  }

  function removeSelectedFile() {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleDeleteHistory(id, event) {
    event.stopPropagation();
    setHistoryItems((items) => items.filter((item) => item.id !== id));
    if (selectedHistory?.id === id) setSelectedHistory(null);
  }

  async function handleAnalyze() {
    const hasMessage = message.trim().length > 0;
    const hasFile = !!selectedFile;

    if (detectMode === "text" && !hasMessage && !hasFile) {
      setStatusMessage("Enter some text or attach a file.");
      return;
    }
    if (detectMode !== "text" && !hasFile) {
      setStatusMessage("Attach a file to analyze.");
      return;
    }

    const type =
      detectMode === "image" ? "Image"
        : detectMode === "audio" ? "Audio"
          : selectedFile ? selectedFile.type : "Text";

    const title =
      selectedFile?.file?.name || message.trim().slice(0, 38) || "New scan";

    const newItem = {
      id: Date.now(),
      title,
      type,
      time: "Just now",
      preview: selectedFile?.preview || null,
      textContent: message.trim() || null,
    };

    setHistoryItems((items) => [newItem, ...items]);
    setSelectedHistory(newItem);
    setIsAnalyzing(true);
    setStatusMessage("Analyzing...");

    try {
      let payload;
      if (selectedFile?.type === "Image" && selectedFile.preview) {
        const resp = await fetch(selectedFile.preview);
        const blob = await resp.blob();
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
        payload = { type: "image", content: base64 };
      } else if (selectedFile?.type === "Audio") {
        const resp = await fetch(selectedFile.preview);
        const blob = await resp.blob();
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
        payload = { type: "audio", content: base64 };
      } else if (/*selectedFile?.type === "Video"*/ false) {
        const frames = await extractVideoFrames(selectedFile.preview, 6);
        payload = { type: "video", frames };
      } else {
        payload = {
          type: "text",
          content: message.trim() || selectedFile?.file?.name || "",
        };
      }

      const res = await fetch("/api/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatusMessage(data.error || "Analysis failed.");
        setIsAnalyzing(false);
        return;
      }

      const completedItem = { ...newItem, result: data };

      setHistoryItems((items) =>
        items.map((item) =>
          item.id === newItem.id ? completedItem : item
        )
      );
      setSelectedHistory(completedItem);

      setStatusMessage(
        data.mock
          ? "Demo result (set GROQ_API_KEY in .env.local for live analysis)."
          : "Analysis complete."
      );

      setMessage("");
      removeSelectedFile();
    } catch {
      setStatusMessage("Network error. Is the server running?");
    }

    setIsAnalyzing(false);
  }

  const activeResult = selectedHistory?.result || null;
  const previewItem = selectedFile || selectedHistory || null;
  const textContent = selectedHistory?.textContent || message.trim() || null;

  const acceptMap = {
    text: "image/*,video/*,.txt,.pdf",
    image: "image/*",
    audio: "audio/*",
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <main className="h-screen overflow-hidden bg-[#f7fafc] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        <div className="flex h-full">
          {sidebarOpen && (
            <button
              aria-label="Close sidebar overlay"
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-30 bg-black/25 lg:hidden"
            />
          )}

          {/* ================= HISTORY SIDEBAR ================= */}
          <aside
            className={`fixed inset-y-0 left-0 z-40 h-screen overflow-hidden border-r border-slate-200 bg-white transition-[width,transform] duration-300 dark:border-slate-800 dark:bg-slate-900 lg:static lg:shrink-0 lg:translate-x-0 ${
              sidebarOpen
                ? "w-[330px] translate-x-0"
                : "w-[330px] -translate-x-full lg:w-0"
            }`}
          >
            <div className="flex h-full w-[330px] flex-col p-5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Close history sidebar"
                  onClick={() => setSidebarOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-100 bg-cyan-50 transition hover:bg-cyan-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <h2 className="text-lg font-semibold">History</h2>
              </div>

              <div className="relative mt-5">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search history"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
                />
              </div>

              <div className="no-scrollbar mt-5 flex-1 space-y-2 overflow-y-auto pr-1">
                {filteredHistory.map((item) => {
                  const isSelected = selectedHistory?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`group flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                        isSelected
                          ? "border-teal-500 bg-teal-50 shadow-sm dark:bg-teal-500/10"
                          : "border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                      }`}
                      onClick={() => {
                        setSelectedHistory(item);
                        setSelectedFile(null);
                        setStatusMessage("");
                      }}
                    >
                      <HistoryThumbnail item={item} />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {item.type}
                          {item.result && " • Analyzed"}
                        </p>
                      </div>

                      <span className="shrink-0 text-xs text-slate-400">
                        {item.time}
                      </span>

                      <button
                        type="button"
                        aria-label="Delete history item"
                        onClick={(e) => handleDeleteHistory(item.id, e)}
                        className="shrink-0 rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}

                {filteredHistory.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    No matching history found.
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* ================= MAIN CONTENT ================= */}
          <section className="relative min-w-0 flex-1 overflow-hidden">
            {!sidebarOpen && (
              <button
                type="button"
                aria-label="Open history sidebar"
                onClick={() => setSidebarOpen(true)}
                className="absolute left-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                <Menu className="h-5 w-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setDarkMode((curr) => !curr)}
              className="absolute right-5 top-5 z-20 flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              <span className="hidden sm:inline">
                {darkMode ? "Light mode" : "Dark mode"}
              </span>
            </button>

            <div className="h-full overflow-y-auto px-4 pb-52 pt-24 sm:px-8">
              <div className="mx-auto max-w-3xl">
                <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] dark:border-slate-800 dark:bg-slate-900 sm:p-10">
                  <div className="text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-cyan-100 to-teal-100 text-teal-600 dark:from-teal-500/20 dark:to-cyan-500/20">
                      <Bot className="h-10 w-10" />
                    </div>

                    <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                      Welcome, how can I help?
                    </h1>

                    <p className="mx-auto mt-3 max-w-lg text-slate-500 dark:text-slate-400">
                      Paste text or upload an image, video, or
                      document to check whether it may be
                      AI-generated.
                    </p>
                  </div>

                  {/* Analysis preview */}
                  <div className="mt-7 flex min-h-60 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-teal-200 bg-gradient-to-br from-white to-cyan-50/70 p-5 dark:border-teal-800 dark:from-slate-900 dark:to-teal-950/30">
                    {!previewItem && !activeResult && (
                      <div className="text-center">
                        <div className="mx-auto flex h-20 w-24 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                          <ImageIcon className="h-9 w-9 text-teal-500" />
                        </div>
                        <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                          Your selected content will appear here.
                        </p>
                      </div>
                    )}

                    {previewItem?.type === "Image" && previewItem.preview && (
                      <div className="w-full text-center">
                        <div className="mx-auto max-w-md">
                          {Array.isArray(activeResult?.regions) && activeResult.regions.length > 0 ? (
                            <ImageHeatmap
                              src={previewItem.preview}
                              regions={activeResult.regions}
                            />
                          ) : (
                            <img
                              src={previewItem.preview}
                              alt="Preview"
                              className="mx-auto max-h-60 w-full rounded-xl object-contain shadow-sm"
                            />
                          )}
                        </div>
                        <p className="mt-3 font-medium">{previewItem.title}</p>
                      </div>
                    )}

                    {previewItem?.type === "Audio" && (
                      <div className="w-full text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-500/15">
                          <AudioWaveform className="h-9 w-9" />
                        </div>
                        <p className="mt-4 font-semibold">{previewItem.title}</p>
                        <p className="mt-1 text-sm text-slate-500">Audio analysis</p>
                      </div>
                    )}

                    {/* previewItem?.type === "Video" && (
                      <div className="w-full text-center">
                        <video
                          src={previewItem.preview}
                          controls
                          className="mx-auto max-h-72 w-full rounded-xl shadow-sm"
                        />
                        <p className="mt-3 font-medium">{previewItem.title}</p>
                      </div>
                    ) */}

                    {previewItem &&
                      previewItem.type === "Text" &&
                      (Array.isArray(activeResult?.highlightedSections) &&
                      activeResult.highlightedSections.length > 0 &&
                      textContent ? (
                        <div className="w-full">
                          <HighlightedText
                            text={textContent}
                            sections={activeResult.highlightedSections}
                          />
                        </div>
                      ) : (
                        <div className="text-center">
                          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-500/15">
                            <TypeIcon type="Text" className="h-9 w-9" />
                          </div>
                          <p className="mt-4 font-semibold">{previewItem.title}</p>
                          <p className="mt-1 text-sm text-slate-500">Text detection</p>
                        </div>
                      ))}
                  </div>

                  {statusMessage && (
                    <div className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-center text-sm text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                      {isAnalyzing && (
                        <Sparkles className="mr-2 inline-block h-4 w-4 animate-pulse" />
                      )}
                      {statusMessage}
                    </div>
                  )}
                </div>
              </div>

              {activeResult && (
                <div className="mt-6">
                  <ResultCard
                    result={activeResult}
                    previewItem={previewItem}
                    textContent={textContent}
                  />
                </div>
              )}
            </div>

            {/* ================= DETECTION MODE + INPUT ================= */}
            <div className="absolute bottom-5 left-4 right-4 z-20 sm:left-8 sm:right-8">
              <div className="mx-auto max-w-5xl">
                {/* Mode selector */}
                <div className="mb-3 flex items-center gap-2">
                  {[
                    { key: "text", label: "Text" },
                    { key: "image", label: "Image" },
                    { key: "audio", label: "Voice" },
                  ].map((mode) => (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => {
                        setDetectMode(mode.key);
                        removeSelectedFile();
                      }}
                      className={`flex h-9 items-center gap-1.5 rounded-xl px-4 text-sm font-medium transition ${
                        detectMode === mode.key
                          ? "bg-teal-600 text-white shadow-sm"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      {mode.key === "text" && <FileText className="h-4 w-4" />}
                      {mode.key === "image" && <ImageIcon className="h-4 w-4" />}
                      {mode.key === "audio" && <AudioWaveform className="h-4 w-4" />}
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-[26px] border border-teal-200 bg-white p-3 shadow-[0_20px_70px_rgba(15,23,42,0.16)] dark:border-teal-900 dark:bg-slate-900">
                  {selectedFile && (
                    <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2 text-sm dark:bg-slate-800">
                      <div className="flex min-w-0 items-center gap-2">
                        <TypeIcon
                          type={selectedFile.type}
                          className="h-4 w-4 shrink-0 text-teal-500"
                        />
                        <span className="truncate">{selectedFile.file.name}</span>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove selected file"
                        onClick={removeSelectedFile}
                        className="ml-3 rounded-lg p-1 hover:bg-slate-200 dark:hover:bg-slate-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={acceptMap[detectMode]}
                      onChange={handleFileSelect}
                      className="hidden"
                    />

                    <button
                      type="button"
                      aria-label="Attach content"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <Paperclip className="h-5 w-5" />
                    </button>

                    {detectMode === "text" && (
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleAnalyze();
                          }
                        }}
                        rows={1}
                        placeholder="Paste your text or ask: Is this AI-generated?"
                        className="h-12 min-w-0 flex-1 resize-none bg-transparent px-2 py-3 leading-6 outline-none placeholder:text-slate-400"
                      />
                    )}

                    {detectMode !== "text" && (
                      <span className="flex-1 px-2 text-sm text-slate-400">
                        {detectMode === "image"
                          ? "Upload an image to analyze"
                          : "Upload an audio file to analyze"}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 font-semibold text-white transition hover:bg-teal-700 active:scale-[0.98] disabled:opacity-50"
                    >
                      <Sparkles className={`h-5 w-5 ${isAnalyzing ? "animate-spin" : ""}`} />
                      <span className="hidden sm:inline">
                        {isAnalyzing ? "Analyzing..." : "Analyze"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
