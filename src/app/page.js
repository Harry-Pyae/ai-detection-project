"use client";

import { useRef, useState } from "react";
import {
  Bot,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  Menu,
  Moon,
  MoreVertical,
  Paperclip,
  Play,
  Search,
  Sparkles,
  Sun,
  Video,
  X,
} from "lucide-react";

/*
  Temporary history data.

  Later, your backend can replace this with real detection history
  loaded from a database.
*/
const starterHistory = [
  {
    id: 1,
    title: "Product Launch Blog Post",
    type: "Text",
    time: "2m ago",
  },
  {
    id: 2,
    title: "Mountain Photo.jpg",
    type: "Image",
    time: "1h ago",
    thumbnail:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 3,
    title: "Research Summary.pdf",
    type: "File",
    time: "3h ago",
  },
  {
    id: 4,
    title: "City Drive.mp4",
    type: "Video",
    time: "5h ago",
    thumbnail:
      "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 5,
    title: "AI Robot Concept.png",
    type: "Image",
    time: "Yesterday",
    thumbnail:
      "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: 6,
    title: "Marketing Notes.txt",
    type: "Text",
    time: "2d ago",
  },
];

/*
  Returns the correct icon based on the history item type.
*/
function TypeIcon({ type, className = "" }) {
  if (type === "Image") {
    return <ImageIcon className={className} />;
  }

  if (type === "Video") {
    return <Video className={className} />;
  }

  return <FileText className={className} />;
}

