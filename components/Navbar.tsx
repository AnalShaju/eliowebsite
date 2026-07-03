"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import { useRef } from "react";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { setupAnimations } from "@/lib/animations";
import { cn, contentWidthClass, navLinkClass, TELEGRAM_URL } from "@/lib/utils";

const navBarClass = cn(
  contentWidthClass,
  "relative flex items-center justify-between gap-4 rounded-full border border-white/28",
  "[background:rgba(255,255,255,var(--nav-bg-alpha,0.32))]",
  "[backdrop-filter:blur(var(--nav-blur,40px))_saturate(1.6)]",
  "[-webkit-backdrop-filter:blur(var(--nav-blur,40px))_saturate(1.6)]",
  "[box-shadow:inset_0_1px_0_rgba(255,255,255,0.5),0_2px_8px_rgba(0,0,0,0.03),0_10px_28px_rgba(0,0,0,0.05),0_0_0_0.5px_rgba(24,24,27,0.03)]",
  "[padding-top:var(--nav-py,5px)] [padding-bottom:var(--nav-py,5px)] px-5",
  "transition-[box-shadow,border-color] duration-[350ms] ease-in-out",
  "before:pointer-events-none before:absolute before:top-0 before:left-[12%] before:right-[12%] before:h-px before:rounded-full",
  "before:bg-gradient-to-r before:from-transparent before:via-white/90 before:to-transparent before:content-['']",
  "sm:gap-5 sm:px-6",
);

export function Navbar() {
  const shellRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      setupAnimations();

      const shell = shellRef.current;
      const nav = navRef.current;
      if (!shell || !nav) return;

      gsap.set(nav, {
        "--nav-bg-alpha": 0.32,
        "--nav-blur": "40px",
        "--nav-py": "5px",
      });

      gsap.fromTo(
        shell,
        { y: -16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, ease: "power2.out", delay: 0.1 },
      );

      const scrollTween = gsap.to(nav, {
        "--nav-bg-alpha": 0.5,
        "--nav-blur": "48px",
        "--nav-py": "4px",
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.45,
        },
      });

      return () => {
        scrollTween.scrollTrigger?.kill();
        scrollTween.kill();
      };
    },
    { scope: shellRef },
  );

  return (
    <div
      ref={shellRef}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:px-6 sm:pt-5"
    >
      <nav ref={navRef} className={cn("pointer-events-auto", navBarClass)}>
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            href="/"
            className="text-[1.0625rem] font-semibold leading-none tracking-[-0.01em] text-[var(--text-primary)]"
          >
            elio
          </Link>

          <Badge dot>Early access</Badge>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <a href="#features" className={cn(navLinkClass, "hidden whitespace-nowrap sm:inline")}>
            Features
          </a>

          <Button href={TELEGRAM_URL} target="_blank" rel="noreferrer" size="sm">
            <span className="hidden sm:inline">Try elio on Telegram</span>
            <span className="sm:hidden">Try elio</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}
