"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

/* ── Canvas ─────────────────────────────────────────────────── */

const SIZE = 468;
const CENTER = SIZE / 2;

const CENTER_RADIUS = 24;
const RING_RADIUS = 172;

const CENTER_COLOR = "#18181b";

const IDLE_DOT_COLOR = "#8ba9f2";
const ACTIVE_DOT_COLOR = "#4f7df3";
const HALO_COLOR = "rgba(79, 125, 243, 0.22)";

const CENTER_PULSE_SCALE = 1.12;
const GLOW_IDLE = 0.14;
const GLOW_PULSE = 0.4;

const PICK_INTERVAL_MS = 1400;
const RESPAWN_DELAY_MS = 500;
const TRAVEL_DURATION_MS = 1400;
const SPAWN_DURATION_MS = 700;
const MAX_CONCURRENT_TRAVELS = 2;

const TRAVEL_EASE = [0.4, 0, 0.2, 1] as const;
const SPAWN_SPRING = { type: "spring" as const, stiffness: 160, damping: 22, mass: 0.75 };
const CENTER_SPRING = { type: "spring" as const, stiffness: 340, damping: 20, mass: 0.55 };

const SLOT_COUNT = 10;

/* ── Types ───────────────────────────────────────────────────── */

type SlotLayout = {
  slotId: number;
  homeX: number;
  homeY: number;
  centerX: number;
  centerY: number;
  dotSize: number;
  haloSize: number;
  breatheDelay: number;
};

type DotState = "idle" | "toCenter" | "empty" | "spawning";

type DotInstance = {
  slotId: number;
  instanceId: number;
  state: DotState;
};

const DOT_SIZE_VARIANTS = [10, 12, 11, 13, 11, 12, 10, 13, 12, 11];

function buildSlots(): SlotLayout[] {
  return Array.from({ length: SLOT_COUNT }, (_, slotId) => {
    const angle = (slotId / SLOT_COUNT) * Math.PI * 2 - Math.PI / 2;
    const cx = CENTER + Math.cos(angle) * RING_RADIUS;
    const cy = CENTER + Math.sin(angle) * RING_RADIUS;
    const dotSize = DOT_SIZE_VARIANTS[slotId];
    const halfDot = dotSize / 2;
    const haloSize = dotSize * 3.2;

    return {
      slotId,
      homeX: cx - halfDot,
      homeY: cy - halfDot,
      centerX: CENTER - halfDot,
      centerY: CENTER - halfDot,
      dotSize,
      haloSize,
      breatheDelay: slotId * 0.35,
    };
  });
}

const SLOTS = buildSlots();

function createInitialDots(): DotInstance[] {
  return SLOTS.map((slot) => ({
    slotId: slot.slotId,
    instanceId: slot.slotId,
    state: "idle",
  }));
}

/* ── Component ───────────────────────────────────────────────── */

