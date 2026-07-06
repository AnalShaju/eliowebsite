"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { cn } from "@/lib/utils";

const brandMarkClass = cn(
  "font-serif text-[clamp(1.125rem,2.5vw+0.75rem,1.5rem)] font-semibold leading-none tracking-[0.06em] text-[var(--text-primary)]",
  "select-none",
);

export function BrandBadge() {
  const markRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mark = markRef.current;
      if (!mark) return;

      gsap.fromTo(
        mark,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power2.out", delay: 0.15 },
      );
    },
    { scope: markRef },
  );

  return (
    <span ref={markRef} className={brandMarkClass}>
      elio
    </span>
  );
}
