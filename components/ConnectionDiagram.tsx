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

function BrandIcon({
  src,
  alt,
  size = 20,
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
      className="shrink-0 object-contain"
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="rgba(61,107,79,0.15)" />
      <path
        d="M7.5 12.5l3 3 6-6.5"
        fill="none"
        stroke="#3d6b4f"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ElioMark({ size }: { size: number }) {
  return (
    <Image
      src="/elio-icon.png"
      alt="elio"
      width={size}
      height={size}
      className="rounded-full object-cover shadow-[0_14px_40px_-14px_rgba(24,24,27,0.45)]"
    />
  );
}

const APPS: { id: string; label: string; icon: ReactNode }[] = [
  {
    id: "calendar",
    label: "Google Calendar",
    icon: <BrandIcon src="/icons/google-calendar.svg" alt="Google Calendar" />,
  },
  {
    id: "tasks",
    label: "Google Tasks",
    icon: <BrandIcon src="/icons/google-tasks.svg" alt="Google Tasks" />,
  },
  {
    id: "docs",
    label: "Google Docs",
    icon: <BrandIcon src="/icons/google-docs.svg" alt="Google Docs" />,
  },
  {
    id: "drive",
    label: "Google Drive",
    icon: <BrandIcon src="/icons/google-drive.svg" alt="Google Drive" />,
  },
  {
    id: "gmail",
    label: "Gmail",
    icon: <BrandIcon src="/icons/gmail.svg" alt="Gmail" />,
  },
  {
    id: "github",
    label: "GitHub",
    icon: <BrandIcon src="/icons/github-mark.png" alt="GitHub" />,
  },
];

const appBoxClass = cn(
  "relative z-10 flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 sm:px-4",
  "border border-[rgba(24,24,27,0.08)] bg-[rgba(253,252,250,0.96)]",
  "text-[0.875rem] font-medium text-[var(--text-primary)]",
  "shadow-[0_6px_18px_rgba(24,24,27,0.06)]",
);

function TelegramChatBox({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        appBoxClass,
        "justify-between gap-3 py-3.5",
        "border-[rgba(34,158,217,0.28)]",
        "bg-[linear-gradient(135deg,rgba(253,252,250,0.98)_60%,rgba(34,158,217,0.08)_100%)]",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <BrandIcon src="/icons/telegram.svg" alt="Telegram" size={28} />
        <span className="leading-tight">
          <span className="block text-[0.875rem] font-medium text-[var(--text-primary)]">
            your telegram chat
          </span>
          <span className="mt-0.5 block text-[0.6875rem] font-normal text-[var(--text-secondary)]">
            where everything lands
          </span>
        </span>
      </span>
      <CheckIcon />
    </div>
  );
}

/** Vertical centers of 6 app rows (box + gap) in viewBox 0-100 */
const IN_Y = [6.9, 24.1, 41.4, 58.6, 75.9, 93.1] as const;

function inflowPath(y: number) {
  return `M 0 ${y} C 48 ${y}, 68 50, 100 50`;
}

const OUTFLOW_PATH = "M 0 50 L 100 50";

/** Mobile funnel - same idea as desktop, rotated vertical */
const MOBILE_IN_X = [12, 28, 44, 60, 76, 92] as const;

function mobileInflowPath(x: number) {
  return `M ${x} 0 C ${x} 42, 50 58, 50 100`;
}

const MOBILE_OUTFLOW_PATH = "M 50 0 L 50 100";

function FlowLane({
  d,
  delay = 0,
  duration = 2.6,
}: {
  d: string;
  delay?: number;
  duration?: number;
}) {
  const delaySec = `${delay}s`;

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke="rgba(24,24,27,0.12)"
        strokeWidth="1.25"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={d}
        fill="none"
        stroke="rgba(79,125,243,0.28)"
        strokeWidth="3"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className="flow-comet-soft"
        style={{ animationDuration: `${duration}s`, animationDelay: delaySec }}
      />
      <path
        d={d}
        fill="none"
        stroke="#4f7df3"
        strokeWidth="1.75"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className="flow-comet"
        style={{ animationDuration: `${duration}s`, animationDelay: delaySec }}
      />
    </g>
  );
}

/** Mobile: same flow as desktop - apps → elio → telegram */
function MobileConnectionFlow({ inView }: { inView: boolean }) {
  return (
    <div className="mx-auto mt-10 flex w-full max-w-[20rem] flex-col items-center lg:hidden">
      <div className="flex w-full flex-col gap-2.5">
        {APPS.map((app, index) => (
          <motion.div
            key={app.id}
            className="w-full"
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: index * 0.06, duration: 0.4 }}
          >
            <div className={appBoxClass}>
              <span>{app.icon}</span>
              {app.label}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Apps converge into elio */}
      <div className="relative h-14 w-full" aria-hidden="true">
        {inView ? (
          <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {MOBILE_IN_X.map((x, i) => (
              <FlowLane
                key={x}
                d={mobileInflowPath(x)}
                delay={i * 0.22}
                duration={2.6}
              />
            ))}
          </svg>
        ) : null}
      </div>

      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={inView ? { opacity: 1, scale: 1 } : undefined}
        transition={{ delay: 0.35, duration: 0.45 }}
      >
        <ElioMark size={56} />
      </motion.div>

      {/* Elio → telegram */}
      <div className="relative h-10 w-full" aria-hidden="true">
        {inView ? (
          <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <FlowLane d={MOBILE_OUTFLOW_PATH} delay={0.65} duration={2.1} />
          </svg>
        ) : null}
      </div>

      <motion.div
        className="w-full"
        initial={{ opacity: 0, y: 10 }}
        animate={inView ? { opacity: 1, y: 0 } : undefined}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <TelegramChatBox />
      </motion.div>
    </div>
  );
}

export function ConnectionDiagram() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.3 });

  return (
    <section
      ref={sectionRef}
      id="connect"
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
            six apps in. one chat out.
          </h2>
          <p
            className={cn(
              bodyClass,
              "mt-4 text-[clamp(1rem,1.35vw+0.85rem,1.125rem)] leading-[1.7]",
            )}
          >
            elio sits between you and everything else, so you only ever have to
            say it once.
          </p>
        </div>

        {/* Mobile: same flow as desktop, stacked vertically */}
        <MobileConnectionFlow inView={inView} />

        {/* Desktop: apps | inflow gap | elio | outflow gap | telegram
            SVG lives only in the gaps - never over the boxes */}
        <div
          className="mx-auto mt-16 hidden max-w-[54rem] lg:grid lg:grid-cols-[14rem_minmax(5.5rem,1fr)_4.5rem_minmax(4rem,0.7fr)_minmax(13rem,16rem)] lg:items-center"
          aria-hidden="true"
        >
          <div className="relative z-10 flex flex-col gap-3">
            {APPS.map((app, index) => (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, x: -16 }}
                animate={inView ? { opacity: 1, x: 0 } : undefined}
                transition={{ delay: 0.1 + index * 0.1, duration: 0.5 }}
              >
                <div className={appBoxClass}>
                  <span>{app.icon}</span>
                  {app.label}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="relative h-full min-h-[22rem] self-stretch">
            {inView ? (
              <svg
                className="absolute inset-0 h-full w-full overflow-visible"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {IN_Y.map((y, i) => (
                  <FlowLane
                    key={y}
                    d={inflowPath(y)}
                    delay={i * 0.28}
                    duration={2.8}
                  />
                ))}
              </svg>
            ) : null}
          </div>

          <motion.div
            className="relative z-10 mx-auto shrink-0"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={inView ? { opacity: 1, scale: 1 } : undefined}
            transition={{
              delay: 0.35,
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <ElioMark size={72} />
          </motion.div>

          <div className="relative h-12 self-center">
            {inView ? (
              <svg
                className="absolute inset-0 h-full w-full overflow-visible"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <FlowLane d={OUTFLOW_PATH} delay={0.7} duration={2.2} />
              </svg>
            ) : null}
          </div>

          <motion.div
            className="relative z-10"
            initial={{ opacity: 0, x: 16 }}
            animate={inView ? { opacity: 1, x: 0 } : undefined}
            transition={{ delay: 0.55, duration: 0.5 }}
          >
            <TelegramChatBox />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
