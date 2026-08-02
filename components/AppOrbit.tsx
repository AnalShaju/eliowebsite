"use client";

import { motion, useInView } from "framer-motion";
import Image from "next/image";
import { useRef, type ReactNode } from "react";
import {
  bodyClass,
  cn,
  contentShellClass,
  displayClass,
  pageXClass,
} from "@/lib/utils";

type OrbitApp = {
  id: string;
  label: string;
  duration: number;
  delay: number;
  icon: ReactNode;
};

function BrandIcon({
  src,
  alt,
  size = 24,
}: {
  src: string;
  alt: string;
  size?: number;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="size-6 object-contain"
      draggable={false}
    />
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <circle
        cx="11"
        cy="11"
        r="6.5"
        fill="none"
        stroke="#4f7df3"
        strokeWidth="1.8"
      />
      <path
        d="M16.2 16.2L20 20"
        stroke="#4f7df3"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Even ring - start at top, clockwise */
const APPS: OrbitApp[] = [
  {
    id: "calendar",
    label: "Google Calendar",
    duration: 5.2,
    delay: 0.1,
    icon: <BrandIcon src="/icons/google-calendar.svg" alt="Google Calendar" />,
  },
  {
    id: "tasks",
    label: "Google Tasks",
    duration: 6.1,
    delay: 0.25,
    icon: <BrandIcon src="/icons/google-tasks.svg" alt="Google Tasks" />,
  },
  {
    id: "drive",
    label: "Google Drive",
    duration: 5.9,
    delay: 0.4,
    icon: <BrandIcon src="/icons/google-drive.svg" alt="Google Drive" />,
  },
  {
    id: "docs",
    label: "Google Docs",
    duration: 5.6,
    delay: 0.55,
    icon: <BrandIcon src="/icons/google-docs.svg" alt="Google Docs" />,
  },
  {
    id: "gmail",
    label: "Gmail",
    duration: 5.7,
    delay: 0.3,
    icon: <BrandIcon src="/icons/gmail.svg" alt="Gmail" />,
  },
  {
    id: "search",
    label: "Web search",
    duration: 5.8,
    delay: 0.35,
    icon: <SearchIcon />,
  },
  {
    id: "github",
    label: "GitHub",
    duration: 6.4,
    delay: 0.2,
    icon: <BrandIcon src="/icons/github-mark.png" alt="GitHub" />,
  },
];

/** Shared radius so every app sits on the same circle */
const ORBIT_RADIUS = 38; // % of container

function orbitPosition(index: number, total: number) {
  // -90° starts at top; equal steps around the ring
  const angleDeg = -90 + (index * 360) / total;
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    x: Math.cos(angleRad) * ORBIT_RADIUS,
    y: Math.sin(angleRad) * ORBIT_RADIUS,
    // Soft radial drift so float doesn't break the ring
    driftX: Math.cos(angleRad) * 5,
    driftY: Math.sin(angleRad) * 5,
  };
}

const iconBoxClass = cn(
  "flex size-12 items-center justify-center rounded-2xl sm:size-14",
  "border border-[rgba(24,24,27,0.08)] bg-[rgba(253,252,250,0.85)]",
  "text-[var(--text-primary)] shadow-[0_8px_24px_rgba(24,24,27,0.08)]",
  "backdrop-blur-[2px]",
);

export function AppOrbit() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.35 });

  return (
    <section
      ref={sectionRef}
      id="apps"
      className={cn("bg-[#DDD3B8] py-14 lg:py-24", pageXClass)}
    >
      <div className={contentShellClass}>
        <div className="mx-auto max-w-[40rem] text-center">
          <h2
            className={cn(
              displayClass,
              "text-[clamp(1.875rem,3.6vw+0.85rem,2.875rem)] leading-[1.12]",
            )}
          >
            fewer apps to think about
          </h2>
          <p
            className={cn(
              bodyClass,
              "mt-4 text-[clamp(1rem,1.35vw+0.85rem,1.125rem)] leading-[1.7]",
            )}
          >
            calendar, tasks, docs, drive, gmail, github - elio&apos;s already
            across all of them.
          </p>
        </div>

        <div
          className="relative mx-auto mt-12 aspect-square w-full max-w-[28rem] sm:mt-16 sm:max-w-[34rem]"
          aria-hidden="true"
        >
          <motion.div
            className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={inView ? { opacity: 1, scale: 1 } : undefined}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src="/elio-icon.png"
              alt="elio"
              width={64}
              height={64}
              className="size-14 rounded-full object-cover shadow-[0_12px_40px_-12px_rgba(24,24,27,0.45)] sm:size-16"
            />
          </motion.div>

          {APPS.map((app, index) => {
            const pos = orbitPosition(index, APPS.length);

            return (
              <div
                key={app.id}
                className="absolute flex w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center sm:w-24"
                style={{
                  left: `calc(50% + ${pos.x}%)`,
                  top: `calc(50% + ${pos.y}%)`,
                }}
                title={app.label}
              >
                <motion.div
                  className="flex flex-col items-center"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={
                    inView
                      ? {
                          opacity: 1,
                          scale: 1,
                          x: [0, pos.driftX, 0],
                          y: [0, pos.driftY, 0],
                        }
                      : undefined
                  }
                  transition={{
                    opacity: {
                      duration: 0.5,
                      delay: 0.15 + index * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    scale: {
                      duration: 0.5,
                      delay: 0.15 + index * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    x: {
                      duration: app.duration,
                      delay: app.delay + 0.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                    y: {
                      duration: app.duration,
                      delay: app.delay + 0.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  }}
                >
                  <div className={iconBoxClass}>{app.icon}</div>
                  <span className="mt-2 hidden text-center text-[0.6875rem] leading-tight text-[var(--text-secondary)] sm:block">
                    {app.label.replace("Google ", "")}
                  </span>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
