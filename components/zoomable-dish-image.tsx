"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

interface ZoomableDishImageProps {
  src: string;
  alt: string;
  resetKey?: string | number | null;
  aspectClassName?: string;
}

function getTouchDistance(touches: React.TouchList) {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

export default function ZoomableDishImage({
  src,
  alt,
  resetKey,
  aspectClassName = "aspect-[4/3] sm:aspect-[16/10]",
}: ZoomableDishImageProps) {
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const pinchStartDistanceRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(1);
  const didPinchRef = useRef(false);

  useEffect(() => {
    setZoomScale(1);
    setZoomOrigin({ x: 50, y: 50 });
  }, [resetKey, src]);

  const updateOriginFromClientPoint = (
    clientX: number,
    clientY: number,
    rect: DOMRect,
  ) => {
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleImageClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (didPinchRef.current) {
      didPinchRef.current = false;
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (zoomScale > 1) {
      setZoomScale(1);
      setZoomOrigin({ x: 50, y: 50 });
    } else {
      updateOriginFromClientPoint(event.clientX, event.clientY, rect);
      setZoomScale(1.8);
    }
  };

  const handleImageMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (zoomScale <= 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    updateOriginFromClientPoint(event.clientX, event.clientY, rect);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 1) {
      didPinchRef.current = false;
    }
    if (event.touches.length === 2) {
      didPinchRef.current = true;
      pinchStartDistanceRef.current = getTouchDistance(event.touches);
      pinchStartScaleRef.current = zoomScale;
      const rect = event.currentTarget.getBoundingClientRect();
      const midX = (event.touches[0].clientX + event.touches[1].clientX) / 2;
      const midY = (event.touches[0].clientY + event.touches[1].clientY) / 2;
      updateOriginFromClientPoint(midX, midY, rect);
    }
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2 && pinchStartDistanceRef.current) {
      const currentDistance = getTouchDistance(event.touches);
      const nextScale =
        pinchStartScaleRef.current *
        (currentDistance / pinchStartDistanceRef.current);
      setZoomScale(Math.min(2.6, Math.max(1, nextScale)));
    }
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length < 2) {
      pinchStartDistanceRef.current = null;
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={
        zoomScale > 1
          ? `Alejar fotografía de ${alt}`
          : `Acercar fotografía de ${alt}`
      }
      onClick={handleImageClick}
      onMouseMove={handleImageMouseMove}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setZoomScale((prev) => (prev > 1 ? 1 : 1.8));
          setZoomOrigin({ x: 50, y: 50 });
        }
      }}
      style={{ touchAction: "none" }}
      className={`relative ${aspectClassName} w-full overflow-hidden rounded-lg border border-border bg-background select-none animate-in zoom-in-95 duration-300 ${
        zoomScale > 1 ? "cursor-zoom-out" : "cursor-zoom-in"
      }`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority
        className="object-cover transition-transform duration-300 ease-out"
        style={{
          transform: `scale(${zoomScale})`,
          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
        }}
      />
    </div>
  );
}
