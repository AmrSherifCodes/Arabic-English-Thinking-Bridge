// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import React, { useEffect, useRef, useState } from 'react';
import { ELEMENTS, type Atom3D, type Bond3D } from './molecules3D';

export type RenderMode3D = 'ball-stick' | 'space-filling' | 'wireframe';

export interface Molecule3DCanvasProps {
  atoms: Atom3D[];
  bonds: Bond3D[];
  renderMode: RenderMode3D;
  showLabels: boolean;
  autoSpin: boolean;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  selectedAtomIndex: number | null;
  onSelectAtom: (index: number | null) => void;
  onUserInteract?: () => void;
  defaultRotation?: { rx: number; ry: number };
  resetSignal: number;
  isDark: boolean;
  ariaLabel: string;
  className?: string;
}

interface ProjectedAtom {
  index: number;
  atom: Atom3D;
  sx: number;
  sy: number;
  zRot: number;
  radiusPx: number;
  depthScale: number;
}

type DrawItem =
  | { kind: 'atom'; z: number; pa: ProjectedAtom }
  | { kind: 'bond'; z: number; bond: Bond3D; a: ProjectedAtom; b: ProjectedAtom };

const MIN_ZOOM = 0.55;
const MAX_ZOOM = 2.4;

function clampZoom(z: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
}

function getAtomWorldRadius(atom: Atom3D, mode: RenderMode3D): number {
  const meta = ELEMENTS[atom.element];
  if (mode === 'space-filling') return meta.vdwRadius * 0.86;
  if (mode === 'wireframe') return 0.14;
  return meta.ballRadius;
}

function computeMoleculeMetrics(atoms: Atom3D[], mode: RenderMode3D) {
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (let i = 0; i < atoms.length; i++) {
    cx += atoms[i].x;
    cy += atoms[i].y;
    cz += atoms[i].z;
  }
  const n = Math.max(1, atoms.length);
  cx /= n;
  cy /= n;
  cz /= n;

  let maxR = 0.85;
  for (let i = 0; i < atoms.length; i++) {
    const dx = atoms[i].x - cx;
    const dy = atoms[i].y - cy;
    const dz = atoms[i].z - cz;
    const atomR = getAtomWorldRadius(atoms[i], mode);
    const dist = Math.hypot(dx, dy, dz) + atomR;
    if (dist > maxR) maxR = dist;
  }

  return { cx, cy, cz, maxR };
}

