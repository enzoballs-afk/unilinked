import React, { useEffect, useRef, useState } from 'react';
import { Nfc, RotateCcw, RotateCw } from 'lucide-react';
import { SAMPLE_PROFILE } from '../../data/tapfolioData';
import { BrandLogo } from './BrandLogo';

interface InteractiveNfcCardProps {
  onCardFlip?: (showingBack: boolean) => void;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Frame-rate independent exponential smoothing factor
const expLerp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

// Initial poised 3/4 studio resting pose
const STUDIO_REST_X = 7;
const STUDIO_REST_Y = -32;
const STUDIO_REST_Z = -7;

// Card physical thickness: 4.4px (slim CR80 PVC/metal proportion)
const HALF_DEPTH = 2.2;
// 18 tightly-spaced rounded slices (~0.23px apart) for seamless curved edges
const EDGE_SLICE_Z = [
  -2.0, -1.76, -1.52, -1.28, -1.04, -0.8, -0.56, -0.32, -0.1,
  0.1, 0.32, 0.56, 0.8, 1.04, 1.28, 1.52, 1.76, 2.0,
];

export const InteractiveNfcCard: React.FC<InteractiveNfcCardProps> = ({
  onCardFlip,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const glareFrontRef = useRef<HTMLDivElement | null>(null);
  const glareBackRef = useRef<HTMLDivElement | null>(null);
  const rightEdgeRef = useRef<HTMLDivElement | null>(null);
  const leftEdgeRef = useRef<HTMLDivElement | null>(null);
  const topEdgeRef = useRef<HTMLDivElement | null>(null);
  const bottomEdgeRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [showingBack, setShowingBack] = useState(false);
  const [isCustomAngle, setIsCustomAngle] = useState(false);

  const stateRef = useRef({
    currentX: STUDIO_REST_X,
    currentY: STUDIO_REST_Y,
    currentZ: STUDIO_REST_Z,
    targetX: STUDIO_REST_X,
    targetY: STUDIO_REST_Y,
    targetZ: STUDIO_REST_Z,
    velX: 0,
    velY: 0,
    smoothInputVelX: 0,
    smoothInputVelY: 0,
    lastMoveTime: 0,
    idleWeight: 1,
    dragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    dragDistance: 0,
    reducedMotion: false,
    lastReportedBack: false,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    stateRef.current.reducedMotion = mediaQuery.matches;

    const handleMotionChange = (event: MediaQueryListEvent) => {
      stateRef.current.reducedMotion = event.matches;
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    let frameId = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    const animate = (now: number) => {
      const s = stateRef.current;
      // Clamp dt to avoid jumps when switching browser tabs
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      const elapsed = (now - startTime) / 1000;

      // Decay stored pointer velocity if user paused before releasing
      if (s.dragging && now - s.lastMoveTime > 45) {
        const holdDecay = Math.exp(-16 * dt);
        s.smoothInputVelX *= holdDecay;
        s.smoothInputVelY *= holdDecay;
      }

      // Smooth angular momentum coast after pointer release
      if (!s.dragging) {
        if (Math.abs(s.velX) > 0.05 || Math.abs(s.velY) > 0.05) {
          s.targetY += s.velY * dt;
          s.targetX = clamp(s.targetX + s.velX * dt, -68, 68);
          const friction = Math.exp(-8.5 * dt);
          s.velX *= friction;
          s.velY *= friction;
        } else {
          s.velX = 0;
          s.velY = 0;
        }
      }

      // Seamlessly crossfade idle float in/out so drag start/end never snaps
      const targetIdleWeight = s.dragging || s.reducedMotion ? 0 : 1;
      s.idleWeight += (targetIdleWeight - s.idleWeight) * expLerp(3.2, dt);

      const idleX = Math.cos(elapsed * 0.65) * 1.4 * s.idleWeight;
      const idleY = Math.sin(elapsed * 0.8) * 2.4 * s.idleWeight;
      const floatTranslateY = Math.sin(elapsed * 1.05) * 3.5 * s.idleWeight;

      const desiredX = s.targetX + idleX;
      const desiredY = s.targetY + idleY;

      // Controlled weighted tracking while dragging (rate 20), smooth settle/flip (rate 8)
      const followRate = s.dragging ? 20 : 8;
      const alpha = expLerp(followRate, dt);
      s.currentX += (desiredX - s.currentX) * alpha;
      s.currentY += (desiredY - s.currentY) * alpha;
      s.currentZ += (s.targetZ - s.currentZ) * expLerp(8.5, dt);

      if (cardRef.current) {
        cardRef.current.style.transform = `translate3d(0, ${floatTranslateY.toFixed(
          2
        )}px, 0) rotateX(${s.currentX.toFixed(2)}deg) rotateY(${s.currentY.toFixed(
          2
        )}deg) rotateZ(${s.currentZ.toFixed(2)}deg)`;
      }

      // Track front vs back orientation
      const normalizedY = ((s.currentY % 360) + 360) % 360;
      const isBackVisible = normalizedY > 90 && normalizedY < 270;
      if (isBackVisible !== s.lastReportedBack) {
        s.lastReportedBack = isBackVisible;
        setShowingBack(isBackVisible);
        onCardFlip?.(isBackVisible);
      }

      // Upper-right studio reflection synchronized smoothly with card orientation
      const radY = (s.currentY * Math.PI) / 180;
      const radX = (s.currentX * Math.PI) / 180;
      const lightX = clamp(68 + Math.sin(radY) * 28, 18, 92);
      const lightY = clamp(22 - Math.sin(radX) * 26, 10, 82);

      const frontSpecular = `radial-gradient(circle at ${lightX.toFixed(
        1
      )}% ${lightY.toFixed(
        1
      )}%, rgba(255,255,255,0.16) 0%, rgba(203,213,225,0.045) 38%, transparent 72%)`;

      const backLightX = clamp(100 - lightX, 18, 92);
      const backSpecular = `radial-gradient(circle at ${backLightX.toFixed(
        1
      )}% ${lightY.toFixed(
        1
      )}%, rgba(255,255,255,0.15) 0%, rgba(203,213,225,0.035) 38%, transparent 72%)`;

      if (glareFrontRef.current) {
        glareFrontRef.current.style.background = frontSpecular;
      }
      if (glareBackRef.current) {
        glareBackRef.current.style.background = backSpecular;
      }

      // Dynamic studio highlights across all 4 physical side edge walls
      const rightHighlight = clamp(
        0.18 + Math.max(0, -Math.sin(radY)) * 0.55,
        0.14,
        0.72
      );
      const leftHighlight = clamp(
        0.18 + Math.max(0, Math.sin(radY)) * 0.55,
        0.14,
        0.72
      );
      const topHighlight = clamp(
        0.28 + Math.max(0, Math.sin(radX)) * 0.45,
        0.2,
        0.75
      );
      const bottomHighlight = clamp(
        0.1 + Math.max(0, -Math.sin(radX)) * 0.35,
        0.08,
        0.45
      );

      if (rightEdgeRef.current) {
        rightEdgeRef.current.style.background = `linear-gradient(180deg, rgba(226,232,240,${rightHighlight.toFixed(
          2
        )}) 0%, rgba(71,85,105,${(rightHighlight * 0.72).toFixed(
          2
        )}) 45%, rgba(15,23,42,0.96) 100%)`;
      }
      if (leftEdgeRef.current) {
        leftEdgeRef.current.style.background = `linear-gradient(180deg, rgba(226,232,240,${leftHighlight.toFixed(
          2
        )}) 0%, rgba(51,65,85,${(leftHighlight * 0.68).toFixed(
          2
        )}) 50%, rgba(15,23,42,0.96) 100%)`;
      }
      if (topEdgeRef.current) {
        topEdgeRef.current.style.background = `linear-gradient(90deg, rgba(30,41,59,0.92) 0%, rgba(226,232,240,${topHighlight.toFixed(
          2
        )}) 78%, rgba(255,255,255,${(topHighlight * 0.9).toFixed(2)}) 100%)`;
      }
      if (bottomEdgeRef.current) {
        bottomEdgeRef.current.style.background = `linear-gradient(90deg, rgba(15,23,42,0.96) 0%, rgba(100,116,139,${bottomHighlight.toFixed(
          2
        )}) 65%, rgba(15,23,42,0.96) 100%)`;
      }

      if (shadowRef.current) {
        const shiftX = clamp(-Math.sin(radY) * 14, -18, 18);
        const widthScale = clamp(0.55 + Math.abs(Math.cos(radY)) * 0.45, 0.45, 1);
        shadowRef.current.style.transform = `translate3d(${shiftX.toFixed(
          1
        )}px, 0, 0) scaleX(${widthScale.toFixed(2)})`;
      }

      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, [onCardFlip]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    s.dragging = true;
    s.velX = 0;
    s.velY = 0;
    s.smoothInputVelX = 0;
    s.smoothInputVelY = 0;
    s.lastMoveTime = performance.now();
    s.lastPointerX = e.clientX;
    s.lastPointerY = e.clientY;
    s.dragDistance = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (!s.dragging) return;

    const now = performance.now();
    const dtMove = Math.max((now - s.lastMoveTime) / 1000, 0.004);
    const dx = e.clientX - s.lastPointerX;
    const dy = e.clientY - s.lastPointerY;

    s.lastPointerX = e.clientX;
    s.lastPointerY = e.clientY;
    s.lastMoveTime = now;
    s.dragDistance += Math.hypot(dx, dy);

    const deltaY = dx * 0.28;
    const deltaX = -dy * 0.22;

    s.targetY += deltaY;
    s.targetX = clamp(s.targetX + deltaX, -68, 68);

    // Smooth velocity EMA capped low so release feels weighted, never spinny
    const instVelY = clamp(deltaY / dtMove, -260, 260);
    const instVelX = clamp(deltaX / dtMove, -180, 180);
    s.smoothInputVelY = s.smoothInputVelY * 0.65 + instVelY * 0.35;
    s.smoothInputVelX = s.smoothInputVelX * 0.65 + instVelX * 0.35;

    if (s.dragDistance > 6) {
      setIsCustomAngle(true);
    }
  };

  const finishInteraction = (wasClick: boolean) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    setIsDragging(false);

    if (wasClick) {
      s.velX = 0;
      s.velY = 0;
      const normalized = ((s.targetY % 360) + 360) % 360;
      const currentlyBack = normalized > 90 && normalized < 270;
      s.targetY = currentlyBack ? STUDIO_REST_Y : 180 + STUDIO_REST_Y;
      s.targetX = STUDIO_REST_X;
      s.targetZ = currentlyBack ? STUDIO_REST_Z : -STUDIO_REST_Z;
      setIsCustomAngle(false);
      return;
    }

    // Apply subtle weighted follow-through (suppressed if user prefers reduced motion)
    if (!s.reducedMotion) {
      s.velY = s.smoothInputVelY * 0.16;
      s.velX = s.smoothInputVelX * 0.14;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    finishInteraction(stateRef.current.dragDistance < 6);
  };

  const handlePointerCancel = () => {
    finishInteraction(false);
  };

  const handleFlip = () => {
    const s = stateRef.current;
    s.velX = 0;
    s.velY = 0;
    const normalized = ((s.targetY % 360) + 360) % 360;
    const currentlyBack = normalized > 90 && normalized < 270;
    s.targetY = currentlyBack ? STUDIO_REST_Y : 180 + STUDIO_REST_Y;
    s.targetX = STUDIO_REST_X;
    s.targetZ = currentlyBack ? STUDIO_REST_Z : -STUDIO_REST_Z;
    setIsCustomAngle(false);
  };

  const handleReset = () => {
    const s = stateRef.current;
    s.velX = 0;
    s.velY = 0;
    s.targetX = STUDIO_REST_X;
    s.targetY = STUDIO_REST_Y;
    s.targetZ = STUDIO_REST_Z;
    setIsCustomAngle(false);
  };

  return (
    <div className="flex flex-col items-center">
      {/* Studio Perspective Stage */}
      <div className="perspective-stage relative flex items-center justify-center py-6">
        {/* Subtle Studio Surface Line & Contact Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 h-px w-64 bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 h-5 w-36 rounded-full bg-black/90 blur-md"
        />

        {/* Interactive 3D Extruded Vertical CR80 Card */}
        <div
          ref={cardRef}
          role="region"
          aria-label="Interactive 3D UniLinked NFC business card. Drag to rotate in 3D or click to flip."
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleFlip();
            }
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          style={{ touchAction: 'pan-y', willChange: 'transform' }}
          className={`preserve-3d relative h-[334px] w-[210px] select-none rounded-[14px] sm:h-[362px] sm:w-[228px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* HIGH-DENSITY ROUNDED CORE SLICES (seamless curved corners & edges) */}
          {EDGE_SLICE_Z.map((z) => (
            <div
              key={z}
              aria-hidden="true"
              className="pointer-events-none absolute inset-[0.25px] rounded-[13.8px] bg-[#0D1322] shadow-[0_0_0_0.5px_rgba(148,163,184,0.16)]"
              style={{ transform: `translateZ(${z}px)` }}
            />
          ))}

          {/* 4 PERPENDICULAR SIDE EDGE WALLS (4.4px physical PVC thickness) */}
          <div
            ref={rightEdgeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-[13px] right-0 w-[4.4px] bg-[#161E31]"
            style={{
              transform: `translateX(${HALF_DEPTH}px) rotateY(90deg)`,
            }}
          />
          <div
            ref={leftEdgeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-[13px] left-0 w-[4.4px] bg-[#0B0F1A]"
            style={{
              transform: `translateX(-${HALF_DEPTH}px) rotateY(-90deg)`,
            }}
          />
          <div
            ref={topEdgeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[13px] top-0 h-[4.4px] bg-[#1D2740]"
            style={{
              transform: `translateY(-${HALF_DEPTH}px) rotateX(90deg)`,
            }}
          />
          <div
            ref={bottomEdgeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[13px] bottom-0 h-[4.4px] bg-[#080B12]"
            style={{
              transform: `translateY(${HALF_DEPTH}px) rotateX(-90deg)`,
            }}
          />

          {/* FRONT FACE */}
          <div
            className="backface-hidden absolute inset-0 overflow-hidden rounded-[14px] border border-white/15 bg-gradient-to-br from-[#151E35] via-[#0B101E] to-[#060912] p-5 shadow-[0_1px_0_rgba(255,255,255,0.18)_inset] sm:p-6"
            style={{ transform: `translateZ(${HALF_DEPTH}px)` }}
          >
            <div
              aria-hidden="true"
              className="bg-noise-subtle pointer-events-none absolute inset-0 opacity-85"
            />
            <div
              ref={glareFrontRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[9px] border border-white/[0.06]"
            />

            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <BrandLogo size="sm" />
                <Nfc
                  className="h-4 w-4 text-slate-300/90"
                  aria-hidden="true"
                />
              </div>

              <div className="my-auto flex flex-col items-start gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-white/[0.09] to-white/[0.01] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]">
                  <div className="grid grid-cols-2 gap-1 opacity-75">
                    <span className="h-2 w-2 rounded-[2px] border border-slate-300/70" />
                    <span className="h-2 w-2 rounded-[2px] border border-slate-300/70" />
                    <span className="h-2 w-2 rounded-[2px] border border-slate-300/70" />
                    <span className="h-2 w-2 rounded-[2px] border border-slate-300/70" />
                  </div>
                </div>
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">
                  Student NFC Card
                </span>
              </div>

              <div className="border-t border-white/[0.08] pt-3.5">
                <p className="font-display text-sm font-semibold tracking-[0.08em] text-white">
                  {SAMPLE_PROFILE.name.toUpperCase()}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {SAMPLE_PROFILE.course} · {SAMPLE_PROFILE.university}
                </p>
                <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500">
                  <span className="font-mono text-slate-400">
                    {SAMPLE_PROFILE.handle}
                  </span>
                  <span>CR80</span>
                </div>
              </div>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className="backface-hidden absolute inset-0 overflow-hidden rounded-[14px] border border-white/15 bg-gradient-to-br from-[#0E1526] via-[#080C16] to-[#05070D] p-5 shadow-[0_1px_0_rgba(255,255,255,0.15)_inset] sm:p-6"
            style={{ transform: `rotateY(180deg) translateZ(${HALF_DEPTH}px)` }}
          >
            <div
              aria-hidden="true"
              className="bg-noise-subtle pointer-events-none absolute inset-0 opacity-85"
            />
            <div
              ref={glareBackRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[9px] border border-white/[0.05]"
            />

            <div className="relative flex h-full flex-col items-center justify-between text-center">
              <div className="mt-2 flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className="grid h-28 w-28 grid-cols-5 gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] p-3"
                >
                  {[
                    1, 1, 1, 0, 1,
                    1, 0, 1, 1, 0,
                    1, 1, 1, 0, 1,
                    0, 1, 0, 1, 1,
                    1, 0, 1, 1, 1,
                  ].map((cell, idx) => (
                    <span
                      key={idx}
                      className={`rounded-[1.5px] ${
                        cell ? 'bg-slate-100/85' : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                  Scan or Tap NFC
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-white/[0.03] px-4 py-2.5">
                <BrandLogo size="sm" showWordmark={false} />
                <span className="h-5 w-px bg-white/15" />
                <Nfc className="h-4.5 w-4.5 text-slate-300" aria-hidden="true" />
              </div>

              <div className="w-full border-t border-white/[0.08] pt-3">
                <p className="font-display text-xs font-semibold tracking-[0.2em] text-white">
                  UNILINKED
                </p>
                <p className="mt-1 text-[9px] tracking-[0.16em] text-slate-500">
                  SERIES 01 · ANODIZED NAVY
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Interactive Hint & Controls */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
        <span>Drag 360° to inspect edges</span>
        <span aria-hidden="true" className="text-slate-600">
          ·
        </span>
        <button
          type="button"
          onClick={handleFlip}
          className="inline-flex cursor-pointer items-center gap-1.5 text-slate-300 transition hover:text-white focus:outline-none focus-visible:underline"
        >
          <RotateCw className="h-3 w-3" />
          {showingBack ? 'Show front' : 'Flip card'}
        </button>
        {isCustomAngle && (
          <>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1 text-slate-400 transition hover:text-white focus:outline-none focus-visible:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset angle
            </button>
          </>
        )}
      </div>
    </div>
  );
};