export function MemoryFlow() {
  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [dots, setDots] = useState<DotInstance[]>(createInitialDots);
  const [centerScale, setCenterScale] = useState(1);
  const [glowOpacity, setGlowOpacity] = useState(GLOW_IDLE);

  const instanceCounterRef = useRef(SLOT_COUNT);
  const pickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const travelTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const respawnTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const spawnTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const travelDoneRef = useRef<Set<number>>(new Set());
  const spawnDoneRef = useRef<Set<number>>(new Set());
  const mountedRef = useRef(true);
  const dotsRef = useRef(dots);
  dotsRef.current = dots;

  const clearAllTimers = useCallback(() => {
    if (pickTimerRef.current) clearTimeout(pickTimerRef.current);
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pickTimerRef.current = null;
    pulseTimerRef.current = null;
    travelTimersRef.current.forEach((t) => clearTimeout(t));
    respawnTimersRef.current.forEach((t) => clearTimeout(t));
    spawnTimersRef.current.forEach((t) => clearTimeout(t));
    travelTimersRef.current.clear();
    respawnTimersRef.current.clear();
    spawnTimersRef.current.clear();
  }, []);

  const pulseCenter = useCallback(() => {
    setCenterScale(CENTER_PULSE_SCALE);
    setGlowOpacity(GLOW_PULSE);

    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;
      setCenterScale(1);
      setGlowOpacity(GLOW_IDLE);
    }, 380);
  }, []);

  const scheduleNextPick = useCallback(() => {
    if (pickTimerRef.current) clearTimeout(pickTimerRef.current);
    if (!mountedRef.current) return;

    pickTimerRef.current = setTimeout(() => {
      if (!mountedRef.current) return;

      const current = dotsRef.current;
      const travellingCount = current.filter((d) => d.state !== "idle").length;

      if (travellingCount >= MAX_CONCURRENT_TRAVELS) {
        scheduleNextPick();
        return;
      }

      const idleDots = current.filter((d) => d.state === "idle");
      if (idleDots.length === 0) {
        scheduleNextPick();
        return;
      }

      const chosen = idleDots[Math.floor(Math.random() * idleDots.length)];
      setDots((prev) =>
        prev.map((d) =>
          d.slotId === chosen.slotId ? { ...d, state: "toCenter" } : d,
        ),
      );

      scheduleNextPick();
    }, PICK_INTERVAL_MS);
  }, []);

  const respawnAtSlot = useCallback((slotId: number) => {
    const nextInstanceId = instanceCounterRef.current++;
    setDots((prev) =>
      prev.map((d) =>
        d.slotId === slotId
          ? { slotId, instanceId: nextInstanceId, state: "spawning" }
          : d,
      ),
    );
  }, []);

  const handleTravelComplete = useCallback(
    (slotId: number, instanceId: number) => {
      if (travelDoneRef.current.has(instanceId)) return;
      travelDoneRef.current.add(instanceId);
      if (!mountedRef.current) return;

      pulseCenter();

      setDots((prev) =>
        prev.map((d) => (d.slotId === slotId ? { ...d, state: "empty" } : d)),
      );

      const respawnTimer = setTimeout(() => {
        if (!mountedRef.current) return;
        respawnTimersRef.current.delete(slotId);
        respawnAtSlot(slotId);
      }, RESPAWN_DELAY_MS);
      respawnTimersRef.current.set(slotId, respawnTimer);
    },
    [pulseCenter, respawnAtSlot],
  );

  const handleSpawnComplete = useCallback(
    (slotId: number, instanceId: number) => {
      if (spawnDoneRef.current.has(instanceId)) return;
      spawnDoneRef.current.add(instanceId);
      if (!mountedRef.current) return;

      setDots((prev) =>
        prev.map((d) =>
          d.slotId === slotId ? { ...d, state: "idle" } : d,
        ),
      );
    },
    [],
  );

  useEffect(() => {
    mountedRef.current = true;
    scheduleNextPick();

    return () => {
      mountedRef.current = false;
      clearAllTimers();
    };
  }, [scheduleNextPick, clearAllTimers]);

  /* Per-dot fixed travel timers */
  useEffect(() => {
    dots.forEach((d) => {
      if (d.state === "toCenter" && !travelTimersRef.current.has(d.instanceId)) {
        const t = setTimeout(() => {
          travelTimersRef.current.delete(d.instanceId);
          handleTravelComplete(d.slotId, d.instanceId);
        }, TRAVEL_DURATION_MS);
        travelTimersRef.current.set(d.instanceId, t);
      }
    });
  }, [dots, handleTravelComplete]);

  /* Per-dot fixed spawn timers */
  useEffect(() => {
    dots.forEach((d) => {
      if (d.state === "spawning" && !spawnTimersRef.current.has(d.instanceId)) {
        const t = setTimeout(() => {
          spawnTimersRef.current.delete(d.instanceId);
          handleSpawnComplete(d.slotId, d.instanceId);
        }, SPAWN_DURATION_MS);
        spawnTimersRef.current.set(d.instanceId, t);
      }
    });
  }, [dots, handleSpawnComplete]);

  /* Scale fixed canvas to fit container */
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const update = () => {
      const w = el.getBoundingClientRect().width;
      setScale(w > 0 ? w / SIZE : 1);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={outerRef}
      className="relative aspect-square w-full max-w-[468px]"
      aria-hidden="true"
    >
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: SIZE,
          height: SIZE,
          transform: `translate(-50%, -50%) scale(${scale})`,
        }}
      >
        {/* Ambient glow behind Elio */}
        <motion.div
          className="pointer-events-none absolute rounded-full"
          style={{
            width: CENTER_RADIUS * 6.2,
            height: CENTER_RADIUS * 6.2,
            left: CENTER - CENTER_RADIUS * 3.1,
            top: CENTER - CENTER_RADIUS * 3.1,
            background:
              "radial-gradient(circle, rgba(79,125,243,0.42) 0%, rgba(79,125,243,0.14) 40%, transparent 72%)",
            zIndex: 0,
            filter: "blur(2px)",
          }}
          animate={{ opacity: glowOpacity }}
          transition={CENTER_SPRING}
        />

        {/* Dots + halos */}
        {dots.map((dot) => {
          const slot = SLOTS[dot.slotId];
          if (dot.state === "empty") return null;

          const isToCenter = dot.state === "toCenter";
          const isSpawning = dot.state === "spawning";
          const isIdle = dot.state === "idle";

          const haloHalf = slot.haloSize / 2;
          const dotHalf = slot.dotSize / 2;
          const haloOffset = dotHalf - haloHalf;

          return (
            <div key={`${dot.slotId}-${dot.instanceId}`}>
              {/* Halo */}
              <motion.div
                className="pointer-events-none absolute left-0 top-0 rounded-full"
                style={{
                  width: slot.haloSize,
                  height: slot.haloSize,
                  background: `radial-gradient(circle, ${HALO_COLOR} 0%, transparent 65%)`,
                  zIndex: isToCenter ? 2 : 1,
                }}
                initial={
                  isSpawning
                    ? {
                        x: slot.homeX + haloOffset,
                        y: slot.homeY + haloOffset,
                        opacity: 0,
                        scale: 0.7,
                      }
                    : false
                }
                animate={
                  isToCenter
                    ? {
                        x: slot.centerX + haloOffset,
                        y: slot.centerY + haloOffset,
                        opacity: 0,
                        scale: 0.4,
                      }
                    : isIdle
                      ? {
                          x: slot.homeX + haloOffset,
                          y: slot.homeY + haloOffset,
                          opacity: [0.55, 0.9, 0.55],
                          scale: [1, 1.12, 1],
                        }
                      : {
                          x: slot.homeX + haloOffset,
                          y: slot.homeY + haloOffset,
                          opacity: 0.7,
                          scale: 1,
                        }
                }
                transition={
                  isToCenter
                    ? { duration: TRAVEL_DURATION_MS / 1000, ease: TRAVEL_EASE }
                    : isSpawning
                      ? SPAWN_SPRING
                      : isIdle
                        ? {
                            duration: 3.6,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: slot.breatheDelay,
                          }
                        : { duration: 0 }
                }
              />

              {/* Core dot */}
              <motion.div
                className="absolute left-0 top-0 rounded-full"
                style={{
                  width: slot.dotSize,
                  height: slot.dotSize,
                  zIndex: isToCenter ? 3 : 2,
                  boxShadow: "0 1px 4px rgba(79,125,243,0.32)",
                }}
                initial={
                  isSpawning
                    ? {
                        x: slot.homeX,
                        y: slot.homeY,
                        opacity: 0,
                        scale: 0.75,
                        backgroundColor: IDLE_DOT_COLOR,
                      }
                    : false
                }
                animate={
                  isToCenter
                    ? {
                        x: slot.centerX,
                        y: slot.centerY,
                        opacity: 0,
                        scale: 0.35,
                        backgroundColor: ACTIVE_DOT_COLOR,
                      }
                    : {
                        x: slot.homeX,
                        y: slot.homeY,
                        opacity: 1,
                        scale: 1,
                        backgroundColor: IDLE_DOT_COLOR,
                      }
                }
                transition={
                  isToCenter
                    ? {
                        duration: TRAVEL_DURATION_MS / 1000,
                        ease: TRAVEL_EASE,
                        backgroundColor: { duration: 0.3, ease: "easeOut" },
                      }
                    : isSpawning
                      ? SPAWN_SPRING
                      : { duration: 0 }
                }
              />
            </div>
          );
        })}

        {/* Center — Elio */}
        <motion.div
          className="absolute flex items-center justify-center rounded-full"
          style={{
            width: CENTER_RADIUS * 2,
            height: CENTER_RADIUS * 2,
            left: CENTER - CENTER_RADIUS,
            top: CENTER - CENTER_RADIUS,
            backgroundColor: CENTER_COLOR,
            zIndex: 4,
            boxShadow:
              "0 10px 40px -12px rgba(24,24,27,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
          }}
          animate={{ scale: centerScale }}
          transition={CENTER_SPRING}
        >
          <span
            className="font-serif lowercase leading-none text-white"
            style={{ fontSize: 16, marginTop: 1 }}
          >
            e
          </span>
        </motion.div>
      </div>
    </div>
  );
}
