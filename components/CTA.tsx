"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import type SplitType from "split-type";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import {
  prefersReducedMotion,
  refreshScrollTrigger,
  setupAnimations,
} from "@/lib/animations";
import {
  bodyClass,
  cn,
  contentShellClass,
  displayClass,
  TELEGRAM_URL,
} from "@/lib/utils";

const BADGES = ["Telegram", "Free", "Early Access"] as const;

const PARTICLES = [
  { left: "8%", top: "22%", size: 5, dx: 18, dy: -24, duration: 9 },
  { left: "88%", top: "28%", size: 4, dx: -14, dy: 20, duration: 11 },
  { left: "18%", top: "72%", size: 3, dx: 22, dy: 16, duration: 7 },
  { left: "76%", top: "68%", size: 5, dx: -20, dy: -18, duration: 10 },
  { left: "42%", top: "14%", size: 3, dx: 12, dy: 14, duration: 8 },
  { left: "58%", top: "84%", size: 4, dx: -16, dy: 12, duration: 12 },
  { left: "92%", top: "52%", size: 3, dx: -10, dy: -22, duration: 6 },
  { left: "6%", top: "48%", size: 4, dx: 16, dy: 18, duration: 9.5 },
] as const;

const GRAIN_TEXTURE =
  'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")';

const sectionClass = cn(
  "relative flex min-h-[92svh] items-center justify-center overflow-hidden bg-[var(--bg)] px-5 py-[clamp(4rem,10vw,6rem)] text-center",
  "sm:px-6",
);

const glowWrapClass = cn(
  "pointer-events-none absolute top-[52%] left-1/2 z-0 h-80 w-[min(88vw,40rem)] -translate-x-1/2 -translate-y-1/2 will-change-transform",
  "motion-reduce:will-change-auto",
);

const spotlightClass = cn(
  "pointer-events-none absolute top-0 left-0 z-0 -mt-56 -ml-56 size-[28rem] opacity-0 blur-[32px] will-change-[transform,opacity]",
  "bg-[radial-gradient(circle_at_center,rgba(79,125,243,0.14)_0%,rgba(79,125,243,0.04)_40%,transparent_68%)]",
  "motion-reduce:will-change-auto",
);

const particleClass = cn(
  "cta-particle absolute rounded-full bg-[rgba(79,125,243,0.55)] blur-[3px] opacity-[0.15] will-change-transform",
  "motion-reduce:will-change-auto",
);

const headingClass = cn(
  displayClass,
  "max-w-[16ch] text-[clamp(2.5rem,5.5vw,3.75rem)] leading-[1.06]",
  "[&_.char]:inline-block [&_.char]:will-change-[transform,opacity,filter] [&_.char]:motion-reduce:will-change-auto",
);

