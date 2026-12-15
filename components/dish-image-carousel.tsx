"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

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

  const safeImages = images.length > 0 ? images : ["/placeholder.svg"];
  const safeIndex =
    ((activeIndex % safeImages.length) + safeImages.length) % safeImages.length;
  const activeSrc = safeImages[safeIndex];
  const hasMultiple = safeImages.length > 1;
  const isZoomed = zoomScale > 1.01;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(hover: none), (pointer: coarse)");
    const updateCoarse = () => setIsCoarseDevice(mediaQuery.matches);
    updateCoarse();
    mediaQuery.addEventListener("change", updateCoarse);
    return () => mediaQuery.removeEventListener("change", updateCoarse);
  }, []);

  useEffect(() => {
    setZoomScale(1);
    setIsHovered(false);
    setIsPinching(false);
    setIsDraggingTouch(false);
    setOrigin({ x: 50, y: 50 });
    activePointersRef.current.clear();
    singleStartRef.current = null;
    pinchStartDistRef.current = 0;
    didPinchRef.current = false;
  }, [safeIndex, activeSrc, resetKey]);

  const stopControlEvent = (event: React.SyntheticEvent) => {
    event.stopPropagation();
  };

  const goPrev = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    onIndexChange((safeIndex - 1 + safeImages.length) % safeImages.length);
  };

  const goNext = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    onIndexChange((safeIndex + 1) % safeImages.length);
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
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
      pinchStartScaleRef.current = zoomScale;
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
      } else if (zoomMode === "click" && isZoomed) {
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
        setZoomScale(nextScale);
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
        isZoomed &&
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
      if (activePointersRef.current.size === 0 && zoomScale <= 1.05) {
        setZoomScale(1);
        setOrigin({ x: 50, y: 50 });
      }
      return;
    }

    if (activePointersRef.current.size > 0) return;

    if (hasMultiple && !isZoomed && startPoint) {
      const dx = event.clientX - startPoint.x;
      const dy = event.clientY - startPoint.y;
      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
        didSwipeRef.current = true;
        if (dx > 0) goPrev();
        else goNext();
        return;
      }
    }

    if (zoomMode === "click" && !wasMoved) {
      if (isZoomed) {
        setZoomScale(1);
        setOrigin({ x: 50, y: 50 });
      } else {
        setOrigin(
          computeOriginFromPoint(
            event.clientX,
            event.clientY,
            event.currentTarget.getBoundingClientRect(),
          ),
        );
        setZoomScale(2.2);
      }
    }
  };

  const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    cleanupPointer(event.pointerId);
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;

    if (zoomMode === "hover") {
      setIsHovered(false);
      setOrigin({ x: 50, y: 50 });
    } else if (zoomMode === "click") {
      setZoomScale(1);
      setOrigin({ x: 50, y: 50 });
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
    if (isZoomed) {
      setZoomScale(1);
      setOrigin({ x: 50, y: 50 });
    } else {
      setOrigin(
        computeOriginFromPoint(
          event.clientX,
          event.clientY,
          event.currentTarget.getBoundingClientRect(),
        ),
      );
      setZoomScale(2.2);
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
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={handlePointerLeave}
      style={{ touchAction }}
      className={`relative ${aspectClassName} w-full overflow-hidden bg-background select-none ${cursorClass} ${className}`}
    >
      <Image
        src={activeSrc}
        alt={alt}
        fill
        draggable={false}
        className={`object-cover object-center ${
          isPinching || isDraggingTouch
            ? "transition-none"
            : "transition-transform duration-300 ease-out"
        }`}
        style={{
          transform: `scale(${currentScale})`,
          transformOrigin: `${origin.x}% ${origin.y}%`,
        }}
      />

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
            onPointerDown={stopControlEvent}
            onPointerMove={stopControlEvent}
            onPointerUp={stopControlEvent}
            onPointerCancel={stopControlEvent}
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
            onPointerDown={stopControlEvent}
            onPointerMove={stopControlEvent}
            onPointerUp={stopControlEvent}
            onPointerCancel={stopControlEvent}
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
            onPointerDown={stopControlEvent}
            onPointerMove={stopControlEvent}
            onPointerUp={stopControlEvent}
            onPointerCancel={stopControlEvent}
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
                  onIndexChange(idx);
                }}
                onPointerDown={stopControlEvent}
                onPointerUp={stopControlEvent}
                onPointerCancel={stopControlEvent}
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
