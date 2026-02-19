"use client";

import { useState, useRef, useCallback } from "react";
import QRCode from "qrcode";
import { Download, Copy, Link, Sparkles, RefreshCw, Check } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

type QRFormat = "png" | "svg";
type QRSize = 200 | 300 | 400 | 512;

const PRESETS = [
  { label: "Small", size: 200 as QRSize },
  { label: "Medium", size: 300 as QRSize },
  { label: "Large", size: 400 as QRSize },
  { label: "XL", size: 512 as QRSize },
];

const ERROR_LEVELS = ["L", "M", "Q", "H"] as const;
type ErrorLevel = (typeof ERROR_LEVELS)[number];

export default function QRGenerator() {
  const [url, setUrl] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [size, setSize] = useState<QRSize>(300);
  const [format, setFormat] = useState<QRFormat>("png");
  const [errorLevel, setErrorLevel] = useState<ErrorLevel>("M");
  const [fgColor, setFgColor] = useState("#ffffff");
  const [bgColor, setBgColor] = useState("#0f0f13");
  const [copied, setCopied] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const isValidUrl = (value: string) => {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  };

  const generate = useCallback(async (value = url) => {
    if (!value.trim()) {
      toast.error("Please enter a URL first.");
      return;
    }
    if (!isValidUrl(value)) {
      toast.error("Enter a valid URL (e.g. https://example.com)");
      return;
    }

    setLoading(true);
    try {
      const opts = {
        errorCorrectionLevel: errorLevel,
        margin: 2,
        width: size,
        color: { dark: fgColor, light: bgColor },
      };

      const [dataUrl, svg] = await Promise.all([
        QRCode.toDataURL(value, opts),
        QRCode.toString(value, { ...opts, type: "svg" }),
      ]);

      setQrDataUrl(dataUrl);
      setQrSvg(svg);
      toast.success("QR code generated!", { icon: "✨" });
    } catch {
      toast.error("Failed to generate QR code.");
    } finally {
      setLoading(false);
    }
  }, [url, size, errorLevel, fgColor, bgColor]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") generate();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    setUrl(pasted);
    setTimeout(() => generate(pasted), 0);
  };

  const downloadPng = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `qr-${Date.now()}.png`;
    a.click();
    toast.success("PNG downloaded!");
  };

  const downloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qr-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("SVG downloaded!");
  };

  const copyImage = async () => {
    if (!qrDataUrl) return;
    try {
      const res = await fetch(qrDataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copy not supported in this browser.");
    }
  };

  const reset = () => {
    setUrl("");
    setQrDataUrl(null);
    setQrSvg(null);
  };

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#22222f",
            color: "#f0f0f5",
            border: "1px solid #2e2e3e",
            borderRadius: "12px",
            fontSize: "14px",
          },
        }}
      />

      <div className="min-h-screen flex flex-col items-center justify-start px-4 py-16 gap-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium"
            style={{ background: "rgba(124,58,237,0.15)", color: "#a855f7", border: "1px solid rgba(124,58,237,0.3)" }}>
            <Sparkles size={12} />
            QR Code Generator
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight"
            style={{ color: "#f0f0f5" }}>
            Paste. Generate. Done.
          </h1>
          <p className="text-base max-w-md mx-auto" style={{ color: "#8888aa" }}>
            Turn any URL into a scannable QR code instantly. Customize size, colors, and download in PNG or SVG.
          </p>
        </div>

        {/* Main Card */}
        <div className="w-full max-w-xl rounded-2xl p-6 space-y-5 glass">
          {/* URL Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium" style={{ color: "#8888aa" }}>
              URL
            </label>
            <div className="relative flex items-center">
              <Link size={16} className="absolute left-3.5 pointer-events-none" style={{ color: "#8888aa" }} />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                placeholder="https://your-link.com"
                className="w-full pl-9 pr-4 py-3 rounded-xl text-sm transition-all glow-ring"
                style={{
                  background: "#0f0f13",
                  border: "1px solid #2e2e3e",
                  color: "#f0f0f5",
                  outline: "none",
                }}
              />
              {url && (
                <button
                  onClick={reset}
                  className="absolute right-3 p-1 rounded-lg transition-colors hover:opacity-70"
                  style={{ color: "#8888aa" }}
                >
                  <RefreshCw size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Options Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Size Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: "#8888aa" }}>Size</label>
              <div className="flex gap-1">
                {PRESETS.map((p) => (
                  <button
                    key={p.size}
                    onClick={() => setSize(p.size)}
                    className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{
                      background: size === p.size ? "rgba(124,58,237,0.25)" : "#0f0f13",
                      border: `1px solid ${size === p.size ? "#7c3aed" : "#2e2e3e"}`,
                      color: size === p.size ? "#a855f7" : "#8888aa",
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Correction */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: "#8888aa" }}>Error Correction</label>
              <div className="flex gap-1">
                {ERROR_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setErrorLevel(lvl)}
                    className="flex-1 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{
                      background: errorLevel === lvl ? "rgba(124,58,237,0.25)" : "#0f0f13",
                      border: `1px solid ${errorLevel === lvl ? "#7c3aed" : "#2e2e3e"}`,
                      color: errorLevel === lvl ? "#a855f7" : "#8888aa",
                    }}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Color Options */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: "#8888aa" }}>QR Color</label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: "#0f0f13", border: "1px solid #2e2e3e" }}>
                <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent" />
                <span className="text-xs font-mono" style={{ color: "#8888aa" }}>{fgColor}</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium" style={{ color: "#8888aa" }}>Background</label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: "#0f0f13", border: "1px solid #2e2e3e" }}>
                <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)}
                  className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent" />
                <span className="text-xs font-mono" style={{ color: "#8888aa" }}>{bgColor}</span>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={() => generate()}
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-semibold text-sm text-white btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating…
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Sparkles size={15} />
                Generate QR Code
              </span>
            )}
          </button>
        </div>

        {/* QR Output */}
        {qrDataUrl && (
          <div className="w-full max-w-xl animate-fade-in">
            <div className="rounded-2xl p-6 glass space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: "#8888aa" }}>Your QR Code</span>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ background: "#22c55e" }} />
                  <span className="text-xs" style={{ color: "#22c55e" }}>Ready</span>
                </div>
              </div>

              {/* QR Image */}
              <div className="flex justify-center">
                <div className="p-4 rounded-2xl qr-ready"
                  style={{ background: bgColor, border: "1px solid #2e2e3e" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={imgRef}
                    src={qrDataUrl}
                    alt="Generated QR Code"
                    width={size}
                    height={size}
                    style={{ display: "block", borderRadius: "8px" }}
                  />
                </div>
              </div>

              {/* URL preview */}
              <div className="px-3 py-2 rounded-lg text-xs truncate"
                style={{ background: "#0f0f13", border: "1px solid #2e2e3e", color: "#a855f7" }}>
                {url}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={copyImage}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all hover:opacity-80"
                  style={{ background: "#22222f", border: "1px solid #2e2e3e", color: "#f0f0f5" }}
                >
                  {copied ? <Check size={14} style={{ color: "#22c55e" }} /> : <Copy size={14} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button
                  onClick={downloadPng}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all hover:opacity-80"
                  style={{ background: "#22222f", border: "1px solid #2e2e3e", color: "#f0f0f5" }}
                >
                  <Download size={14} />
                  PNG
                </button>
                <button
                  onClick={downloadSvg}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all hover:opacity-80"
                  style={{ background: "#22222f", border: "1px solid #2e2e3e", color: "#f0f0f5" }}
                >
                  <Download size={14} />
                  SVG
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="text-xs pb-8" style={{ color: "#4a4a6a" }}>
          Press Enter or paste a URL to generate instantly
        </p>
      </div>
    </>
  );
}