function drawCylinderHalf(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  nx: number,
  ny: number,
  baseColor: string,
  rimColor: string,
  highlightColor: string,
  dashed: boolean
) {
  const halfW = width * 0.5;
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;

  // Transverse gradient perpendicular to bond axis creates true 3D cylindrical shading
  const cylGrad = ctx.createLinearGradient(
    mx - nx * halfW,
    my - ny * halfW,
    mx + nx * halfW,
    my + ny * halfW
  );
  cylGrad.addColorStop(0, rimColor);
  cylGrad.addColorStop(0.28, baseColor);
  cylGrad.addColorStop(0.46, highlightColor);
  cylGrad.addColorStop(0.72, baseColor);
  cylGrad.addColorStop(1, rimColor);

  ctx.strokeStyle = cylGrad;
  ctx.lineWidth = width;
  if (dashed) {
    ctx.setLineDash([Math.max(4, width * 1.45), Math.max(4, width * 1.25)]);
  } else {
    ctx.setLineDash([]);
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawShadedBondSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  metaA: (typeof ELEMENTS)[keyof typeof ELEMENTS],
  metaB: (typeof ELEMENTS)[keyof typeof ELEMENTS],
  depthAlpha: number,
  dashed = false,
  opacity = 1
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;

  // Normal pointing toward upper-left key light for consistent specular ridge
  let nx = -dy / len;
  let ny = dx / len;
  if (nx * -0.7 + ny * -0.7 < 0) {
    nx = -nx;
    ny = -ny;
  }

  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;

  ctx.save();
  ctx.globalAlpha = opacity * depthAlpha;
  ctx.lineCap = 'round';

  // Draw two shaded halves so each atom's CPK color meets cleanly at the midpoint
  drawCylinderHalf(
    ctx,
    x1,
    y1,
    mx,
    my,
    width,
    nx,
    ny,
    metaA.cpkColor,
    metaA.cpkRim,
    metaA.cpkHighlight,
    dashed
  );
  drawCylinderHalf(
    ctx,
    mx,
    my,
    x2,
    y2,
    width,
    nx,
    ny,
    metaB.cpkColor,
    metaB.cpkRim,
    metaB.cpkHighlight,
    dashed
  );

  // Subtle crisp highlight line along the upper cylindrical ridge
  if (!dashed && width >= 3.2) {
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = Math.max(0.9, width * 0.18);
    ctx.beginPath();
    ctx.moveTo(x1 + nx * width * 0.16, y1 + ny * width * 0.16);
    ctx.lineTo(x2 + nx * width * 0.16, y2 + ny * width * 0.16);
    ctx.stroke();
  }
  ctx.restore();
}

export const Molecule3DCanvas: React.FC<Molecule3DCanvasProps> = ({
  atoms,
  bonds,
  renderMode,
  showLabels,
  autoSpin,
  zoom,
  onZoomChange,
  selectedAtomIndex,
  onSelectAtom,
  onUserInteract,
  defaultRotation,
  resetSignal,
  isDark,
  ariaLabel,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canvasUnavailable, setCanvasUnavailable] = useState(false);

  // Camera & interaction refs (zero React re-renders at 60fps)
  const rotRef = useRef({ rx: defaultRotation?.rx ?? 0.35, ry: defaultRotation?.ry ?? 0.45 });
  const velRef = useRef({ vx: 0, vy: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, time: 0, moved: 0 });
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(zoom);
  const projectedRef = useRef<ProjectedAtom[]>([]);
  const sizeRef = useRef({ w: 360, h: 420, dpr: 1 });
  const isAmoledRef = useRef(false);

  // Latest props ref for rAF loop
  const propsRef = useRef({
    atoms,
    bonds,
    renderMode,
    showLabels,
    autoSpin,
    zoom,
    selectedAtomIndex,
    isDark,
  });
  propsRef.current = {
    atoms,
    bonds,
    renderMode,
    showLabels,
    autoSpin,
    zoom,
    selectedAtomIndex,
    isDark,
  };

  const onZoomChangeRef = useRef(onZoomChange);
  onZoomChangeRef.current = onZoomChange;
  const onSelectAtomRef = useRef(onSelectAtom);
  onSelectAtomRef.current = onSelectAtom;
  const onUserInteractRef = useRef(onUserInteract);
  onUserInteractRef.current = onUserInteract;

  // Detect AMOLED vs Dark vs Light theme cleanly
  useEffect(() => {
    const themeAttr = document.documentElement.getAttribute('data-theme') || '';
    isAmoledRef.current = isDark && themeAttr.toLowerCase().includes('amoled');
  }, [isDark]);

  // Reset orientation when molecule changes or Reset button is pressed
  useEffect(() => {
    rotRef.current = {
      rx: defaultRotation?.rx ?? 0.35,
      ry: defaultRotation?.ry ?? 0.45,
    };
    velRef.current = { vx: 0, vy: 0 };
  }, [resetSignal, defaultRotation?.rx, defaultRotation?.ry]);

  // ResizeObserver for crisp devicePixelRatio scaling
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(220, Math.floor(rect.width));
      const h = Math.max(280, Math.floor(rect.height));
      const deviceMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      const maxDpr = typeof deviceMem === 'number' && deviceMem <= 2 ? 1.5 : 2.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Non-passive wheel listener for smooth zoom without scrolling the page
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      onUserInteractRef.current?.();
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      onZoomChangeRef.current(clampZoom(propsRef.current.zoom * factor));
    };
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', handleWheel);
  }, []);

  // Main 60fps 3D rendering loop
  useEffect(() => {
    let rafId = 0;

    const renderFrame = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        let ctx: CanvasRenderingContext2D | null = null;
        try {
          ctx = canvas.getContext('2d');
        } catch {
          ctx = null;
        }
        if (!ctx) {
          setCanvasUnavailable(true);
          return;
        }
        if (ctx) {
          const { w, h, dpr } = sizeRef.current;
          const {
            atoms: curAtoms,
            bonds: curBonds,
            renderMode: mode,
            showLabels: labels,
            autoSpin: spin,
            zoom: curZoom,
            selectedAtomIndex: selIdx,
            isDark: dark,
          } = propsRef.current;
          const amoled = isAmoledRef.current;
          const pulse = 0.5 + 0.5 * Math.sin(now * 0.0042);

          // Update rotation with inertia or gentle auto-spin
          if (!isDraggingRef.current) {
            if (Math.abs(velRef.current.vx) > 0.0002 || Math.abs(velRef.current.vy) > 0.0002) {
              rotRef.current.ry += velRef.current.vx;
              rotRef.current.rx += velRef.current.vy;
              velRef.current.vx *= 0.92;
              velRef.current.vy *= 0.92;
            } else if (spin) {
              rotRef.current.ry += 0.0058;
            }
          }

          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, w, h);

          // Visual center slightly above geometric center to leave breathing room for floating bottom dock
          const centerX = w * 0.5;
          const centerY = w < 440 ? h * 0.44 : h * 0.47;

          // 1. Studio radial spotlight backdrop (Light / Dark / AMOLED aware)
          const spotRadius = Math.max(w, h) * 0.68;
          const bgGrad = ctx.createRadialGradient(
            centerX,
            centerY - h * 0.04,
            12,
            centerX,
            centerY,
            spotRadius
          );
          if (amoled) {
            bgGrad.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
            bgGrad.addColorStop(0.45, 'rgba(15, 23, 42, 0.22)');
            bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          } else if (dark) {
            bgGrad.addColorStop(0, 'rgba(16, 185, 129, 0.15)');
            bgGrad.addColorStop(0.42, 'rgba(30, 41, 59, 0.28)');
            bgGrad.addColorStop(1, 'rgba(2, 6, 23, 0.18)');
          } else {
            bgGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            bgGrad.addColorStop(0.55, 'rgba(16, 185, 129, 0.05)');
            bgGrad.addColorStop(1, 'rgba(15, 23, 42, 0.055)');
          }
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          // Secondary subtle cool key-light bloom from top-left
          const keyGrad = ctx.createRadialGradient(w * 0.22, h * 0.16, 8, w * 0.22, h * 0.16, Math.max(w, h) * 0.52);
          keyGrad.addColorStop(0, dark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(16, 185, 129, 0.06)');
          keyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = keyGrad;
          ctx.fillRect(0, 0, w, h);

          if (curAtoms.length > 0) {
            const { cx, cy, cz, maxR } = computeMoleculeMetrics(curAtoms, mode);

            const cosY = Math.cos(rotRef.current.ry);
            const sinY = Math.sin(rotRef.current.ry);
            const cosX = Math.cos(rotRef.current.rx);
            const sinX = Math.sin(rotRef.current.rx);

            // Auto-fit camera scale: fills ~65–72% of canvas height while never clipping width on 360px mobile
            const targetDiameterPx = Math.min(h * 0.68, w * 0.86);
            const baseScale = (targetDiameterPx / (2 * maxR)) * curZoom;
            const cameraDist = maxR * 3.9 + 4.2;

            let minX = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;

            const projected: ProjectedAtom[] = curAtoms.map((atom, index) => {
              const x0 = atom.x - cx;
              const y0 = atom.y - cy;
              const z0 = atom.z - cz;

              // Rotate around Y then X
              const x1 = x0 * cosY + z0 * sinY;
              const z1 = -x0 * sinY + z0 * cosY;
              const y2 = y0 * cosX - z1 * sinX;
              const z2 = y0 * sinX + z1 * cosX;

              const depthScale = cameraDist / Math.max(1.2, cameraDist - z2);
              const sx = centerX + x1 * baseScale * depthScale;
              const sy = centerY - y2 * baseScale * depthScale;

              const worldRadius = getAtomWorldRadius(atom, mode);
              const rawRadius = worldRadius * baseScale * depthScale;
              // Keep very small molecules (like H2O) crisp and proportional without oversized spheres
              const maxBallCap = mode === 'space-filling' ? h * 0.24 : h * 0.135;
              const radiusPx = Math.max(mode === 'wireframe' ? 4 : 7, Math.min(maxBallCap, rawRadius));

              if (sx - radiusPx < minX) minX = sx - radiusPx;
              if (sx + radiusPx > maxX) maxX = sx + radiusPx;
              if (sy + radiusPx > maxY) maxY = sy + radiusPx;

              return { index, atom, sx, sy, zRot: z2, radiusPx, depthScale };
            });

            projectedRef.current = projected;

            // 2. Soft studio ground reflection / contact glow under the molecule
            const groundY = Math.min(h * 0.82, Math.max(centerY + h * 0.22, maxY + 18));
            const spreadW = Math.max(96, Math.min(w * 0.72, (maxX - minX) * 0.85));
            const spreadH = Math.max(18, spreadW * 0.16);

            ctx.save();
            ctx.translate(centerX, groundY);
            ctx.scale(1, spreadH / spreadW);
            const floorGrad = ctx.createRadialGradient(0, 0, spreadW * 0.06, 0, 0, spreadW * 0.55);
            if (dark) {
              floorGrad.addColorStop(0, amoled ? 'rgba(16, 185, 129, 0.22)' : 'rgba(16, 185, 129, 0.18)');
              floorGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.28)');
              floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            } else {
              floorGrad.addColorStop(0, 'rgba(15, 23, 42, 0.14)');
              floorGrad.addColorStop(0.45, 'rgba(4, 120, 87, 0.07)');
              floorGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
            }
            ctx.fillStyle = floorGrad;
            ctx.beginPath();
            ctx.arc(0, 0, spreadW * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Build depth-sorted draw queue (painter's algorithm)
            const queue: DrawItem[] = [];
            for (let i = 0; i < projected.length; i++) {
              queue.push({ kind: 'atom', z: projected[i].zRot, pa: projected[i] });
            }

            for (let i = 0; i < curBonds.length; i++) {
              const bond = curBonds[i];
              const a = projected[bond.from];
              const b = projected[bond.to];
              if (!a || !b) continue;
              // In space-filling mode, only draw dashed H-bonds so ion-pair bridge stays legible
              if (mode === 'space-filling' && bond.order !== 'hbond') continue;
              const midZ = (a.zRot + b.zRot) * 0.5 - 0.05;
              queue.push({ kind: 'bond', z: midZ, bond, a, b });
            }

            queue.sort((u, v) => u.z - v.z);

            // Render back-to-front
            for (let i = 0; i < queue.length; i++) {
              const item = queue[i];
              if (item.kind === 'bond') {
                const { bond, a, b } = item;
                const dx = b.sx - a.sx;
                const dy = b.sy - a.sy;
                const len = Math.hypot(dx, dy);
                if (len < 1) continue;
                const nx = -dy / len;
                const ny = dx / len;

                const metaA = ELEMENTS[a.atom.element];
                const metaB = ELEMENTS[b.atom.element];
                const avgScale = (a.depthScale + b.depthScale) * 0.5;
                const depthAlpha = Math.max(0.76, Math.min(1, 0.86 + ((a.zRot + b.zRot) * 0.5) / (maxR * 4)));
                const baseWidth =
                  mode === 'wireframe'
                    ? Math.max(1.8, 2.5 * avgScale)
                    : Math.max(3.2, Math.min(11.5, baseScale * 0.145 * avgScale));
                const bondOpacity = bond.opacity ?? 1;

                if (bond.order === 'hbond') {
                  // Animated pulsing glow + gently marching dashes for H-bond / ionic bridge
                  ctx.save();
                  ctx.lineCap = 'round';
                  const dashLen = Math.max(6, baseWidth * 1.4);
                  const gapLen = Math.max(5, baseWidth * 1.15);
                  const dashOffset = -(now * 0.018) % (dashLen + gapLen);

                  // Soft outer pulsing glow
                  ctx.globalAlpha = bondOpacity * (0.28 + pulse * 0.28);
                  ctx.strokeStyle = dark ? '#FCD34D' : '#F59E0B';
                  ctx.lineWidth = Math.max(6.5, baseWidth * 1.55);
                  ctx.setLineDash([dashLen, gapLen]);
                  ctx.lineDashOffset = dashOffset;
                  ctx.beginPath();
                  ctx.moveTo(a.sx, a.sy);
                  ctx.lineTo(b.sx, b.sy);
                  ctx.stroke();

                  // Crisp inner glowing dash core
                  ctx.globalAlpha = bondOpacity * (0.85 + pulse * 0.15);
                  ctx.strokeStyle = dark ? '#FEF08A' : '#D97706';
                  ctx.lineWidth = Math.max(2.8, baseWidth * 0.68);
                  ctx.beginPath();
                  ctx.moveTo(a.sx, a.sy);
                  ctx.lineTo(b.sx, b.sy);
                  ctx.stroke();
                  ctx.restore();
                } else if (bond.order === 1) {
                  drawShadedBondSegment(ctx, a.sx, a.sy, b.sx, b.sy, baseWidth, metaA, metaB, depthAlpha, false, bondOpacity);
                } else if (bond.order === 2) {
                  const off = Math.max(3.2, baseWidth * 0.68);
                  const w2 = Math.max(2.2, baseWidth * 0.72);
                  drawShadedBondSegment(ctx, a.sx + nx * off, a.sy + ny * off, b.sx + nx * off, b.sy + ny * off, w2, metaA, metaB, depthAlpha, false, bondOpacity);
                  drawShadedBondSegment(ctx, a.sx - nx * off, a.sy - ny * off, b.sx - nx * off, b.sy - ny * off, w2, metaA, metaB, depthAlpha, false, bondOpacity);
                } else if (bond.order === 3) {
                  const off = Math.max(3.8, baseWidth * 0.86);
                  const w3 = Math.max(2, baseWidth * 0.58);
                  drawShadedBondSegment(ctx, a.sx, a.sy, b.sx, b.sy, w3, metaA, metaB, depthAlpha, false, bondOpacity);
                  drawShadedBondSegment(ctx, a.sx + nx * off, a.sy + ny * off, b.sx + nx * off, b.sy + ny * off, w3, metaA, metaB, depthAlpha, false, bondOpacity);
                  drawShadedBondSegment(ctx, a.sx - nx * off, a.sy - ny * off, b.sx - nx * off, b.sy - ny * off, w3, metaA, metaB, depthAlpha, false, bondOpacity);
                } else if (bond.order === 'aromatic') {
                  const off = Math.max(3.2, baseWidth * 0.64);
                  const wA = Math.max(2.2, baseWidth * 0.72);
                  drawShadedBondSegment(ctx, a.sx + nx * off * 0.55, a.sy + ny * off * 0.55, b.sx + nx * off * 0.55, b.sy + ny * off * 0.55, wA, metaA, metaB, depthAlpha, false, bondOpacity);
                  drawShadedBondSegment(ctx, a.sx - nx * off * 0.85, a.sy - ny * off * 0.85, b.sx - nx * off * 0.85, b.sy - ny * off * 0.85, Math.max(1.8, wA * 0.68), metaA, metaB, depthAlpha, true, bondOpacity * 0.88);
                }
              } else {
                const { pa } = item;
                const meta = ELEMENTS[pa.atom.element];
                const isSelected = selIdx === pa.index;

                // 3. Crisp animated glowing halo around tapped/selected atom
                if (isSelected) {
                  ctx.save();
                  const haloR = pa.radiusPx + 6 + pulse * 3;
                  const haloGrad = ctx.createRadialGradient(
                    pa.sx,
                    pa.sy,
                    pa.radiusPx * 0.85,
                    pa.sx,
                    pa.sy,
                    haloR + 6
                  );
                  haloGrad.addColorStop(0, dark ? 'rgba(52, 211, 153, 0.45)' : 'rgba(5, 150, 105, 0.34)');
                  haloGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
                  ctx.fillStyle = haloGrad;
                  ctx.beginPath();
                  ctx.arc(pa.sx, pa.sy, haloR + 6, 0, Math.PI * 2);
                  ctx.fill();

                  ctx.beginPath();
                  ctx.arc(pa.sx, pa.sy, pa.radiusPx + 4.5, 0, Math.PI * 2);
                  ctx.strokeStyle = dark ? '#34D399' : '#059669';
                  ctx.lineWidth = 2.6;
                  ctx.stroke();
                  ctx.restore();
                }

                // Subtle ambient depth shadow behind sphere
                ctx.save();
                ctx.beginPath();
                ctx.arc(pa.sx + pa.radiusPx * 0.1, pa.sy + pa.radiusPx * 0.14, pa.radiusPx * 1.02, 0, Math.PI * 2);
                ctx.fillStyle = dark ? 'rgba(0, 0, 0, 0.28)' : 'rgba(15, 23, 42, 0.12)';
                ctx.fill();
                ctx.restore();

                // 4. Rich 3D Phong CPK sphere shading
                const hiX = pa.sx - pa.radiusPx * 0.34;
                const hiY = pa.sy - pa.radiusPx * 0.34;
                const sphereGrad = ctx.createRadialGradient(
                  hiX,
                  hiY,
                  pa.radiusPx * 0.05,
                  pa.sx,
                  pa.sy,
                  pa.radiusPx
                );
                sphereGrad.addColorStop(0, '#FFFFFF');
                sphereGrad.addColorStop(0.18, meta.cpkHighlight);
                sphereGrad.addColorStop(0.46, meta.cpkColor);
                sphereGrad.addColorStop(0.88, meta.cpkRim);
                sphereGrad.addColorStop(1, meta.cpkRim);

                ctx.beginPath();
                ctx.arc(pa.sx, pa.sy, pa.radiusPx, 0, Math.PI * 2);
                ctx.fillStyle = sphereGrad;
                ctx.fill();

                // Secondary crisp specular glint dot (upper-left studio key light)
                if (pa.radiusPx >= 9) {
                  ctx.save();
                  ctx.beginPath();
                  ctx.ellipse(
                    pa.sx - pa.radiusPx * 0.33,
                    pa.sy - pa.radiusPx * 0.35,
                    pa.radiusPx * 0.2,
                    pa.radiusPx * 0.12,
                    -Math.PI / 4,
                    0,
                    Math.PI * 2
                  );
                  ctx.fillStyle = pa.atom.element === 'H' ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.48)';
                  ctx.fill();
                  ctx.restore();
                }

                // Subtle cool studio rim light along bottom-right edge (makes dark C atoms pop on AMOLED)
                if (pa.radiusPx >= 8) {
                  ctx.save();
                  ctx.beginPath();
                  ctx.arc(pa.sx, pa.sy, pa.radiusPx - 0.8, Math.PI * 0.12, Math.PI * 0.56);
                  ctx.strokeStyle =
                    pa.atom.element === 'C'
                      ? dark
                        ? 'rgba(148, 163, 184, 0.52)'
                        : 'rgba(226, 232, 240, 0.45)'
                      : dark
                        ? 'rgba(255, 255, 255, 0.28)'
                        : 'rgba(255, 255, 255, 0.35)';
                  ctx.lineWidth = Math.max(1.1, pa.radiusPx * 0.09);
                  ctx.lineCap = 'round';
                  ctx.stroke();
                  ctx.restore();
                }

                // Outer edge definition (ensures white Hydrogen stays crisp on Light themes)
                ctx.strokeStyle =
                  pa.atom.element === 'H'
                    ? dark
                      ? 'rgba(148,163,184,0.5)'
                      : 'rgba(100,116,139,0.55)'
                    : dark
                      ? 'rgba(255,255,255,0.12)'
                      : 'rgba(15,23,42,0.22)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(pa.sx, pa.sy, pa.radiusPx, 0, Math.PI * 2);
                ctx.stroke();

                // Element label or formal charge badge
                if (labels || pa.atom.formalCharge) {
                  const chargeText =
                    pa.atom.formalCharge === '+1'
                      ? '⁺'
                      : pa.atom.formalCharge === '-1'
                        ? '⁻'
                        : '';
                  const labelText = labels ? `${meta.symbol}${chargeText}` : chargeText;
                  if (labelText) {
                    const fontSize = Math.max(10, Math.min(16, Math.round(pa.radiusPx * 0.72)));
                    ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle =
                      mode === 'wireframe'
                        ? dark
                          ? '#F8FAFC'
                          : '#0F172A'
                        : pa.atom.element === 'H'
                          ? '#0F172A'
                          : '#FFFFFF';
                    const yOffset = mode === 'wireframe' ? -pa.radiusPx - 8 : 0.5;
                    ctx.fillText(labelText, pa.sx, pa.sy + yOffset);
                  }
                }
              }
            }
          }

          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Pointer handlers (mouse + 1-finger orbit + 2-finger pinch-to-zoom + tap-to-inspect)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      isDraggingRef.current = true;
      velRef.current = { vx: 0, vy: 0 };
      dragStartRef.current = { x: e.clientX, y: e.clientY, time: performance.now(), moved: 0 };
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      pinchStartDistRef.current = null;
    } else if (activePointersRef.current.size === 2) {
      isDraggingRef.current = false;
      onUserInteractRef.current?.();
      const pts = Array.from(activePointersRef.current.values());
      pinchStartDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartZoomRef.current = propsRef.current.zoom;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const curDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (curDist > 10 && pinchStartDistRef.current > 10) {
        const ratio = curDist / pinchStartDistRef.current;
        onZoomChangeRef.current(clampZoom(pinchStartZoomRef.current * ratio));
      }
      return;
    }

    if (isDraggingRef.current && activePointersRef.current.size === 1) {
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      dragStartRef.current.moved += Math.hypot(dx, dy);

      if (dragStartRef.current.moved > 4) {
        onUserInteractRef.current?.();
      }

      const sensitivity = 0.0085;
      rotRef.current.ry += dx * sensitivity;
      rotRef.current.rx += dy * sensitivity;
      velRef.current = { vx: dx * sensitivity * 0.75, vy: dy * sensitivity * 0.75 };
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasSingle = activePointersRef.current.size === 1;
    activePointersRef.current.delete(e.pointerId);

    if (activePointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }

    if (wasSingle && isDraggingRef.current) {
      isDraggingRef.current = false;
      const elapsed = performance.now() - dragStartRef.current.time;
      // Tap-to-inspect hit-test (front-to-back)
      if (dragStartRef.current.moved < 8 && elapsed < 350) {
        const canvas = canvasRef.current;
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          const tapX = e.clientX - rect.left;
          const tapY = e.clientY - rect.top;
          const sortedFrontFirst = [...projectedRef.current].sort((a, b) => b.zRot - a.zRot);
          let hitIndex: number | null = null;
          for (const pa of sortedFrontFirst) {
            const hitRadius = Math.max(20, pa.radiusPx + 7);
            if (Math.hypot(tapX - pa.sx, tapY - pa.sy) <= hitRadius) {
              hitIndex = pa.index;
              break;
            }
          }
          if (hitIndex !== null) {
            onUserInteractRef.current?.();
          }
          onSelectAtomRef.current(hitIndex);
        }
      }
    }
  };

  if (canvasUnavailable) {
    return (
      <div
        ref={containerRef}
        className={className ?? 'relative w-full h-full min-h-[380px] sm:min-h-[460px] select-none flex flex-col items-center justify-center p-6 text-center'}
        role="img"
        aria-label={ariaLabel}
      >
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-xs mb-3">
          {atoms.slice(0, 18).map((atom, idx) => (
            <span
              key={`${atom.element}-${idx}`}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-xs font-black text-white shadow-sm border border-white/20"
              style={{ backgroundColor: ELEMENTS[atom.element]?.cpkColor || '#10B981' }}
            >
              {atom.element}
            </span>
          ))}
        </div>
        <p className="text-xs font-bold opacity-75">
          {ariaLabel} · {atoms.length} atoms · {bonds.length} bonds
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={className ?? 'relative w-full h-full min-h-[380px] sm:min-h-[460px] select-none'}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        className="block w-full h-full cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
      />
    </div>
  );
};
