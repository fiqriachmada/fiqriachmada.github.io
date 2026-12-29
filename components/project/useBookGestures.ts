"use client";

import type React from "react";
import { useCallback, useRef, useState } from "react";

interface UseBookGesturesOptions {
  onNext: () => void;
  onPrev: () => void;
}

export function useBookGestures({ onNext, onPrev }: UseBookGesturesOptions) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const mouseStartXRef = useRef<number | null>(null);
  const mouseStartYRef = useRef<number | null>(null);
  const panStartRef = useRef({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);

  const updateZoom = useCallback((updater: number | ((prev: number) => number)) => {
    setZoomLevel((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      const clamped = Math.min(Math.max(Number(next.toFixed(2)), 0.6), 2.5);
      zoomRef.current = clamped;
      if (clamped <= 1) panRef.current = { x: 0, y: 0 };
      return clamped;
    });
  }, []);

  const clampPan = (x: number, y: number) => {
    const maxX = Math.max((zoomRef.current - 1) * 1.35, 0);
    const maxY = Math.max((zoomRef.current - 1) * 1.15, 0);
    return {
      x: Math.min(Math.max(x, -maxX), maxX),
      y: Math.min(Math.max(y, -maxY), maxY),
    };
  };

  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      pinchStartDistRef.current = getTouchDistance(e.touches);
      pinchStartZoomRef.current = zoomRef.current;
      touchStartXRef.current = null;
      touchStartYRef.current = null;
    } else if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
      panStartRef.current = { ...panRef.current };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDistRef.current !== null) {
      const scale = getTouchDistance(e.touches) / pinchStartDistRef.current;
      updateZoom(pinchStartZoomRef.current * scale);
    } else if (
      e.touches.length === 1 &&
      zoomRef.current > 1 &&
      touchStartXRef.current !== null &&
      touchStartYRef.current !== null
    ) {
      const dx = (e.touches[0].clientX - touchStartXRef.current) * 0.0045;
      const dy = -(e.touches[0].clientY - touchStartYRef.current) * 0.0045;
      panRef.current = clampPan(panStartRef.current.x + dx, panStartRef.current.y + dy);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (pinchStartDistRef.current !== null) {
      if (e.touches.length < 2) pinchStartDistRef.current = null;
      return;
    }
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    if (zoomRef.current <= 1) {
      const diffX = e.changedTouches[0].clientX - touchStartXRef.current;
      const diffY = e.changedTouches[0].clientY - touchStartYRef.current;
      if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX < 0) onNext();
        else onPrev();
      }
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    mouseStartXRef.current = e.clientX;
    mouseStartYRef.current = e.clientY;
    panStartRef.current = { ...panRef.current };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (
      !isDraggingRef.current ||
      zoomRef.current <= 1 ||
      mouseStartXRef.current === null ||
      mouseStartYRef.current === null
    ) {
      return;
    }
    const dx = (e.clientX - mouseStartXRef.current) * 0.0045;
    const dy = -(e.clientY - mouseStartYRef.current) * 0.0045;
    panRef.current = clampPan(panStartRef.current.x + dx, panStartRef.current.y + dy);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (mouseStartXRef.current === null || mouseStartYRef.current === null) return;
    if (zoomRef.current <= 1) {
      const diffX = e.clientX - mouseStartXRef.current;
      const diffY = e.clientY - mouseStartYRef.current;
      if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX < 0) onNext();
        else onPrev();
      }
    }
    mouseStartXRef.current = null;
    mouseStartYRef.current = null;
  };

  return {
    zoomLevel,
    zoomRef,
    panRef,
    updateZoom,
    gestureHandlers: {
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseUp,
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}
