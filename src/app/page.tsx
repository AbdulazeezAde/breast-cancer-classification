"use client";

import { useState, useCallback, useRef } from "react";

type Prediction = "benign" | "malignant" | "normal";

type PredictionResponse = {
  prediction: Prediction;
  confidence: number;
  explanation: string;
  error?: string;
};

const CLASS_CONFIG: Record<
  Prediction,
  { label: string; color: string; bg: string; border: string; icon: string; dot: string }
> = {
  normal: {
    label: "Normal",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    icon: "✓",
    dot: "bg-emerald-400",
  },
  benign: {
    label: "Benign",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    icon: "◎",
    dot: "bg-amber-400",
  },
  malignant: {
    label: "Malignant",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    icon: "⚠",
    dot: "bg-red-400",
  },
};

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pickFile = useCallback((picked: File) => {
    setFile(picked);
    setResult(null);
    setError(null);
    setPreview(URL.createObjectURL(picked));
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped && dropped.type.startsWith("image/")) pickFile(dropped);
    },
    [pickFile]
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (picked) pickFile(picked);
  };

  const predict = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const fd = new FormData();
      fd.append("file", file);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const res = await fetch(`${apiUrl}/predict`, {
        method: "POST",
        body: fd,
      });
      const data: PredictionResponse = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch {
      setError(
        "Cannot reach the API. Make sure the server is running and the API URL is configured correctly."
      );
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const cfg = result ? CLASS_CONFIG[result.prediction] : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white font-[family-name:var(--font-geist-sans)]">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="border-b border-white/8 bg-white/4 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30 text-sm">
              🩻
            </div>
            <div>
              <p className="text-white font-semibold text-sm">BreastScan AI</p>
              <p className="text-blue-300/50 text-xs">Diagnostic Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-300/60 text-xs">Model Online</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-10">
        {/* ── Hero ───────────────────────────────────────────────── */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 rounded-full px-4 py-1.5 text-sky-300 text-xs font-medium">
            ⚡ AI-Powered Ultrasound Analysis
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Breast Cancer{" "}
            <span className="bg-gradient-to-r from-sky-400 to-blue-400 bg-clip-text text-transparent">
              Detection
            </span>
          </h1>
          <p className="text-slate-400 text-base max-w-xl mx-auto leading-relaxed">
            Upload a breast ultrasound image. Our AI classifies it as{" "}
            <span className="text-emerald-400 font-medium">Normal</span>,{" "}
            <span className="text-amber-400 font-medium">Benign</span>, or{" "}
            <span className="text-red-400 font-medium">Malignant</span> with a
            confidence score and medical explanation.
          </p>
        </div>

        {/* ── Stats ──────────────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { value: "93.67%", label: "Model Accuracy", sub: "ResNet50" },
            { value: "3", label: "Classes", sub: "Normal · Benign · Malignant" },
            { value: "1,578", label: "Training Images", sub: "BUSI Dataset" },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white/4 border border-white/8 rounded-2xl p-4 text-center"
            >
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-slate-300 font-medium mt-0.5">{s.label}</div>
              <div className="text-xs text-slate-500 mt-0.5">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* ── Main Card ──────────────────────────────────────────── */}
        <div className="bg-white/4 border border-white/8 rounded-3xl overflow-hidden shadow-2xl shadow-black/30 backdrop-blur-sm">
          <div
            className={`grid ${result || loading ? "md:grid-cols-2" : "grid-cols-1"} divide-y md:divide-y-0 md:divide-x divide-white/8`}
          >
            {/* Upload side */}
            <div className="p-8 space-y-5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-sky-500/20 flex items-center justify-center text-sky-400 text-xs">
                  ↑
                </div>
                <h2 className="text-white font-semibold text-sm">Upload Ultrasound Image</h2>
              </div>

              {/* Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
                className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center text-center overflow-hidden
                  ${dragging ? "border-sky-400 bg-sky-500/10" : "border-white/15 hover:border-sky-500/50 hover:bg-white/3"}
                  ${preview ? "min-h-56" : "min-h-48 py-10"}`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onInputChange}
                />

                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-64 w-full object-contain rounded-xl"
                  />
                ) : (
                  <div className="space-y-3 px-6">
                    <div className="w-12 h-12 rounded-2xl bg-white/6 border border-white/10 flex items-center justify-center mx-auto text-2xl">
                      🖼
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">
                        Drop an image here, or click to browse
                      </p>
                      <p className="text-slate-500 text-xs mt-1">
                        JPG, JPEG, PNG supported
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {file && (
                <p className="text-slate-400 text-xs truncate">
                  📎 {file.name} &nbsp;·&nbsp; {(file.size / 1024).toFixed(1)} KB
                </p>
              )}

              {/* Error */}
              {error && (
                <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                  <span className="text-red-400 mt-0.5 shrink-0">⚠</span>
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={predict}
                  disabled={!file || loading}
                  className="flex-1 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 text-sm shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 disabled:shadow-none"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing…
                    </span>
                  ) : (
                    "Run Analysis"
                  )}
                </button>
                {(file || result) && (
                  <button
                    onClick={reset}
                    className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-xl transition-all duration-200 text-sm"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Result side */}
            {(loading || result) && (
              <div className="p-8 space-y-5">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs">
                    📋
                  </div>
                  <h2 className="text-white font-semibold text-sm">Diagnostic Report</h2>
                </div>

                {loading ? (
                  /* skeleton */
                  <div className="space-y-4 animate-pulse">
                    <div className="h-24 bg-white/8 rounded-2xl" />
                    <div className="h-4 bg-white/8 rounded-lg w-3/4" />
                    <div className="h-4 bg-white/8 rounded-lg w-1/2" />
                    <div className="h-3 bg-white/8 rounded-lg" />
                    <div className="h-3 bg-white/8 rounded-lg w-5/6" />
                    <p className="text-slate-500 text-xs text-center pt-2">
                      AI model processing image…
                    </p>
                  </div>
                ) : result && cfg ? (
                  <div className="space-y-6">
                    {/* Prediction Badge */}
                    <div
                      className={`${cfg.bg} border ${cfg.border} rounded-2xl p-5 flex items-center gap-4`}
                    >
                      <div
                        className={`w-14 h-14 rounded-2xl ${cfg.bg} border ${cfg.border} flex items-center justify-center text-2xl ${cfg.color} font-bold shrink-0`}
                      >
                        {cfg.icon}
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs font-medium uppercase tracking-widest mb-1">
                          Prediction
                        </p>
                        <p className={`text-3xl font-bold ${cfg.color}`}>{cfg.label}</p>
                      </div>
                    </div>

                    {/* Confidence */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400 font-medium">Confidence</span>
                        <span className={`font-bold text-lg ${cfg.color}`}>
                          {result.confidence.toFixed(2)}%
                        </span>
                      </div>
                      <div className="h-2.5 bg-white/8 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${
                            result.prediction === "normal"
                              ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                              : result.prediction === "benign"
                              ? "bg-gradient-to-r from-amber-500 to-amber-400"
                              : "bg-gradient-to-r from-red-500 to-red-400"
                          }`}
                          style={{ width: `${result.confidence}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-slate-600">
                        <span>0%</span>
                        <span>50%</span>
                        <span>100%</span>
                      </div>
                    </div>

                    {/* Class indicators */}
                    <div className="grid grid-cols-3 gap-2">
                      {(["normal", "benign", "malignant"] as Prediction[]).map((cls) => {
                        const c = CLASS_CONFIG[cls];
                        const active = result.prediction === cls;
                        return (
                          <div
                            key={cls}
                            className={`rounded-xl p-3 border text-center transition-all ${
                              active
                                ? `${c.bg} ${c.border}`
                                : "bg-white/3 border-white/8 opacity-40"
                            }`}
                          >
                            <div
                              className={`w-2 h-2 rounded-full mx-auto mb-1.5 ${active ? c.dot : "bg-slate-600"}`}
                            />
                            <p
                              className={`text-xs font-semibold ${active ? c.color : "text-slate-500"}`}
                            >
                              {c.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <div className="bg-white/4 border border-white/8 rounded-2xl p-4 space-y-1.5">
                      <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">
                        Medical Context
                      </p>
                      <p className="text-slate-200 text-sm leading-relaxed">
                        {result.explanation}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* ── Disclaimer ─────────────────────────────────────────── */}
        <div className="flex items-start gap-3 bg-amber-500/5 border border-amber-500/15 rounded-2xl p-5">
          <span className="text-amber-400/70 text-sm shrink-0 mt-0.5">⚠</span>
          <p className="text-amber-300/60 text-xs leading-relaxed">
            <span className="font-semibold text-amber-300/80">Medical Disclaimer: </span>
            This tool is for educational and research purposes only. It is not a substitute
            for professional medical advice, diagnosis, or treatment. Always consult a
            qualified healthcare provider.
          </p>
        </div>
      </main>
    </div>
  );
}
