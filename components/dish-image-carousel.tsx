"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const AUTOPLAY_INTERVAL_MS = 2800;
const TOUCH_RESUME_DELAY_MS = 3000;

interface DishImageCarouselProps {
  images: string[];
  alt: string;
  activeIndex: number;
  onIndexChange: (index: number) => void;
  zoomMode?: "none" | "hover" | "click";
  resetKey?: string | number | null;
  aspectClassName?: string;
  compactControls?: boolean;
  className?: string;
}

function computeOriginFromPoint(
  clientX: number,
  clientY: number,
  rect: DOMRect,
) {
  if (rect.width <= 0 || rect.height <= 0) {
    return { x: 50, y: 50 };
  }
  const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
  const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
  return { x, y };
}

function getPointerDistance(
  a: { x: number; y: number },
  b: { x: number; y: number },
) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export default function DishImageCarousel({
  images,
  alt,
  activeIndex,
  onIndexChange,
  zoomMode = "none",
  resetKey,
  aspectClassName = "aspect-[4/3] sm:aspect-[16/10]",
  compactControls = false,
  className = "",
}: DishImageCarouselProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [interactionVersion, setInteractionVersion] = useState(0);
  const [zoomScale, setZoomScale] = useState(1);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [isPinching, setIsPinching] = useState(false);
  const [isDraggingTouch, setIsDraggingTouch] = useState(false);
  const [isCoarseDevice, setIsCoarseDevice] = useState(false);
  const [lastInputWasTouch, setLastInputWasTouch] = useState(false);

  const activePointersRef = useRef(
    new Map<number, { x: number; y: number }>(),
  );
  const singleStartRef = useRef<{ x: number; y: number } | null>(null);
  const movedSignificantlyRef = useRef(false);
  const didPinchRef = useRef(false);
  const didSwipeRef = useRef(false);
  const pinchStartDistRef = useRef(0);
  const pinchStartScaleRef = useRef(1);
  const lastPointerTypeRef = useRef<string>("mouse");
  const lastTouchOrPenAtRef = useRef(0);
  const resumeTimeoutRef = useRef<number | null>(null);
  const zoomScaleRef = useRef(1);

  const safeImages = images.length > 0 ? images : ["/placeholder.svg"];
  const safeIndex =
    ((activeIndex % safeImages.length) + safeImages.length) % safeImages.length;
  const activeSrc = safeImages[safeIndex];
  const hasMultiple = safeImages.length > 1;
  const isZoomed = zoomScale > 1.01;

  const activeIndexRef = useRef(safeIndex);
  activeIndexRef.current = safeIndex;

  const onIndexChangeRef = useRef(onIndexChange);
  onIndexChangeRef.current = onIndexChange;

  const updateZoomScale = useCallback((nextScale: number) => {
    zoomScaleRef.current = nextScale;
    setZoomScale(nextScale);
  }, []);

  const clearResumeTimeout = useCallback(() => {
    if (resumeTimeoutRef.current !== null) {
      window.clearTimeout(resumeTimeoutRef.current);
      resumeTimeoutRef.current = null;
    }
  }, []);

  const scheduleTouchResume = useCallback(() => {
    clearResumeTimeout();
    if (zoomScaleRef.current > 1.01) {
      return;
    }
    resumeTimeoutRef.current = window.setTimeout(() => {
      resumeTimeoutRef.current = null;
      if (zoomScaleRef.current <= 1.01) {
        setIsPaused(false);
      }
    }, TOUCH_RESUME_DELAY_MS);
  }, [clearResumeTimeout]);

  const bumpInteraction = useCallback(() => {
    setInteractionVersion((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(hover: none), (pointer: coarse)");
    const updateCoarse = () => setIsCoarseDevice(mediaQuery.matches);
    updateCoarse();
    mediaQuery.addEventListener("change", updateCoarse);
    return () => mediaQuery.removeEventListener("change", updateCoarse);
  }, []);

  useEffect(() => {
    return () => {
      clearResumeTimeout();
    };
  }, [clearResumeTimeout]);

  useEffect(() => {
    clearResumeTimeout();
    setIsPaused(false);
  }, [resetKey, clearResumeTimeout]);

  useEffect(() => {
    updateZoomScale(1);
    setIsHovered(false);
    setIsPinching(false);
    setIsDraggingTouch(false);
    setOrigin({ x: 50, y: 50 });
    activePointersRef.current.clear();
    singleStartRef.current = null;
    pinchStartDistRef.current = 0;
    didPinchRef.current = false;
  }, [safeIndex, activeSrc, resetKey, updateZoomScale]);

  useEffect(() => {
    if (!hasMultiple || isPaused || isZoomed) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const nextIndex = (activeIndexRef.current + 1) % safeImages.length;
      onIndexChangeRef.current(nextIndex);
    }, AUTOPLAY_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [
    hasMultiple,
    isPaused,
    isZoomed,
    safeImages.length,
    interactionVersion,
    resetKey,
  ]);

  const stopControlEvent = (event: React.SyntheticEvent) => {
    event.stopPropagation();
  };

  const handleControlPointerDown = (
    event: React.PointerEvent<HTMLElement>,
  ) => {
    event.stopPropagation();
    lastPointerTypeRef.current = event.pointerType;
    if (event.pointerType !== "mouse") {
      lastTouchOrPenAtRef.current = Date.now();
      clearResumeTimeout();
      setIsPaused(true);
    }
  };

  const handleControlPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    if (event.pointerType !== "mouse") {
      lastTouchOrPenAtRef.current = Date.now();
      clearResumeTimeout();
      resumeTimeoutRef.current = window.setTimeout(() => {
        resumeTimeoutRef.current = null;
        if (zoomScaleRef.current <= 1.01) {
          setIsPaused(false);
        }
      }, TOUCH_RESUME_DELAY_MS);
    }
  };

  const goPrev = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    bumpInteraction();
    onIndexChange((safeIndex - 1 + safeImages.length) % safeImages.length);
  };

  const goNext = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    bumpInteraction();
    onIndexChange((safeIndex + 1) % safeImages.length);
  };

  const handleMouseEnter = () => {
    if (
      Date.now() - lastTouchOrPenAtRef.current < 700 ||
      lastPointerTypeRef.current !== "mouse"
    ) {
      return;
    }
    clearResumeTimeout();
    setIsPaused(true);
  };

  const handleMouseLeave = () => {
    if (Date.now() - lastTouchOrPenAtRef.current < 700) {
      return;
    }
    if (zoomScaleRef.current <= 1.01) {
      setIsPaused(false);
    }
  };

  const handleTouchStart = () => {
    lastTouchOrPenAtRef.current = Date.now();
    lastPointerTypeRef.current = "touch";
    clearResumeTimeout();
    setIsPaused(true);
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    lastTouchOrPenAtRef.current = Date.now();
    if (event.touches.length === 0) {
      if (zoomScaleRef.current <= 1.01) {
        scheduleTouchResume();
      } else {
        clearResumeTimeout();
      }
    }
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = event.pointerType;
    if (event.pointerType === "mouse") {
      clearResumeTimeout();
      setIsPaused(true);
    }
    if (zoomMode !== "hover" || event.pointerType !== "mouse") return;
    setIsHovered(true);
    setOrigin(
      computeOriginFromPoint(
        event.clientX,
        event.clientY,
        event.currentTarget.getBoundingClientRect(),
      ),
    );
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = event.pointerType;

    if (event.pointerType === "mouse") {
      setLastInputWasTouch(false);
      return;
    }

    lastTouchOrPenAtRef.current = Date.now();
    setLastInputWasTouch(true);
    clearResumeTimeout();
    setIsPaused(true);
    didSwipeRef.current = false;

    activePointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (activePointersRef.current.size === 1) {
      singleStartRef.current = { x: event.clientX, y: event.clientY };
      movedSignificantlyRef.current = false;
      didPinchRef.current = false;
      setIsDraggingTouch(false);
      return;
    }

    if (zoomMode === "click" && activePointersRef.current.size === 2) {
      const pointers = Array.from(activePointersRef.current.values());
      pinchStartDistRef.current = getPointerDistance(pointers[0], pointers[1]);
      pinchStartScaleRef.current = zoomScaleRef.current;
      didPinchRef.current = true;
      movedSignificantlyRef.current = true;
      setIsPinching(true);
      setIsDraggingTouch(false);

      const midX = (pointers[0].x + pointers[1].x) / 2;
      const midY = (pointers[0].y + pointers[1].y) / 2;
      setOrigin(
        computeOriginFromPoint(
          midX,
          midY,
          event.currentTarget.getBoundingClientRect(),
        ),
      );
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") {
      if (
        lastInputWasTouch &&
        Date.now() - lastTouchOrPenAtRef.current > 600
      ) {
        setLastInputWasTouch(false);
      }
      if (zoomMode === "hover") {
        if (!isHovered) setIsHovered(true);
        setOrigin(
          computeOriginFromPoint(
            event.clientX,
            event.clientY,
            event.currentTarget.getBoundingClientRect(),
          ),
        );
      } else if (zoomMode === "click" && zoomScaleRef.current > 1.01) {
        setOrigin(
          computeOriginFromPoint(
            event.clientX,
            event.clientY,
            event.currentTarget.getBoundingClientRect(),
          ),
        );
      }
      return;
    }

    if (!activePointersRef.current.has(event.pointerId)) return;

    activePointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (zoomMode === "click" && activePointersRef.current.size === 2) {
      const pointers = Array.from(activePointersRef.current.values());
      if (pinchStartDistRef.current > 0) {
        const currentDist = getPointerDistance(pointers[0], pointers[1]);
        const nextScale = Math.min(
          3,
          Math.max(
            1,
            pinchStartScaleRef.current *
              (currentDist / pinchStartDistRef.current),
          ),
        );
        updateZoomScale(nextScale);
        const midX = (pointers[0].x + pointers[1].x) / 2;
        const midY = (pointers[0].y + pointers[1].y) / 2;
        setOrigin(
          computeOriginFromPoint(
            midX,
            midY,
            event.currentTarget.getBoundingClientRect(),
          ),
        );
      }
      return;
    }

    if (activePointersRef.current.size === 1 && singleStartRef.current) {
      const dx = event.clientX - singleStartRef.current.x;
      const dy = event.clientY - singleStartRef.current.y;
      const movedEnough = Math.hypot(dx, dy) > 8;

      if (movedEnough) {
        movedSignificantlyRef.current = true;
      }

      if (
        zoomMode === "click" &&
        zoomScaleRef.current > 1.01 &&
        !didPinchRef.current &&
        movedEnough
      ) {
        setIsDraggingTouch(true);
        setOrigin(
          computeOriginFromPoint(
            event.clientX,
            event.clientY,
            event.currentTarget.getBoundingClientRect(),
          ),
        );
      }
    }
  };

  const cleanupPointer = (pointerId: number) => {
    activePointersRef.current.delete(pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartDistRef.current = 0;
      setIsPinching(false);
    }
    if (activePointersRef.current.size === 0) {
      singleStartRef.current = null;
      setIsDraggingTouch(false);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;

    lastTouchOrPenAtRef.current = Date.now();
    const startPoint = singleStartRef.current;
    const wasPinch = didPinchRef.current;
    const wasMoved = movedSignificantlyRef.current;

    cleanupPointer(event.pointerId);

    if (wasPinch) {
      if (
        activePointersRef.current.size === 0 &&
        zoomScaleRef.current <= 1.05
      ) {
        updateZoomScale(1);
        setOrigin({ x: 50, y: 50 });
        scheduleTouchResume();
      } else if (zoomScaleRef.current > 1.01) {
        clearResumeTimeout();
      }
      return;
    }

    if (activePointersRef.current.size > 0) return;

    if (hasMultiple && zoomScaleRef.current <= 1.01 && startPoint) {
      const dx = event.clientX - startPoint.x;
      const dy = event.clientY - startPoint.y;
      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
        didSwipeRef.current = true;
        if (dx > 0) goPrev();
        else goNext();
        scheduleTouchResume();
        return;
      }
    }

    if (zoomMode === "click" && !wasMoved) {
      if (zoomScaleRef.current > 1.01) {
        updateZoomScale(1);
        setOrigin({ x: 50, y: 50 });
        scheduleTouchResume();
      } else {
        setOrigin(
          computeOriginFromPoint(
            event.clientX,
            event.clientY,
            event.currentTarget.getBoundingClientRect(),
          ),
        );
        updateZoomScale(2.2);
        clearResumeTimeout();
      }
      return;
    }

    if (zoomScaleRef.current <= 1.01) {
      scheduleTouchResume();
    } else {
      clearResumeTimeout();
    }
  };

  const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    cleanupPointer(event.pointerId);
    if (activePointersRef.current.size === 0 && zoomScaleRef.current <= 1.01) {
      scheduleTouchResume();
    }
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;

    if (zoomMode === "hover") {
      setIsHovered(false);
      setOrigin({ x: 50, y: 50 });
      setIsPaused(false);
      return;
    }

    if (zoomScaleRef.current <= 1.01) {
      setIsPaused(false);
    }
  };

  const handleContainerClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      event.stopPropagation();
      return;
    }

    if (zoomMode !== "click") {
      return;
    }

    if (
      lastPointerTypeRef.current !== "mouse" ||
      Date.now() - lastTouchOrPenAtRef.current < 500
    ) {
      event.stopPropagation();
      return;
    }

    event.stopPropagation();
    if (zoomScaleRef.current > 1.01) {
      updateZoomScale(1);
      setOrigin({ x: 50, y: 50 });
    } else {
      setOrigin(
        computeOriginFromPoint(
          event.clientX,
          event.clientY,
          event.currentTarget.getBoundingClientRect(),
        ),
      );
      updateZoomScale(2.2);
    }
  };

  const currentScale =
    zoomMode === "hover"
      ? isHovered
        ? 1.35
        : 1
      : zoomMode === "click"
        ? zoomScale
        : 1;

  const cursorClass =
    zoomMode === "click"
      ? isZoomed
        ? "cursor-zoom-out"
        : "cursor-zoom-in"
      : "";

  const touchAction =
    zoomMode === "click"
      ? isZoomed || isPinching
        ? "none"
        : "pan-y"
      : hasMultiple
        ? "pan-y"
        : "auto";

  const showTouchHint =
    zoomMode === "click" && (isCoarseDevice || lastInputWasTouch);

  return (
    <div
      onClick={handleContainerClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={handlePointerLeave}
      style={{ touchAction }}
      className={`relative ${aspectClassName} w-full overflow-hidden bg-background select-none ${cursorClass} ${className}`}
    >
      {safeImages.map((src, idx) => {
        const isActive = idx === safeIndex;
        return (
          <div
            key={`${src}-${idx}`}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-all duration-500 ease-in-out ${
              isActive
                ? "opacity-100 z-0"
                : "opacity-0 pointer-events-none z-0"
            }`}
          >
            <Image
              src={src}
              alt={alt}
              fill
              draggable={false}
              className={`object-cover object-center ${
                isPinching || isDraggingTouch
                  ? "transition-none"
                  : "transition-transform duration-300 ease-out"
              }`}
              style={{
                transform: isActive ? `scale(${currentScale})` : "scale(1)",
                transformOrigin: isActive
                  ? `${origin.x}% ${origin.y}%`
                  : "50% 50%",
              }}
            />
          </div>
        );
      })}

      {showTouchHint && (
        <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-full border border-white/15 bg-black/65 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-xs shadow-sm">
          {isZoomed
            ? "Arrastra para explorar • Toca para salir"
            : "Toca para acercar"}
        </div>
      )}

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={goPrev}
            onPointerDown={handleControlPointerDown}
            onPointerMove={stopControlEvent}
            onPointerUp={handleControlPointerUp}
            onPointerCancel={handleControlPointerUp}
            aria-label="Foto anterior"
            className={`absolute left-2 z-30 flex items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-xs transition-colors hover:border-primary hover:bg-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
              compactControls
                ? "top-[38%] -translate-y-1/2 h-7 w-7"
                : "top-1/2 -translate-y-1/2 h-9 w-9"
            }`}
          >
            <ChevronLeft
              className={compactControls ? "h-4 w-4" : "h-5 w-5"}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={goNext}
            onPointerDown={handleControlPointerDown}
            onPointerMove={stopControlEvent}
            onPointerUp={handleControlPointerUp}
            onPointerCancel={handleControlPointerUp}
            aria-label="Foto siguiente"
            className={`absolute right-2 z-30 flex items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-xs transition-colors hover:border-primary hover:bg-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
              compactControls
                ? "top-[38%] -translate-y-1/2 h-7 w-7"
                : "top-1/2 -translate-y-1/2 h-9 w-9"
            }`}
          >
            <ChevronRight
              className={compactControls ? "h-4 w-4" : "h-5 w-5"}
              aria-hidden="true"
            />
          </button>

          <div
            onClick={stopControlEvent}
            onPointerDown={handleControlPointerDown}
            onPointerMove={stopControlEvent}
            onPointerUp={handleControlPointerUp}
            onPointerCancel={handleControlPointerUp}
            className={`absolute z-30 flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 backdrop-blur-xs ${
              compactControls
                ? "top-3 right-3"
                : "bottom-3 left-1/2 -translate-x-1/2"
            }`}
          >
            {safeImages.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                aria-label={`Ver foto ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  bumpInteraction();
                  onIndexChange(idx);
                }}
                onPointerDown={handleControlPointerDown}
                onPointerUp={handleControlPointerUp}
                onPointerCancel={handleControlPointerUp}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === safeIndex
                    ? "w-4 bg-primary"
                    : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
