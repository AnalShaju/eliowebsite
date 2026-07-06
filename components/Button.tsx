"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { useRef } from "react";
import { prefersReducedMotion } from "@/lib/animations";
import { cn } from "@/lib/utils";

type ButtonProps = {
  href: string;
  children: ReactNode;
  size?: "default" | "sm" | "lg";
  magnetic?: boolean;
  className?: string;
} & Pick<AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel">;

const buttonCoreClass = cn(
  "relative isolate inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-sans font-semibold text-white",
  "border border-white/[0.08] bg-gradient-to-b from-[#2a2a2e] to-[#0d0d0f]",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_rgba(0,0,0,0.25),0_0_0_1px_rgba(79,125,243,0.15)]",
  "transition-[transform,box-shadow] duration-[250ms] ease-in-out",
  "before:pointer-events-none before:absolute before:inset-0 before:content-['']",
  "before:bg-gradient-to-b before:from-white/25 before:to-transparent before:to-[52%]",
  "before:transition-[transform,background] before:duration-[250ms] before:ease-in-out",
);

const defaultInteractiveClass = cn(
  "hover:-translate-y-0.5",
  "hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_10px_24px_rgba(0,0,0,0.28),0_0_0_1.5px_rgba(79,125,243,0.25)]",
  "hover:before:-translate-y-px hover:before:from-white/35",
  "active:translate-y-0",
  "active:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_16px_rgba(0,0,0,0.25),0_0_0_1px_rgba(79,125,243,0.15)]",
  "active:before:translate-y-0 active:before:from-white/[0.18]",
);

const magneticInteractiveClass = cn(
  "will-change-transform motion-reduce:will-change-auto",
  "hover:-translate-y-0.5",
  "hover:[box-shadow:inset_0_1px_0_rgba(255,255,255,0.32),0_14px_32px_rgba(0,0,0,0.28),0_0_0_1.5px_rgba(79,125,243,0.35),0_0_40px_rgba(79,125,243,0.18)]",
  "hover:before:-translate-y-px hover:before:from-white/35",
  "active:translate-y-0",
  "active:[box-shadow:inset_0_1px_0_rgba(255,255,255,0.22),0_8px_20px_rgba(0,0,0,0.24),0_0_0_1px_rgba(79,125,243,0.2)]",
  "active:before:translate-y-0 active:before:from-white/[0.18]",
);

const sizeClasses = {
  default:
    "min-h-11 px-7 py-3.5 text-[0.9375rem] sm:min-h-0 sm:px-8",
  sm: "min-h-10 px-4 py-2 text-[0.8125rem] sm:min-h-0 sm:px-[1.125rem] sm:py-[0.5625rem] sm:text-sm",
  lg: "min-h-12 px-8 py-3.5 text-[0.9375rem] sm:min-h-0 sm:px-10 sm:py-4 sm:text-base md:px-11 md:py-[1.0625rem] md:text-[1.0625rem]",
} as const;

export function Button({
  href,
  children,
  size = "default",
  magnetic = false,
  className = "",
  target,
  rel,
}: ButtonProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLAnchorElement>(null);

  const buttonClass = cn(
    buttonCoreClass,
    magnetic ? magneticInteractiveClass : defaultInteractiveClass,
    sizeClasses[size],
    className,
  );

  useGSAP(
    () => {
      if (!magnetic) return;

      const wrap = wrapRef.current;
      const btn = btnRef.current;
      if (!wrap || !btn) return;
      if (prefersReducedMotion()) return;

      const xTo = gsap.quickTo(btn, "x", { duration: 0.45, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.45, ease: "power3.out" });
      const scaleTo = gsap.quickTo(btn, "scale", {
        duration: 0.25,
        ease: "power2.out",
      });

      const onMove = (event: MouseEvent) => {
        const rect = wrap.getBoundingClientRect();
        xTo((event.clientX - rect.left - rect.width / 2) * 0.22);
        yTo((event.clientY - rect.top - rect.height / 2) * 0.22 - 2);
      };

      const onLeave = () => {
        xTo(0);
        yTo(-2);
        scaleTo(1);
      };

      const onPress = () => scaleTo(0.97);
      const onRelease = () => scaleTo(1);

      wrap.addEventListener("mousemove", onMove);
      wrap.addEventListener("mousedown", onPress);
      wrap.addEventListener("mouseup", onRelease);
      wrap.addEventListener("mouseleave", onLeave);

      gsap.set(btn, { y: -2 });

      return () => {
        wrap.removeEventListener("mousemove", onMove);
        wrap.removeEventListener("mousedown", onPress);
        wrap.removeEventListener("mouseup", onRelease);
        wrap.removeEventListener("mouseleave", onLeave);
      };
    },
    { scope: wrapRef, dependencies: [magnetic] },
  );

  const button = (
    <a
      ref={magnetic ? btnRef : undefined}
      href={href}
      target={target}
      rel={rel}
      className={buttonClass}
    >
      <span className="relative z-[1] text-white">{children}</span>
    </a>
  );

  if (!magnetic) return button;

  return (
    <div ref={wrapRef} className="-m-3 inline-flex max-w-full p-3 sm:-m-5 sm:p-5">
      {button}
    </div>
  );
}
