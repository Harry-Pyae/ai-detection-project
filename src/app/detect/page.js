"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import UserMenu from "@/components/UserMenu";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import {
  AudioWaveform,
  Bot,
  FileText,
  GraduationCap,
  History,
  Image as ImageIcon,
  Menu,
  MessageCircle,
  Mic,
  Moon,
  Paperclip,
  Search,
  ShieldCheck,
  Sparkles,
  StopCircle,
  Sun,
  Trash2,
  User,
  Video,
  WandSparkles,
  X,
  AlertTriangle,
  CheckCircle2,
  Trophy,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Cell,
  PieChart,
  Pie,
  AreaChart,
  Area,
  CartesianGrid,
} from "recharts";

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

const detectionModes = [
  {
    key: "text",
    label: "Text",
    icon: FileText,
    description: "Paste or upload written content",
  },
  {
    key: "image",
    label: "Image",
    icon: ImageIcon,
    description: "Upload JPG, PNG, or WebP",
  },
  {
    key: "audio",
    label: "Audio",
    icon: AudioWaveform,
    description: "Upload an audio recording",
  },
  {
    key: "video",
    label: "Video",
    icon: Video,
    description: "Video analysis coming soon",
    disabled: true,
  },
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

  const isHigh = clamped > 0.75;
  const isMid = clamped > 0.5;
  const stopColor = isHigh ? "#f43f5e" : isMid ? "#fb923c" : "#14b8a6";
  const startColor = isHigh ? "#fb923c" : isMid ? "#34d399" : "#2dd4bf";
  const labelColor = isHigh ? "text-rose-600" : isMid ? "text-amber-600" : "text-teal-600";

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="160" height="160" className="-rotate-90">
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={startColor} />
            <stop offset="100%" stopColor={stopColor} />
          </linearGradient>
          <filter id="gaugeGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle
          cx="80" cy="80" r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="12"
          className="text-slate-100 dark:text-slate-700"
        />
        <circle
          cx="80" cy="80" r={r}
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          stroke="url(#gaugeGrad)"
          filter="url(#gaugeGlow)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000"
        />
      </svg>
      <span className={`absolute text-3xl font-bold tabular-nums ${labelColor}`}>
        {Math.round(clamped * 100)}%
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

function AudioVisualizer({ stream, isRecording }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isRecording || !stream || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const audioCtx = new AudioContext();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    let animId;

    function draw() {
      animId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width / dataArray.length;
      for (let i = 0; i < dataArray.length; i++) {
        const h = (dataArray[i] / 255) * canvas.height;
        ctx.fillStyle = `hsl(${170 + dataArray[i] * 0.3}, 80%, ${50 + dataArray[i] * 0.15}%)`;
        ctx.fillRect(i * w, canvas.height - h, w - 1, h);
      }
    }
    draw();
    return () => { cancelAnimationFrame(animId); audioCtx.close(); };
  }, [stream, isRecording]);

  return (
    <canvas ref={canvasRef} width={512} height={80} className="w-full rounded-xl bg-slate-100 dark:bg-slate-800" />
  );
}

function StaticWaveform({ audioUrl }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!audioUrl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const audioCtx = new AudioContext();
    fetch(audioUrl).then((r) => r.arrayBuffer()).then((buf) =>
      audioCtx.decodeAudioData(buf)
    ).then((audioBuf) => {
      const data = audioBuf.getChannelData(0);
      const step = Math.ceil(data.length / canvas.width);
      const mid = canvas.height / 2;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < canvas.width; i++) {
        let min = 1, max = -1;
        for (let j = 0; j < step; j++) {
          const v = data[i * step + j];
          if (v < min) min = v;
          if (v > max) max = v;
        }
        ctx.fillStyle = "rgba(20,184,166,0.6)";
        ctx.fillRect(i, mid + min * mid, 1, Math.max(1, (max - min) * mid));
      }
      audioCtx.close();
    }).catch(() => {});
  }, [audioUrl]);

  return (
    <canvas ref={canvasRef} width={512} height={80} className="w-full rounded-xl bg-slate-100 dark:bg-slate-800" />
  );
}

const MAX_AUDIO_SIZE = 25 * 1024 * 1024;
const ALLOWED_AUDIO_TYPES = ["audio/webm", "audio/ogg", "audio/wav", "audio/mp3", "audio/mpeg", "audio/mp4", "audio/x-m4a"];

