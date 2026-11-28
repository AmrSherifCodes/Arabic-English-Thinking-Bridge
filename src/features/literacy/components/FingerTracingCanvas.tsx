// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, CheckCircle2 } from 'lucide-react';

export interface FingerTracingCanvasProps {
  guideText: string;
  title?: string;
  onPracticeComplete?: () => void;
  completeLabel?: string;
  height?: number;
}

export const FingerTracingCanvas: React.FC<FingerTracingCanvasProps> = ({
  guideText,
  title = 'ارسم الحرف بإيدك',
  onPracticeComplete,
  completeLabel = 'تم التدريب ✓',
  height = 220,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [hasStroke, setHasStroke] = useState(false);

  const drawGuide = useCallback(
    (canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
      const width = canvas.width / dpr;
      const logicalHeight = canvas.height / dpr;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, logicalHeight);

      // Subtle writing baseline
      const baselineY = logicalHeight * 0.68;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(16, baselineY);
      ctx.lineTo(width - 16, baselineY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Faint guide outline for the letter or name
      const cleanGuide = (guideText || '').trim();
      if (cleanGuide) {
        const isSingleChar = cleanGuide.length <= 2;
        const baseFontSize = isSingleChar
          ? Math.min(width * 0.48, logicalHeight * 0.68)
          : Math.max(36, Math.min(72, (width * 0.8) / Math.max(2.5, cleanGuide.length * 0.65)));

        ctx.font = `800 ${Math.round(baseFontSize)}px "Readex Pro", "Segoe UI", Tahoma, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';

        ctx.fillStyle = 'rgba(248, 250, 252, 0.14)';
        ctx.fillText(cleanGuide, width / 2, logicalHeight * 0.52);

        ctx.strokeStyle = 'rgba(248, 250, 252, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 5]);
        ctx.strokeText(cleanGuide, width / 2, logicalHeight * 0.52);
        ctx.setLineDash([]);
      }

      ctx.restore();
    },
    [guideText]
  );

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const rect = container.getBoundingClientRect();
    const logicalWidth = Math.max(260, Math.floor(rect.width || 300));

    canvas.width = Math.floor(logicalWidth * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${logicalWidth}px`;
    canvas.style.height = `${height}px`;

    drawGuide(canvas);
    setHasStroke(false);
  }, [drawGuide, height]);

  useEffect(() => {
    initCanvas();
  }, [initCanvas, guideText]);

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
    canvas.setPointerCapture?.(e.pointerId);
    const point = getRelativePoint(e);
    isDrawingRef.current = true;
    lastPointRef.current = point;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    setHasStroke(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const last = lastPointRef.current;
    if (!canvas || !last) return;

    const next = getRelativePoint(e);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = next;
    if (!hasStroke) setHasStroke(true);
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawGuide(canvas);
    setHasStroke(false);
  };

  return (
    <div className="w-full rounded-3xl border border-slate-400/20 bg-[#0F172A] p-3.5 sm:p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-300 font-bold text-base">
          <PenTool size={20} className="shrink-0" />
          <span>{title}</span>
        </div>
        <span className="text-xs font-semibold text-[#94A3B8]">
          امشي بصابعك فوق الخط الخفيف
        </span>
      </div>

      <div
        ref={containerRef}
        className="w-full rounded-2xl border-2 border-dashed border-emerald-400/30 bg-[#0B1120] overflow-hidden flex items-center justify-center"
      >
        <canvas
          ref={canvasRef}
          data-testid="literacy-tracing-canvas"
          aria-label={`لوحة رسم ${guideText}`}
          className="block touch-none cursor-crosshair max-w-full"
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
          className="w-full min-h-[56px] px-4 rounded-2xl border border-amber-400/35 bg-amber-500/15 hover:bg-amber-500/25 text-[#FEF3C7] font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition"
        >
          <Eraser size={20} className="shrink-0" />
          <span>امسح وجرّب تاني</span>
        </button>

        {onPracticeComplete && (
          <button
            type="button"
            data-testid="literacy-tracing-done"
            onClick={() => {
              onPracticeComplete();
            }}
            className={`w-full min-h-[56px] px-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition ${
              hasStroke
                ? 'bg-[#10B981] hover:bg-[#0ea572] text-[#071318]'
                : 'bg-[#1B2742] hover:bg-[#233254] border border-emerald-400/30 text-emerald-200'
            }`}
          >
            <CheckCircle2 size={20} className="shrink-0" />
            <span>{completeLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
