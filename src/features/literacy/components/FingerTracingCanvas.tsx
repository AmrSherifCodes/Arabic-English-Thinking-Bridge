// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Eraser, PenTool, CheckCircle2 } from 'lucide-react';

export interface FingerTracingCanvasHandle {
  undo: () => void;
  clear: () => void;
}

export interface FingerTracingCanvasProps {
  guideText: string;
  title?: string;
  onPracticeComplete?: () => void;
  completeLabel?: string;
  height?: number;
  /** Full-screen studio mode: fills parent flex container, hides built-in header/footer controls */
  studioMode?: boolean;
  /** Stroke line width in CSS pixels (default 12) */
  strokeWidth?: number;
  /** Fired whenever stroke count changes (e.g., to enable/disable Undo & Clear) */
  onStrokeCountChange?: (count: number) => void;
  /** Fired on first pointer down inside the canvas */
  onFirstInteract?: () => void;
  /** Text direction for Arabic (rtl) or English (ltr) letter tracing */
  direction?: 'rtl' | 'ltr';
  /** Show a gentle guided start dot for stroke-order clarity */
  showStartDot?: boolean;
}

interface StrokeRecord {
  width: number;
  points: Array<{ x: number; y: number }>;
}

export const FingerTracingCanvas = forwardRef<FingerTracingCanvasHandle, FingerTracingCanvasProps>(
  function FingerTracingCanvas(
    {
      guideText,
      title = 'ارسم الحرف بإيدك',
      onPracticeComplete,
      completeLabel = 'تم التدريب ✓',
      height = 220,
      studioMode = false,
      strokeWidth = 12,
      onStrokeCountChange,
      onFirstInteract,
      direction = 'rtl',
      showStartDot = false,
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const isDrawingRef = useRef(false);
    const strokesRef = useRef<StrokeRecord[]>([]);
    const currentStrokeRef = useRef<StrokeRecord | null>(null);
    const strokeWidthRef = useRef(strokeWidth);
    const [hasStroke, setHasStroke] = useState(false);

    useEffect(() => {
      strokeWidthRef.current = strokeWidth;
    }, [strokeWidth]);

    const notifyStrokeCount = useCallback(
      (count: number) => {
        setHasStroke(count > 0);
        onStrokeCountChange?.(count);
      },
      [onStrokeCountChange]
    );

    const drawGuideAndStrokes = useCallback(
      (canvas: HTMLCanvasElement) => {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const width = canvas.width / dpr;
        const logicalHeight = canvas.height / dpr;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, logicalHeight);

        // Generous vertical safe padding so hamzas/tashkeel (e.g. أ) NEVER touch the top border
        const padY = Math.max(36, Math.round(logicalHeight * 0.16));
        const usableH = Math.max(80, logicalHeight - padY * 2);

        // Subtle writing baseline
        const baselineY = logicalHeight - padY - usableH * 0.14;
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(20, baselineY);
        ctx.lineTo(width - 20, baselineY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Faint guide outline for the letter or name
        const cleanGuide = (guideText || '').trim();
        if (cleanGuide) {
          const isSingleChar = cleanGuide.length <= 2;
          let fontSize = isSingleChar
            ? Math.min(width * 0.52, usableH * 0.72)
            : Math.max(34, Math.min(72, (width * 0.8) / Math.max(2.5, cleanGuide.length * 0.65)));

          ctx.font = `800 ${Math.round(fontSize)}px "Readex Pro", "Segoe UI", Tahoma, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.direction = direction;

          // Center slightly below midpoint so tall hamzas & diacritics have extra top clearance
          let centerY = logicalHeight * 0.54;
          const metrics = ctx.measureText(cleanGuide);
          if (
            typeof metrics.actualBoundingBoxAscent === 'number' &&
            typeof metrics.actualBoundingBoxDescent === 'number' &&
            metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent > 0
          ) {
            const glyphH = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
            if (glyphH > usableH) {
              fontSize = Math.max(28, fontSize * (usableH / glyphH) * 0.94);
              ctx.font = `800 ${Math.round(fontSize)}px "Readex Pro", "Segoe UI", Tahoma, sans-serif`;
            }
            const m2 = ctx.measureText(cleanGuide);
            const ascent = m2.actualBoundingBoxAscent || glyphH * 0.6;
            const descent = m2.actualBoundingBoxDescent || glyphH * 0.4;
            // Place glyph vertically centered inside [padY, logicalHeight - padY]
            centerY = padY + (usableH - (ascent + descent)) / 2 + ascent;
          }

          const isLightTheme =
            typeof document !== 'undefined' && document.documentElement.classList.contains('light');
          ctx.fillStyle = isLightTheme ? 'rgba(22, 27, 38, 0.22)' : 'rgba(248, 250, 252, 0.24)';
          ctx.fillText(cleanGuide, width / 2, centerY);

          ctx.strokeStyle = isLightTheme ? 'rgba(22, 27, 38, 0.48)' : 'rgba(248, 250, 252, 0.52)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 5]);
          ctx.strokeText(cleanGuide, width / 2, centerY);
          ctx.setLineDash([]);

          if (showStartDot) {
            const dotX = direction === 'rtl' ? width * 0.5 + Math.min(24, width * 0.07) : width * 0.5;
            const dotY = Math.max(18, centerY - usableH * 0.32);
            ctx.fillStyle = '#F59E0B';
            ctx.beginPath();
            ctx.arc(dotX, dotY, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0B1120';
            ctx.font = '900 11px "Readex Pro", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('1', dotX, dotY + 0.5);
          }
        }

        // Redraw all recorded user strokes
        const isLightForStroke =
          typeof document !== 'undefined' && document.documentElement.classList.contains('light');
        const activeStrokeColor = isLightForStroke ? '#047857' : '#34D399';
        ctx.strokeStyle = activeStrokeColor;
        ctx.fillStyle = activeStrokeColor;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (const stroke of strokesRef.current) {
          if (stroke.points.length === 0) continue;
          if (stroke.points.length === 1) {
            const p = stroke.points[0];
            ctx.beginPath();
            ctx.arc(p.x, p.y, stroke.width / 2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.lineWidth = stroke.width;
            ctx.beginPath();
            ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
            for (let i = 1; i < stroke.points.length; i += 1) {
              ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
            }
            ctx.stroke();
          }
        }

        ctx.restore();
      },
      [guideText, direction, showStartDot]
    );

    const resizeCanvas = useCallback(
      (resetStrokes: boolean) => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const rect = container.getBoundingClientRect();
        const logicalWidth = Math.max(240, Math.floor(rect.width || 300));
        const logicalHeight = studioMode
          ? Math.max(220, Math.floor(rect.height || 360))
          : height;

        canvas.width = Math.floor(logicalWidth * dpr);
        canvas.height = Math.floor(logicalHeight * dpr);
        canvas.style.width = `${logicalWidth}px`;
        canvas.style.height = `${logicalHeight}px`;

        if (resetStrokes) {
          strokesRef.current = [];
          currentStrokeRef.current = null;
          notifyStrokeCount(0);
        }
        drawGuideAndStrokes(canvas);
      },
      [drawGuideAndStrokes, height, notifyStrokeCount, studioMode]
    );

    // Reset strokes when guideText changes; await document.fonts.ready before initial draw so Arabic glyphs never render as tofu
    useEffect(() => {
      let cancelled = false;
      const drawNow = () => {
        if (!cancelled) resizeCanvas(true);
      };
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        if (document.fonts.status === 'loaded') {
          drawNow();
        } else {
          void document.fonts.ready.then(drawNow);
        }
      } else {
        drawNow();
      }
      return () => {
        cancelled = true;
      };
    }, [guideText, resizeCanvas]);

    // Redraw canvas immediately when app switches between Light and Dark Mode
    useEffect(() => {
      if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
      const observer = new MutationObserver(() => {
        const canvas = canvasRef.current;
        if (canvas) drawGuideAndStrokes(canvas);
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme'],
      });
      return () => observer.disconnect();
    }, [drawGuideAndStrokes]);

    // Responsive ResizeObserver in studioMode so canvas always fills 75-80%+ of viewport cleanly
    useEffect(() => {
      if (!studioMode) return undefined;
      const container = containerRef.current;
      if (!container || typeof ResizeObserver === 'undefined') return undefined;
      const observer = new ResizeObserver(() => {
        resizeCanvas(false);
      });
      observer.observe(container);
      return () => observer.disconnect();
    }, [resizeCanvas, studioMode]);

    const handleClear = useCallback(() => {
      strokesRef.current = [];
      currentStrokeRef.current = null;
      const canvas = canvasRef.current;
      if (canvas) drawGuideAndStrokes(canvas);
      notifyStrokeCount(0);
    }, [drawGuideAndStrokes, notifyStrokeCount]);

    const handleUndo = useCallback(() => {
      if (strokesRef.current.length === 0) return;
      strokesRef.current = strokesRef.current.slice(0, -1);
      const canvas = canvasRef.current;
      if (canvas) drawGuideAndStrokes(canvas);
      notifyStrokeCount(strokesRef.current.length);
    }, [drawGuideAndStrokes, notifyStrokeCount]);

    useImperativeHandle(
      ref,
      () => ({
        undo: handleUndo,
        clear: handleClear,
      }),
      [handleClear, handleUndo]
    );

    const getRelativePoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      e.preventDefault();
      canvas.setPointerCapture?.(e.pointerId);
      onFirstInteract?.();

      const point = getRelativePoint(e);
      const w = strokeWidthRef.current;
      const stroke: StrokeRecord = { width: w, points: [point] };
      strokesRef.current = [...strokesRef.current, stroke];
      currentStrokeRef.current = stroke;
      isDrawingRef.current = true;

      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const isLight = typeof document !== 'undefined' && document.documentElement.classList.contains('light');
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = isLight ? '#047857' : '#34D399';
        ctx.beginPath();
        ctx.arc(point.x, point.y, w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      notifyStrokeCount(strokesRef.current.length);
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDrawingRef.current) return;
      const canvas = canvasRef.current;
      const stroke = currentStrokeRef.current;
      if (!canvas || !stroke || stroke.points.length === 0) return;
      e.preventDefault();

      const last = stroke.points[stroke.points.length - 1];
      const next = getRelativePoint(e);
      stroke.points.push(next);

      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const isLight = typeof document !== 'undefined' && document.documentElement.classList.contains('light');
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.strokeStyle = isLight ? '#047857' : '#34D399';
        ctx.lineWidth = stroke.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();
        ctx.restore();
      }
    };

    const stopDrawing = () => {
      isDrawingRef.current = false;
      currentStrokeRef.current = null;
    };

    if (studioMode) {
      return (
        <div
          ref={containerRef}
          className="flex-1 min-h-0 w-full rounded-2xl border-2 border-dashed overflow-hidden flex items-center justify-center select-none"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--accent)',
            overscrollBehavior: 'none',
            touchAction: 'none',
            WebkitUserSelect: 'none',
          }}
        >
          <canvas
            ref={canvasRef}
            data-testid="literacy-tracing-canvas"
            aria-label={`لوحة رسم ${guideText}`}
            className="block touch-none select-none cursor-crosshair w-full h-full"
            style={{ touchAction: 'none' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            onPointerLeave={stopDrawing}
          />
        </div>
      );
    }

    return (
      <div
        className="w-full rounded-3xl border p-3.5 sm:p-4 flex flex-col gap-3"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 font-bold text-base" style={{ color: 'var(--gold)' }}>
            <PenTool size={20} className="shrink-0" />
            <span>{title}</span>
          </div>
          <span className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
            امشي بصابعك فوق الخط الخفيف
          </span>
        </div>

        <div
          ref={containerRef}
          className="w-full rounded-2xl border-2 border-dashed overflow-hidden flex items-center justify-center select-none"
          style={{
            backgroundColor: 'var(--bg)',
            borderColor: 'var(--accent)',
            overscrollBehavior: 'none',
            touchAction: 'none',
            WebkitUserSelect: 'none',
          }}
        >
          <canvas
            ref={canvasRef}
            data-testid="literacy-tracing-canvas"
            aria-label={`لوحة رسم ${guideText}`}
            className="block touch-none select-none cursor-crosshair max-w-full"
            style={{ touchAction: 'none' }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
            onPointerLeave={stopDrawing}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="literacy-tracing-clear"
            onClick={handleClear}
            className="w-full min-h-[56px] px-4 rounded-2xl border font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
            style={{
              backgroundColor: 'var(--gold-soft)',
              borderColor: 'var(--gold)',
              color: 'var(--ink)',
            }}
          >
            <Eraser size={20} className="shrink-0" style={{ color: 'var(--gold)' }} />
            <span>امسح وجرّب تاني</span>
          </button>

          {onPracticeComplete && (
            <button
              type="button"
              data-testid="literacy-tracing-done"
              disabled={!hasStroke}
              aria-disabled={!hasStroke}
              onClick={() => {
                if (!hasStroke) return;
                onPracticeComplete();
              }}
              className="w-full min-h-[56px] px-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap transition cursor-pointer active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              style={
                hasStroke
                  ? { backgroundColor: '#047857', color: '#FFFFFF' }
                  : {
                      backgroundColor: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      color: 'var(--ink-muted)',
                    }
              }
            >
              <CheckCircle2 size={20} className="shrink-0" />
              <span className="whitespace-nowrap">{completeLabel}</span>
            </button>
          )}
        </div>
      </div>
    );
  }
);