export function CTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const badgesRef = useRef<HTMLDivElement>(null);
  const glowWrapRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      setupAnimations();

      const section = sectionRef.current;
      const heading = headingRef.current;
      const subtitle = subtitleRef.current;
      const button = buttonRef.current;
      const badges = badgesRef.current;
      const glowWrap = glowWrapRef.current;
      const spotlight = spotlightRef.current;

      if (!section) return;

      const reducedMotion = prefersReducedMotion();

      let split: SplitType | null = null;
      let cleanupSpotlight: (() => void) | null = null;
      let cancelled = false;

      const ctx = gsap.context(() => {
        if (reducedMotion) return;

        if (subtitle) gsap.set(subtitle, { opacity: 0, y: 20 });
        if (button) {
          gsap.set(button, { opacity: 0, scale: 0.95, filter: "blur(8px)" });
        }
        if (badges) gsap.set(badges.children, { opacity: 0, y: 16 });

        void import("split-type").then(({ default: SplitType }) => {
          if (cancelled || !heading) return;

          split = new SplitType(heading, { types: "chars" });
          gsap.set(split.chars, {
            opacity: 0,
            y: 30,
            filter: "blur(10px)",
            willChange: "transform, opacity, filter",
          });

          const reveal = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 72%",
              once: true,
            },
          });

          if (split.chars) {
            reveal.to(split.chars, {
              opacity: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 1,
              stagger: 0.03,
              ease: "power3.out",
              onComplete: () => {
                if (split?.chars) {
                  gsap.set(split.chars, { clearProps: "willChange" });
                }
              },
            });
          }

          if (subtitle) {
            reveal.to(
              subtitle,
              { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
              "-=0.55",
            );
          }

          if (button) {
            reveal.to(
              button,
              {
                opacity: 1,
                scale: 1,
                filter: "blur(0px)",
                duration: 0.9,
                ease: "elastic.out(1, 0.65)",
              },
              "-=0.45",
            );
          }

          if (badges) {
            reveal.to(
              badges.children,
              {
                opacity: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: "power2.out",
              },
              "-=0.35",
            );
          }

          refreshScrollTrigger();
        });

        if (glowWrap) {
          gsap.to(glowWrap, {
            scale: 1.08,
            duration: 4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        }

        const particleEls = gsap.utils.toArray<HTMLElement>(
          ".cta-particle",
          section,
        );

        particleEls.forEach((particle, index) => {
          const config = PARTICLES[index];
          if (!config) return;

          gsap.to(particle, {
            x: config.dx,
            y: config.dy,
            duration: config.duration,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        });

        if (spotlight) {
          const rect = section.getBoundingClientRect();
          gsap.set(spotlight, {
            x: rect.width / 2,
            y: rect.height / 2,
            opacity: 0,
          });

          const xTo = gsap.quickTo(spotlight, "x", {
            duration: 0.85,
            ease: "power3.out",
          });
          const yTo = gsap.quickTo(spotlight, "y", {
            duration: 0.85,
            ease: "power3.out",
          });

          const onMove = (event: MouseEvent) => {
            const bounds = section.getBoundingClientRect();
            xTo(event.clientX - bounds.left);
            yTo(event.clientY - bounds.top);
            gsap.to(spotlight, { opacity: 1, duration: 0.4 });
          };

          const onLeave = () => {
            gsap.to(spotlight, { opacity: 0, duration: 0.5 });
          };

          section.addEventListener("mousemove", onMove);
          section.addEventListener("mouseleave", onLeave);

          cleanupSpotlight = () => {
            section.removeEventListener("mousemove", onMove);
            section.removeEventListener("mouseleave", onLeave);
          };
        }
      }, section);

      return () => {
        cancelled = true;
        cleanupSpotlight?.();
        split?.revert();
        ctx.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="cta" className={sectionClass}>
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.04] bg-[length:180px_180px]"
        style={{ backgroundImage: GRAIN_TEXTURE }}
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute top-1/2 left-1/2 z-0 h-[min(70vh,36rem)] w-[min(95vw,52rem)] -translate-x-1/2 -translate-y-1/2 blur-[48px] bg-[radial-gradient(ellipse_at_center,rgba(79,125,243,0.07)_0%,rgba(79,125,243,0.02)_48%,transparent_72%)]"
        aria-hidden="true"
      />

      <div ref={glowWrapRef} className={glowWrapClass} aria-hidden="true">
        <div className="h-full w-full blur-[24px] bg-[radial-gradient(ellipse_at_center,rgba(79,125,243,0.16)_0%,rgba(79,125,243,0.05)_42%,transparent_70%)]" />
      </div>

      <div ref={spotlightRef} className={spotlightClass} aria-hidden="true" />

      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        {PARTICLES.map((particle, index) => (
          <span
            key={index}
            className={particleClass}
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
            }}
          />
        ))}
      </div>

      <div className={cn(contentShellClass, "relative z-1 flex w-full flex-col items-center")}>
        <h2 ref={headingRef} className={headingClass}>
          Ready to meet Elio?
        </h2>

        <p
          ref={subtitleRef}
          className={cn(bodyClass, "mt-6 max-w-[26rem] text-[0.9375rem] sm:mt-7 sm:text-base")}
        >
          Your personal AI companion is always one conversation away.
        </p>

        <div ref={buttonRef} className="mt-11 sm:mt-12">
          <Button href={TELEGRAM_URL} target="_blank" rel="noreferrer" size="lg" magnetic>
            Try Elio
          </Button>
        </div>

        <div
          ref={badgesRef}
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:mt-9 sm:gap-3"
        >
          {BADGES.map((label) => (
            <Badge key={label} variant="pill">
              {label}
            </Badge>
          ))}
        </div>
      </div>
    </section>
  );
}
