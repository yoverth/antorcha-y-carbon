"use client";

import { useEffect, useRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface ImageLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: string[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  title?: string;
}

export default function ImageLightbox({
  open,
  onOpenChange,
  images,
  currentIndex,
  onIndexChange,
  title = "Vista previa de imagen",
}: ImageLightboxProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const safeImages = images.length > 0 ? images : ["/placeholder.svg"];
  const safeIndex =
    ((currentIndex % safeImages.length) + safeImages.length) % safeImages.length;
  const hasMultiple = safeImages.length > 1;

  const goPrev = () => {
    onIndexChange((safeIndex - 1 + safeImages.length) % safeImages.length);
  };

  const goNext = () => {
    onIndexChange((safeIndex + 1) % safeImages.length);
  };

  useEffect(() => {
    if (!open || !hasMultiple) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onIndexChange((safeIndex - 1 + safeImages.length) % safeImages.length);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        onIndexChange((safeIndex + 1) % safeImages.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, hasMultiple, safeIndex, safeImages.length, onIndexChange]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultiple || !touchStartRef.current || event.changedTouches.length !== 1)
      return;
    const dx = event.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = event.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) goPrev();
      else goNext();
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xs data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          onClick={() => onOpenChange(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          aria-describedby={undefined}
          className="fixed inset-0 z-[101] flex flex-col items-center justify-center p-4 sm:p-8 outline-none"
        >
          <DialogPrimitive.Title className="sr-only">
            {title}
          </DialogPrimitive.Title>

          {/* Close Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenChange(false);
            }}
            aria-label="Cerrar visor de imagen"
            className="fixed top-4 right-4 z-[102] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:border-primary hover:bg-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Previous Arrow */}
          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Imagen anterior"
              className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-[102] flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:border-primary hover:bg-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
          )}

          {/* Main Image (click outside closes, click image does not) */}
          <img
            src={safeImages[safeIndex]}
            alt={title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[90vw] w-auto h-auto object-contain rounded-lg shadow-2xl select-none"
          />

          {/* Next Arrow */}
          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Imagen siguiente"
              className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-[102] flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:border-primary hover:bg-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          )}

          {/* Caption & Dots */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 flex flex-col items-center gap-2"
          >
            <p className="text-sm font-medium text-white text-center">
              {title}
              {hasMultiple && (
                <span className="ml-2 text-xs text-neutral-300">
                  ({safeIndex + 1} / {safeImages.length})
                </span>
              )}
            </p>
            {hasMultiple && (
              <div className="flex items-center gap-2">
                {safeImages.map((imgSrc, idx) => (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    aria-label={`Ir a imagen ${idx + 1}`}
                    onClick={() => onIndexChange(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === safeIndex
                        ? "w-6 bg-primary"
                        : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
