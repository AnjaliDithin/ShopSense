"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface GalleryPin {
  id: string;
  x: number;
  y: number;
  title: string;
  detail: string;
}

const PIN_POSITIONS = [
  { x: 28, y: 34 },
  { x: 68, y: 40 },
  { x: 46, y: 72 },
];

export function InteractiveProductGallery({
  images,
  productName,
  selectedIndex,
  onSelectIndex,
  specs = [],
  aiPros = [],
  aspectClass = "aspect-square",
  enableLightbox = true,
}: {
  images: string[];
  productName: string;
  selectedIndex: number;
  onSelectIndex: (idx: number) => void;
  specs?: { label: string; value: string }[];
  aiPros?: string[];
  aspectClass?: string;
  enableLightbox?: boolean;
}) {
  const safeImages = images.length > 0 ? images : ["/images/hero-showcase.jpg"];
  const currentIndex = Math.min(selectedIndex, safeImages.length - 1);
  const currentImage = safeImages[currentIndex];

  const [zoomActive, setZoomActive] = useState(false);
  const [pointerPos, setPointerPos] = useState({ x: 50, y: 50 });
  const [showPins, setShowPins] = useState(false);
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);

  const pins: GalleryPin[] = useMemo(() => {
    const items: { title: string; detail: string }[] = [];
    for (const s of specs.slice(0, 2)) {
      items.push({ title: s.label, detail: s.value });
    }
    if (aiPros[0]) {
      items.push({ title: "Verified Buyer Highlight", detail: aiPros[0] });
    } else if (specs[2]) {
      items.push({ title: specs[2].label, detail: specs[2].value });
    }
    return items.slice(0, 3).map((item, idx) => ({
      id: `pin-${idx}`,
      x: PIN_POSITIONS[idx].x,
      y: PIN_POSITIONS[idx].y,
      title: item.title,
      detail: item.detail,
    }));
  }, [specs, aiPros]);

  const goPrev = useCallback(() => {
    onSelectIndex((currentIndex - 1 + safeImages.length) % safeImages.length);
  }, [currentIndex, safeImages.length, onSelectIndex]);

  const goNext = useCallback(() => {
    onSelectIndex((currentIndex + 1) % safeImages.length);
  }, [currentIndex, safeImages.length, onSelectIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        setLightboxZoomed(false);
      } else if (e.key === "ArrowLeft" && safeImages.length > 1) {
        goPrev();
      } else if (e.key === "ArrowRight" && safeImages.length > 1) {
        goNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, safeImages.length, goPrev, goNext]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomActive || showPins) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setPointerPos({ x, y });
  };

  return (
    <div className="space-y-3">
      {/* Main Interactive Stage */}
      <div
        className={`group relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white select-none ${
          zoomActive && !showPins ? "cursor-zoom-out" : "cursor-zoom-in"
        }`}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          if (!zoomActive) setPointerPos({ x: 50, y: 50 });
        }}
        onClick={() => {
          if (showPins) {
            setActivePinId(null);
            return;
          }
          setZoomActive((prev) => !prev);
        }}
      >
        <img
          src={currentImage}
          alt={productName}
          draggable={false}
          style={{
            transformOrigin: `${pointerPos.x}% ${pointerPos.y}%`,
            transform: zoomActive && !showPins ? "scale(2.05)" : "scale(1)",
          }}
          className={`${aspectClass} w-full object-cover transition-transform duration-200 ease-out`}
        />

        {/* Top-left interactive hint / counter */}
        <div
          className="absolute left-3 top-3 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {safeImages.length > 1 && (
            <span className="rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#0F172A] shadow-xs backdrop-blur-xs tabular-nums">
              {currentIndex + 1} / {safeImages.length}
            </span>
          )}
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#475569] shadow-xs backdrop-blur-xs">
            {showPins
              ? "Click pins to inspect specs"
              : zoomActive
              ? "Move cursor to pan • Click to reset"
              : "Click image to zoom"}
          </span>
        </div>

        {/* Top-right interactive toolbar */}
        <div
          className="absolute right-3 top-3 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {pins.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setShowPins((prev) => {
                  const next = !prev;
                  if (next) {
                    setZoomActive(false);
                    setActivePinId(pins[0]?.id ?? null);
                  } else {
                    setActivePinId(null);
                  }
                  return next;
                });
              }}
              aria-pressed={showPins}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-semibold shadow-xs backdrop-blur-xs transition-colors cursor-pointer ${
                showPins
                  ? "border-[#09090B] bg-[#09090B] text-white"
                  : "border-white/70 bg-white/90 text-[#0F172A] hover:border-[#09090B] hover:text-[#09090B]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI Spec Pins</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setShowPins(false);
              setZoomActive((prev) => !prev);
            }}
            aria-label={zoomActive ? "Zoom out" : "Zoom in"}
            className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-xs backdrop-blur-xs transition-colors cursor-pointer ${
              zoomActive
                ? "border-[#09090B] bg-[#09090B] text-white"
                : "border-white/70 bg-white/90 text-[#0F172A] hover:border-[#09090B] hover:text-[#09090B]"
            }`}
          >
            {zoomActive ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
          </button>

          {enableLightbox && (
            <button
              type="button"
              onClick={() => {
                setZoomActive(false);
                setLightboxOpen(true);
              }}
              aria-label="Open fullscreen image viewer"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/90 text-[#0F172A] shadow-xs backdrop-blur-xs transition-colors hover:border-[#09090B] hover:text-[#09090B] cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Prev / Next buttons for multi-image galleries */}
        {safeImages.length > 1 && !zoomActive && (
          <div onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2E8F0] bg-white/90 text-[#0F172A] opacity-90 shadow-sm backdrop-blur-xs transition-all hover:bg-white hover:text-[#09090B] sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2E8F0] bg-white/90 text-[#0F172A] opacity-90 shadow-sm backdrop-blur-xs transition-all hover:bg-white hover:text-[#09090B] sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Interactive AI Spec Pins Overlay */}
        {showPins &&
          pins.map((pin, idx) => {
            const isSelected = activePinId === pin.id;
            return (
              <div
                key={pin.id}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setActivePinId(isSelected ? null : pin.id)}
                  aria-label={`Inspect ${pin.title}`}
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md transition-transform hover:scale-110 cursor-pointer ${
                    isSelected
                      ? "border-white bg-[#09090B] text-white scale-110"
                      : "border-[#09090B] bg-white/95 text-[#09090B]"
                  }`}
                >
                  {!isSelected && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-[#09090B]/30" />
                  )}
                  <span className="relative">{idx + 1}</span>
                </button>

                {isSelected && (
                  <div
                    className={`absolute z-20 mt-2 w-56 rounded-xl border border-[#E4E4E7] bg-white/95 p-3 text-left shadow-lg backdrop-blur-md ${
                      pin.x > 55 ? "right-0" : "left-0"
                    }`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#09090B]">
                      {pin.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#0F172A]">
                      {pin.detail}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => {
                setZoomActive(false);
                onSelectIndex(idx);
              }}
              aria-label={`View image ${idx + 1} of ${safeImages.length}`}
              className={`h-18 w-18 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition-all cursor-pointer ${
                currentIndex === idx
                  ? "border-[#09090B] ring-2 ring-[#09090B]/20"
                  : "border-[#E2E8F0] opacity-80 hover:border-[#CBD5E1] hover:opacity-100"
              }`}
            >
              <img src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {enableLightbox && lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#0F172A]/92 p-4 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} fullscreen gallery`}
          onClick={() => {
            setLightboxOpen(false);
            setLightboxZoomed(false);
          }}
        >
          <div
            className="flex items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-sm font-semibold">{productName}</p>
              <p className="text-xs text-slate-300">
                Image {currentIndex + 1} of {safeImages.length} • Use arrow keys to switch
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoomed((z) => !z)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20 cursor-pointer"
              >
                {lightboxZoomed ? (
                  <>
                    <ZoomOut className="h-4 w-4" />
                    Reset Zoom
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-4 w-4" />
                    Zoom 1.6x
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setLightboxZoomed(false);
                }}
                aria-label="Close fullscreen gallery"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className="relative my-4 flex flex-1 items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={currentImage}
              alt={productName}
              onClick={() => setLightboxZoomed((z) => !z)}
              className={`max-h-[72vh] max-w-full rounded-2xl object-contain transition-transform duration-300 cursor-pointer ${
                lightboxZoomed ? "scale-150" : "scale-100"
              }`}
            />

            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {safeImages.length > 1 && (
            <div
              className="mx-auto flex gap-2.5 overflow-x-auto pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              {safeImages.map((img, idx) => (
                <button
                  key={`lb-${img}-${idx}`}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                    currentIndex === idx
                      ? "border-[#60A5FA] ring-2 ring-[#60A5FA]/40"
                      : "border-white/20 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