function validateAudioFile(file) {
  if (!ALLOWED_AUDIO_TYPES.includes(file.type) && !file.name.match(/\.(mp3|wav|ogg|webm|m4a|mp4)$/i)) {
    return "Unsupported audio format. Use MP3, WAV, OGG, WebM, or M4A.";
  }
  if (file.size > MAX_AUDIO_SIZE) {
    return "Audio file exceeds 25 MB limit.";
  }
  return null;
}

const chartColors = {
  low: "#14b8a6",
  mid: "#fb923c",
  high: "#f43f5e",
};

function barColor(score) {
  if (score > 0.75) return chartColors.high;
  if (score > 0.5) return chartColors.mid;
  return chartColors.low;
}

function CustomBarChart({ categories }) {
  if (!categories || categories.length === 0) return null;
  const data = categories.map((c) => ({ name: c.label, score: Math.round(c.score * 100) }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/30">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
        Category Breakdown
      </h3>
      <ResponsiveContainer width="100%" height={data.length * 56}>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
          <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} hide />
          <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: "#64748b" }} />
          <Tooltip
            formatter={(v) => [`${v}%`, "Score"]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              fontSize: 13,
            }}
          />
          <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={20}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={barColor(entry.score / 100)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function CustomRadarChart({ categories }) {
  if (!categories || categories.length === 0) return null;
  const data = categories.map((c) => ({ category: c.label, score: Math.round(c.score * 100) }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/30">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
        Risk Profile
      </h3>
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart data={data}>
          <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" />
          <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: "#64748b" }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#f43f5e"
            fill="#f43f5e"
            fillOpacity={0.15}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ScoreTrendChart({ categories }) {
  if (!categories || categories.length === 0) return null;
  const data = categories.map((c) => ({
    category: c.label,
    score: Math.round(c.score * 100),
  }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/30">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
        Score Distribution
      </h3>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="category" tick={{ fontSize: 10, fill: "#64748b" }} interval={0} angle={-20} textAnchor="end" height={50} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b" }} />
          <Tooltip
            formatter={(v) => [`${v}%`, "Score"]}
            contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 13 }}
          />
          <Area type="monotone" dataKey="score" stroke="#f43f5e" strokeWidth={2} fill="url(#scoreGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function VerdictBadge({ confidence }) {
  const isAi = confidence > 0.5;
  const label = isAi ? "AI-Generated" : "Likely Human";
  const color = isAi
    ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30"
    : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30";
  const Icon = isAi ? AlertTriangle : CheckCircle2;

  return (
    <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${color}`}>
      <Icon className="h-4 w-4" />
      {label}
      <span className="ml-1 opacity-60">{Math.round(confidence * 100)}%</span>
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
  const hasCategories = categories.length > 0;

  return (
    <div className="mt-6 space-y-6">
      {previewItem?.preview && previewItem?.type === "Image" && (
        <div className="flex justify-center">
          <div className="max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <img
              src={previewItem.preview}
              alt="Analyzed image"
              className="w-full object-contain"
            />
          </div>
        </div>
      )}
      <div className="flex flex-col items-center gap-3">
        <Gauge value={confidence} />
        <VerdictBadge confidence={confidence} />
      </div>

      {hasCategories && (
        <div className="grid gap-4 sm:grid-cols-2">
          <CustomBarChart categories={categories} />
          <CustomRadarChart categories={categories} />
          <div className="sm:col-span-2">
            <ScoreTrendChart categories={categories} />
          </div>
        </div>
      )}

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

export default function DetectionPage() {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [hasResult, setHasResult] = useState(false);

  const [historyItems, setHistoryItems] = useState([]);

  useEffect(() => {
    async function loadHistory() {
      try {
        // Load from localStorage for offline/fallback
        const saved = localStorage.getItem("ai-detection-history");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setHistoryItems(parsed);
          }
        }

        // Load from Supabase if logged in
        if (user) {
          const res = await fetch("/api/history");
          if (res.ok) {
            const { history } = await res.json();
            if (history && history.length > 0) {
              const mapped = history.map((h) => ({
                id: h.id,
                title: h.input_text?.slice(0, 40) || `${h.type} analysis`,
                type: h.type === "text" ? "Text" : h.type === "image" ? "Image" : "Audio",
                time: new Date(h.created_at).toLocaleDateString(),
                result: h.result,
                textContent: h.input_text,
                preview: h.file_url || null,
              }));
              setHistoryItems(mapped);
              localStorage.setItem("ai-detection-history", JSON.stringify(mapped));
            }
          }
        }
      } catch {}
    }
    loadHistory();
  }, [user]);
  const [historySearch, setHistorySearch] = useState("");
  const [selectedHistory, setSelectedHistory] = useState(null);

  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [detectMode, setDetectMode] = useState("text");

  const [isRecording, setIsRecording] = useState(false);
  const [recordingStream, setRecordingStream] = useState(null);
  const [recordingTimer, setRecordingTimer] = useState(0);
  const mediaRecorderRef = useRef(null);
  const timerRef = useRef(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    const clean = historyItems.map((item) => {
      if (item.preview && !item.preview.startsWith("blob:")) return item;
      const { preview, ...rest } = item;
      return rest;
    });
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

    const extension =
      file.name.split(".").pop()?.toLowerCase();

    if (
      ["txt", "pdf", "doc", "docx"].includes(extension)
    ) {
      return "Text";
    }

    return "File";
  }

  function handleFileSelect(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const type = getFileType(file);
    if (type === "Audio") {
      const err = validateAudioFile(file);
      if (err) { setStatusMessage(err); return; }
    }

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
    setHasResult(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setRecordingStream(stream);
      setIsRecording(true);
      setRecordingTimer(0);
      setStatusMessage("Recording... speak now.");
      timerRef.current = setInterval(() => setRecordingTimer((t) => t + 1), 1000);

      const chunks = [];
      const recorder = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/ogg" });
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        clearInterval(timerRef.current);
        stream.getTracks().forEach((t) => t.stop());
        setRecordingStream(null);
        const blob = new Blob(chunks, { type: recorder.mimeType });
        const file = new File([blob], `recording_${Date.now()}.webm`, { type: recorder.mimeType });
        handleFileSelect({ target: { files: [file] } });
      };
      recorder.start();
    } catch {
      setStatusMessage("Microphone access denied. Use file upload instead.");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }

  function handleDeleteHistory(id, event) {
    event.stopPropagation();
    setHistoryItems((items) => items.filter((item) => item.id !== id));
    if (selectedHistory?.id === id) setSelectedHistory(null);

    if (user && typeof id === "string" && id.length > 10) {
      fetch("/api/history", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      }).catch(() => {});
    }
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

      if (
        selectedFile?.type === "Audio" &&
        selectedFile.preview
      ) {
        const audioBlob = await fetch(selectedFile.preview).then((r) => r.blob());
        if (audioBlob.size > 5 * 1024 * 1024) {
          const fd = new FormData();
          fd.append("file", audioBlob, selectedFile.file.name);
          fd.append("bucket", "analysis-images");
          const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
          if (uploadRes.ok) {
            const { url } = await uploadRes.json();
            payload = { type: "audio", content: url };
          } else {
            const base64 = await new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(audioBlob);
            });
            payload = { type: "audio", content: base64 };
          }
        } else {
          const base64 = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.readAsDataURL(audioBlob);
          });
          payload = { type: "audio", content: base64 };
        }
      } else if (
        selectedFile?.type === "Image" &&
        selectedFile.preview
      ) {
        const resp = await fetch(selectedFile.preview);
        const blob = await resp.blob();

        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });

        payload = {
          type: "image",
          content: base64,
        };
      } else {
        let textToAnalyze = message.trim();

        if (
          !textToAnalyze &&
          selectedFile?.file &&
          selectedFile.file.name.toLowerCase().endsWith(".txt")
        ) {
          textToAnalyze = await selectedFile.file.text();
        }

        if (
          !textToAnalyze &&
          selectedFile?.file &&
          !selectedFile.file.name.toLowerCase().endsWith(".txt")
        ) {
          setStatusMessage(
            "PDF, DOC, and DOCX text extraction is not connected yet."
          );

          setHistoryItems((items) =>
            items.filter((item) => item.id !== newItem.id)
          );

          setSelectedHistory(null);
          setIsAnalyzing(false);
          return;
        }

        payload = {
          type: "text",
          content: textToAnalyze,
        };
      }

      const analyzedItem = {
        ...newItem,
        textContent:
          payload.type === "text"
            ? payload.content
            : newItem.textContent,
      };

      setHistoryItems((items) =>
        items.map((item) =>
          item.id === newItem.id ? analyzedItem : item
        )
      );

      setSelectedHistory(analyzedItem);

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

      const completedItem = {
        ...analyzedItem,
        result: data,
      };

      setHasResult(true);

      setHistoryItems((items) =>
        items.map((item) =>
          item.id === newItem.id ? completedItem : item
        )
      );
      setSelectedHistory(completedItem);

      let imageUrl = null;

      if (user && payload.type === "image" && selectedFile?.file) {
        try {
          const imgForm = new FormData();
          imgForm.append("file", selectedFile.file);
          imgForm.append("bucket", "analysis-images");
          const uploadRes = await fetch("/api/upload", { method: "POST", body: imgForm });
          if (uploadRes.ok) {
            const { url, path } = await uploadRes.json();
            imageUrl = url;
          }
        } catch {}
      }

      if (user) {
        try {
          const historyPayload = {
            type: payload.type,
            inputText: payload.type === "text" ? payload.content : null,
            result: data,
          };
          if (imageUrl) {
            historyPayload.fileUrl = imageUrl;
          }
          const historyRes = await fetch("/api/history", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(historyPayload),
          });
          if (historyRes.ok && imageUrl) {
            setHistoryItems((items) =>
              items.map((item) =>
                item.id === newItem.id ? { ...item, preview: imageUrl } : item
              )
            );
            setSelectedHistory((prev) =>
              prev?.id === newItem.id ? { ...prev, preview: imageUrl } : prev
            );
          }
        } catch {}
      }

      setStatusMessage(
        data.mock
          ? "Demo result (set GROQ_API_KEY in .env.local for live analysis)."
          : "Analysis complete."
      );
    } catch {
      setStatusMessage("Network error. Is the server running?");
    }

    setIsAnalyzing(false);
  }

  const activeResult = selectedHistory?.result || null;
  const previewItem = selectedFile || selectedHistory || null;
  const textContent = selectedHistory?.textContent || message.trim() || null;

  const acceptMap = {
    text: ".txt,.pdf,.doc,.docx",
    image: "image/jpeg,image/png,image/webp",
    audio: "audio/*",
    video: "video/*",
  };

  const analyzeDisabled =
  isAnalyzing ||
  hasResult ||
  detectMode === "video" ||
  (detectMode === "text"
    ? !message.trim() && !selectedFile
    : !selectedFile);

  return (
          <main className="min-h-screen bg-[#f7fafc] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
          <div className="flex min-h-screen">
          {sidebarOpen && (
            <button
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
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Main navigation */}
              <nav className="mt-6 space-y-2">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.href === "/detect";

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
                <h2 className="font-semibold">Detection History</h2>
                <History className="h-5 w-5 text-teal-600" />
              </div>

              {/* History search */}
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  value={historySearch}
                  onChange={(event) =>
                    setHistorySearch(event.target.value)
                  }
                  placeholder="Search detection history"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
                />
              </div>

              {/* History list */}
              <div className="mt-4 space-y-2">
                {filteredHistory.map((item) => {
                  const isSelected = selectedHistory?.id === item.id;

                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedHistory(item);
                        setSelectedFile(null);
                        setStatusMessage("");
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          setSelectedHistory(item);
                          setSelectedFile(null);
                          setStatusMessage("");
                        }
                      }}
                      className={`group flex cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition ${
                        isSelected
                          ? "border-teal-500 bg-teal-50 shadow-sm dark:bg-teal-500/10"
                          : "border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                      }`}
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
                        onClick={(event) =>
                          handleDeleteHistory(item.id, event)
                        }
                        className="shrink-0 rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}

                {filteredHistory.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    No matching detection history found.
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* ================= MAIN CONTENT ================= */}
          <section className="min-w-0 flex-1">
            <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/70 bg-[#f7fafc]/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:h-24 sm:px-8">
              <button
                type="button"
                aria-label={
                  sidebarOpen ? "Close sidebar" : "Open sidebar"
                }
                onClick={() =>
                  setSidebarOpen((current) => !current)
                }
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
                {/* Theme slider */}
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

          <div className="mx-auto max-w-7xl px-4 pb-10 pt-4 sm:px-8 sm:pt-6">
            {/* ================= HERO ================= */}
            <section className="relative overflow-hidden rounded-[24px] border border-teal-100 bg-gradient-to-br from-white via-white to-cyan-50 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-teal-900 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/40 sm:rounded-[30px] sm:p-10">
              <div className="relative z-10 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
                <div className="max-w-xl">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-white text-teal-600 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <Sparkles className="h-6 w-6" />
                  </div>

                  <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
                    Scan for{" "}
                    <span className="text-teal-600 dark:text-teal-300">
                      AI
                    </span>
                  </h1>

                  <p className="mt-4 max-w-lg leading-7 text-slate-500 dark:text-slate-400">
                    Analyze text, images, and audio with confidence
                    scores and explainable results.
                  </p>
                </div>

                <div className="flex h-48 w-full max-w-xs items-center justify-center rounded-[40px] border border-teal-200 bg-white/70 text-teal-600 shadow-xl backdrop-blur dark:border-teal-800 dark:bg-slate-900/70">
                  <Bot className="h-24 w-24" />
                </div>
              </div>

              <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-teal-100/70 blur-3xl dark:bg-teal-500/10" />
            </section>

            {/* ================= MODE CARDS ================= */}
            <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {detectionModes.map((mode) => {
                const Icon = mode.icon;
                const active = detectMode === mode.key;

                return (
                  <button
                    key={mode.key}
                    type="button"
                    disabled={mode.disabled}
                    onClick={() => {
                      setDetectMode(mode.key);
                      removeSelectedFile();
                      setMessage("");
                      setStatusMessage("");
                      setSelectedHistory(null);
                      setHasResult(false);
                    }}
                    className={`rounded-2xl border p-4 text-left shadow-sm transition-all duration-300 ${
                      active
                        ? "border-teal-400 bg-teal-50 ring-4 ring-teal-100 dark:border-teal-700 dark:bg-teal-500/10 dark:ring-teal-900/30"
                        : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          active
                            ? "bg-teal-600 text-white"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      <div>
                        <p className="font-semibold">{mode.label}</p>

                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                          {mode.description}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </section>

            {/* ================= DETECTION WORKSPACE ================= */}
            <section className="mt-6 rounded-[30px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">
                    {detectMode === "text" && "Text analysis"}
                    {detectMode === "image" && "Image analysis"}
                    {detectMode === "audio" && "Audio analysis"}
                    {detectMode === "video" && "Video analysis"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Add content below and start the detection process.
                  </p>
                </div>

                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                  {detectMode}
                </span>
              </div>

              {/* Preview */}
              <div className="mt-6 flex min-h-64 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-teal-200 bg-gradient-to-br from-white to-cyan-50/70 p-5 dark:border-teal-800 dark:from-slate-900 dark:to-teal-950/30">
                {!previewItem && !activeResult && (
                  <div className="text-center">
                    <div className="mx-auto flex h-20 w-24 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                      {detectMode === "text" && (
                        <FileText className="h-9 w-9 text-teal-500" />
                      )}

                      {detectMode === "image" && (
                        <ImageIcon className="h-9 w-9 text-teal-500" />
                      )}

                      {detectMode === "audio" && (
                        <AudioWaveform className="h-9 w-9 text-teal-500" />
                      )}

                      {detectMode === "video" && (
                        <Video className="h-9 w-9 text-teal-500" />
                      )}
                    </div>

                    <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                      Your selected content will appear here.
                    </p>
                  </div>
                )}

                {previewItem?.type === "Image" &&
                  previewItem.preview && (
                    <div className="w-full text-center">
                      <div className="mx-auto max-w-md">
                        {Array.isArray(activeResult?.regions) &&
                        activeResult.regions.length > 0 ? (
                          <ImageHeatmap
                            src={previewItem.preview}
                            regions={activeResult.regions}
                          />
                        ) : (
                          <img
                            src={previewItem.preview}
                            alt="Selected preview"
                            className="mx-auto max-h-72 w-full rounded-xl object-contain shadow-sm"
                          />
                        )}
                      </div>

                      <p className="mt-3 font-medium">
                        {previewItem.title ||
                          previewItem.file?.name}
                      </p>
                    </div>
                  )}

                {previewItem?.type === "Audio" && (
                  <div className="w-full text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-500/15">
                      <AudioWaveform className="h-9 w-9" />
                    </div>

                    <p className="mt-4 font-semibold">
                      {previewItem.title ||
                        previewItem.file?.name}
                    </p>

                    {previewItem.preview && (
                      <>
                        <StaticWaveform audioUrl={previewItem.preview} />
                        <audio
                          controls
                          src={previewItem.preview}
                          className="mx-auto mt-2 w-full max-w-md"
                        />
                      </>
                    )}

                    {activeResult?.transcription && (
                      <div className="mt-4 text-left">
                        <div className="flex items-center gap-2">
                          <AudioWaveform className="h-4 w-4 text-teal-600" />
                          <span className="text-sm font-semibold text-teal-700 dark:text-teal-300">Transcription</span>
                        </div>
                        <HighlightedText
                          text={activeResult.transcription}
                          sections={activeResult.highlightedSections}
                        />
                      </div>
                    )}
                  </div>
                )}

                {previewItem?.type === "Text" && (
                  <div className="w-full">
                    {Array.isArray(
                      activeResult?.highlightedSections
                    ) &&
                    activeResult.highlightedSections.length > 0 &&
                    textContent ? (
                      <HighlightedText
                        text={textContent}
                        sections={
                          activeResult.highlightedSections
                        }
                      />
                    ) : (
                      <div className="text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-500/15">
                          <FileText className="h-9 w-9" />
                        </div>

                        <p className="mt-4 font-semibold">
                          {previewItem.title || previewItem.file?.name}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          Text detection
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Selected file */}
              {selectedFile && (
                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-100 px-4 py-3 text-sm dark:bg-slate-800">
                  <div className="flex min-w-0 items-center gap-2">
                    <TypeIcon
                      type={selectedFile.type}
                      className="h-4 w-4 shrink-0 text-teal-500"
                    />

                    <span className="truncate">
                      {selectedFile.file.name}
                    </span>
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

              {/* Text input */}
              {detectMode === "text" && (
                <div className="mt-4">
                  <label
                    htmlFor="detection-text"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Text to analyze
                  </label>

                  <textarea
                    id="detection-text"
                    value={message}
                    onChange={(event) =>
                      setMessage(event.target.value)
                    }
                    rows={7}
                    placeholder="Paste the text you want to analyze..."
                    className="w-full resize-y rounded-2xl border border-slate-200 bg-white p-4 leading-7 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
                  />

                  <div className="mt-2 flex justify-end">
                    <span className="text-xs text-slate-400">
                      {message.length} characters
                    </span>
                  </div>
                </div>
              )}

              {/* File upload and Analyze button */}
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={acceptMap[detectMode]}
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {/* Attachment button */}
                <button
                  type="button"
                  disabled={isAnalyzing || detectMode === "video"}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <Paperclip className="h-5 w-5" />

                  {detectMode === "text"
                    ? "Attach document"
                    : `Choose ${detectMode}`}
                </button>

                {/* Record button for audio mode */}
                {detectMode === "audio" && (
                  isRecording ? (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="flex h-12 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 font-semibold text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-700 active:scale-[0.99]"
                    >
                      <StopCircle className="h-5 w-5" />
                      Stop ({recordingTimer}s)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startRecording}
                      disabled={isAnalyzing || !!selectedFile}
                      className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                    >
                      <Mic className="h-5 w-5 text-rose-500" />
                      Record
                    </button>
                  )
                )}

                {/* Analyze button */}
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzeDisabled}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles
                    className={`h-5 w-5 ${
                      isAnalyzing ? "animate-spin" : ""
                    }`}
                  />

                  {isAnalyzing
                    ? "Analyzing..."
                    : "Analyze content"}
                </button>

                {hasResult && !isAnalyzing && (
                  <button
                    type="button"
                    onClick={() => {
                      setHasResult(false);
                      setSelectedHistory(null);
                    }}
                    className="flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 font-semibold shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                  >
                    New Analysis
                  </button>
                )}
              </div>

              {statusMessage && (
                <div className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-center text-sm text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                  {isAnalyzing && (
                    <Sparkles className="mr-2 inline-block h-4 w-4 animate-pulse" />
                  )}

                  {statusMessage}
                </div>
              )}
            </section>

            {/* ================= RESULTS ================= */}
            {activeResult && (
            <section className="mt-6 rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.07)] dark:border-slate-800 dark:bg-slate-900 sm:rounded-[30px] sm:p-8">
                <div>
                  <p className="text-sm font-semibold text-teal-600 dark:text-teal-300">
                    Analysis complete
                  </p>

                  <h2 className="mt-1 text-2xl font-bold">
                    Detection results
                  </h2>
                </div>

                <ResultCard
                  result={activeResult}
                  previewItem={previewItem}
                  textContent={textContent}
                />
              </section>
            )}
          </div>
          </section>
        </div>
      </main>
  );
}