/*
  Small preview shown beside each history item.
*/
function HistoryThumbnail({ item }) {
  if (item.thumbnail || item.preview) {
    const imageSource = item.thumbnail || item.preview;

    return (
      <div
        className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-200 bg-cover bg-center"
        style={{
          backgroundImage: `url("${imageSource}")`,
        }}
      >
        {item.type === "Video" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
            <Play className="h-5 w-5 fill-white text-white" />
          </div>
        )}
      </div>
    );
  }

  const backgroundClasses = {
    Text: "bg-amber-100 text-amber-600 dark:bg-amber-500/15",
    Image: "bg-cyan-100 text-cyan-600 dark:bg-cyan-500/15",
    Video: "bg-violet-100 text-violet-600 dark:bg-violet-500/15",
    File: "bg-blue-100 text-blue-600 dark:bg-blue-500/15",
  };

  return (
    <div
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${
        backgroundClasses[item.type] || backgroundClasses.File
      }`}
    >
      <TypeIcon type={item.type} className="h-6 w-6" />
    </div>
  );
}

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [historyItems, setHistoryItems] = useState(starterHistory);
  const [historySearch, setHistorySearch] = useState("");
  const [selectedHistory, setSelectedHistory] = useState(null);

  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  const fileInputRef = useRef(null);

  /*
    Filter history items whenever the user searches.
  */
  const filteredHistory = historyItems.filter((item) =>
    item.title.toLowerCase().includes(historySearch.toLowerCase())
  );

  /*
    Determine whether an uploaded file is text, image, video, or another file.
  */
  function getFileType(file) {
    if (file.type.startsWith("image/")) {
      return "Image";
    }

    if (file.type.startsWith("video/")) {
      return "Video";
    }

    if (file.type.startsWith("text/")) {
      return "Text";
    }

    return "File";
  }

  /*
    Runs when the user selects an uploaded file.
  */
  function handleFileSelect(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const type = getFileType(file);

    /*
      Images and videos receive a temporary browser preview URL.
      No file is uploaded to a server yet.
    */
    const preview =
      type === "Image" || type === "Video"
        ? URL.createObjectURL(file)
        : null;

    setSelectedFile({
      file,
      type,
      preview,
    });

    setSelectedHistory(null);
    setStatusMessage("");
  }

  /*
    Remove the currently attached file.
  */
  function removeSelectedFile() {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  /*
    Temporary Analyze button logic.

    Your friend can later replace this function with an API request.
  */
  function handleAnalyze() {
    if (!message.trim() && !selectedFile) {
      setStatusMessage("Add some text or attach a file first.");
      return;
    }

    const type = selectedFile ? selectedFile.type : "Text";

    const title = selectedFile
      ? selectedFile.file.name
      : message.trim().slice(0, 38) || "New text scan";

    const newHistoryItem = {
      id: Date.now(),
      title,
      type,
      time: "Just now",
      preview: selectedFile?.preview || null,
    };

    setHistoryItems((currentItems) => [
      newHistoryItem,
      ...currentItems,
    ]);

    setSelectedHistory(newHistoryItem);

    setStatusMessage(
      "UI demonstration complete. The real AI analysis can be connected here later."
    );
  }

  /*
    The preview shown in the center can come from either:
    1. A new uploaded file
    2. A selected history item
  */
  const previewItem = selectedFile
    ? {
        title: selectedFile.file.name,
        type: selectedFile.type,
        preview: selectedFile.preview,
      }
    : selectedHistory;

  return (
    <div className={darkMode ? "dark" : ""}>
      <main className="h-screen overflow-hidden bg-[#f7fafc] text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
        <div className="flex h-full">
          {/* Dark mobile overlay behind the sidebar */}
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
              {/* Sidebar title */}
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

              {/* History search */}
              <div className="relative mt-5">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  value={historySearch}
                  onChange={(event) =>
                    setHistorySearch(event.target.value)
                  }
                  placeholder="Search history"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-teal-400 focus:ring-4 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-teal-900/40"
                />
              </div>

              {/* History list */}
              <div className="no-scrollbar mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
                {filteredHistory.map((item) => {
                  const isSelected =
                    selectedHistory?.id === item.id;

                  return (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => {
                        setSelectedHistory(item);
                        setSelectedFile(null);
                        setStatusMessage("");
                      }}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${
                        isSelected
                          ? "border-teal-500 bg-teal-50 shadow-sm dark:bg-teal-500/10"
                          : "border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                      }`}
                    >
                      <HistoryThumbnail item={item} />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-sm font-semibold">
                            {item.title}
                          </p>

                          <span className="shrink-0 text-xs text-slate-400">
                            {item.time}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {item.type}
                        </p>
                      </div>

                      <MoreVertical className="h-4 w-4 shrink-0 text-slate-400" />
                    </button>
                  );
                })}

                {filteredHistory.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
                    No matching history found.
                  </div>
                )}
              </div>

              {/* Bottom history button */}
              <button
                type="button"
                className="mt-4 flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 font-medium transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                View all history
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </aside>

          {/* ================= MAIN CONTENT ================= */}
          <section className="relative min-w-0 flex-1 overflow-hidden">
            {/* Open sidebar button */}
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

            {/* Light and dark mode button */}
            <button
              type="button"
              onClick={() => setDarkMode((current) => !current)}
              className="absolute right-5 top-5 z-20 flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
            >
              {darkMode ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}

              <span className="hidden sm:inline">
                {darkMode ? "Light mode" : "Dark mode"}
              </span>
            </button>

            {/* Scrollable center area */}
            <div className="h-full overflow-y-auto px-4 pb-52 pt-24 sm:px-8">
              <div className="mx-auto max-w-3xl">
                {/* Welcome pop-up */}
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
                    {!previewItem && (
                      <div className="text-center">
                        <div className="mx-auto flex h-20 w-24 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                          <ImageIcon className="h-9 w-9 text-teal-500" />
                        </div>

                        <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                          Your selected content will appear here.
                        </p>
                      </div>
                    )}

                    {previewItem?.type === "Video" &&
                      previewItem.preview && (
                        <div className="w-full text-center">
                          <video
                            src={previewItem.preview}
                            controls
                            className="mx-auto max-h-52 max-w-full rounded-xl"
                          />

                          <p className="mt-3 font-medium">
                            {previewItem.title}
                          </p>
                        </div>
                      )}

                    {previewItem &&
                      previewItem.type !== "Video" &&
                      (previewItem.preview ||
                        previewItem.thumbnail) && (
                        <div className="w-full text-center">
                          <div
                            className="mx-auto h-44 w-full max-w-md rounded-xl bg-slate-200 bg-cover bg-center shadow-sm"
                            style={{
                              backgroundImage: `url("${
                                previewItem.preview ||
                                previewItem.thumbnail
                              }")`,
                            }}
                          />

                          <p className="mt-3 font-medium">
                            {previewItem.title}
                          </p>
                        </div>
                      )}

                    {previewItem &&
                      !previewItem.preview &&
                      !previewItem.thumbnail && (
                        <div className="text-center">
                          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-500/15">
                            <TypeIcon
                              type={previewItem.type}
                              className="h-9 w-9"
                            />
                          </div>

                          <p className="mt-4 font-semibold">
                            {previewItem.title}
                          </p>

                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {previewItem.type} detection
                          </p>
                        </div>
                      )}
                  </div>

                  {statusMessage && (
                    <div className="mt-4 rounded-xl bg-teal-50 px-4 py-3 text-center text-sm text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                      {statusMessage}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ================= CHAT INPUT ================= */}
            <div className="absolute bottom-5 left-4 right-4 z-20 sm:left-8 sm:right-8">
              <div className="mx-auto max-w-5xl rounded-[26px] border border-teal-200 bg-white p-3 shadow-[0_20px_70px_rgba(15,23,42,0.16)] dark:border-teal-900 dark:bg-slate-900">
                {selectedFile && (
                  <div className="mb-3 flex items-center justify-between rounded-xl bg-slate-100 px-4 py-2 text-sm dark:bg-slate-800">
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

                <div className="flex items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*,.txt,.pdf"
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

                  <textarea
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        handleAnalyze();
                      }
                    }}
                    rows={1}
                    placeholder="Paste your text or ask: Is this AI-generated?"
                    className="h-12 min-w-0 flex-1 resize-none bg-transparent px-2 py-3 leading-6 outline-none placeholder:text-slate-400"
                  />

                  <button
                    type="button"
                    onClick={handleAnalyze}
                    className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 font-semibold text-white transition hover:bg-teal-700 active:scale-[0.98]"
                  >
                    <Sparkles className="h-5 w-5" />
                    <span className="hidden sm:inline">Analyze</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}