"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { Button } from "@/components/Button";
import { BrandBadge } from "@/components/BrandBadge";
import {
  ELIO_ROTATION,
  ElioBubble,
  UserBubble,
  USER_ROTATION,
} from "@/components/ChatBubble";
import {
  bodyClass,
  cn,
  contentShellClass,
  displayClass,
  metaBadgeClass,
  pageXClass,
  TELEGRAM_URL,
} from "@/lib/utils";

const CHAT_START_DELAY = 1.55;
const ITEM_PAUSE = 0.55;

const SCENES = [
  {
    user: "I'm preparing for my interview next Tuesday.",
    elio: "I'll remember that.",
  },
  {
    user: "Remind me the day before.",
    elio: "Got it — reminder set.",
  },
  {
    user: "What's on my plate this week?",
    elio: "2 reminders, 3 todos — want the list?",
  },
] as const;

const SCENE_OFFSETS = [
  { user: "pr-2 sm:pr-6 md:pr-9", elio: "pl-4 sm:pl-9 md:pl-12" },
  { user: "pr-1 sm:pr-4 md:pr-6", elio: "pl-3 sm:pl-8 md:pl-12" },
  { user: "pr-1 sm:pr-3 md:pr-5", elio: "pl-2 sm:pl-7 md:pl-10" },
] as const;

const chatStageClass = cn(
  "relative mx-auto w-full max-w-[min(100%,27rem)] sm:max-w-[31rem]",
  "h-[clamp(7.25rem,24vw,7.75rem)] sm:h-[7.75rem]",
);

const floatItemClass =
  "float-item absolute inset-x-0 flex will-change-[transform,opacity]";

function HeroChat({ startDelay = 1.55 }: { startDelay?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const floatTweensRef = useRef<gsap.core.Tween[]>([]);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;

      const scenes = gsap.utils.toArray<HTMLElement>(".float-scene", stage);
      if (scenes.length === 0) return;

      const hideScene = { opacity: 0, display: "none" };

      const killFloats = () => {
        floatTweensRef.current.forEach((tween) => tween.kill());
        floatTweensRef.current = [];
      };

      const getRotation = (kind: string | undefined) =>
        kind === "user" ? USER_ROTATION : ELIO_ROTATION;

      const startFloat = (element: HTMLElement) => {
        const tween = gsap.to(element, {
          y: "+=2",
          duration: 3.8 + Math.random() * 1.2,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        floatTweensRef.current.push(tween);
      };

      const resetItem = (element: HTMLElement, finalRotation: number) => {
        gsap.set(element, {
          opacity: 0,
          y: 12,
          rotation: finalRotation + (finalRotation >= 0 ? 1.2 : -1.2),
        });
      };

      gsap.set(scenes, hideScene);

      const loop = gsap.timeline({ paused: true, repeat: -1, delay: startDelay });

      scenes.forEach((scene, index) => {
        const items = gsap.utils.toArray<HTMLElement>(".float-item", scene);

        if (index > 0) {
          loop.to({}, { duration: 0.4 });
        }

        loop.call(() => {
          killFloats();
          gsap.set(scenes, hideScene);
          gsap.set(scene, { display: "flex", opacity: 1 });
          items.forEach((item) => gsap.set(item, { display: "none" }));
        });

        items.forEach((item, itemIndex) => {
          const rotation = getRotation(item.dataset.kind);

          loop.call(() => {
            gsap.set(item, { display: "flex" });
            resetItem(item, rotation);
          });

          loop.to(item, {
            opacity: 1,
            y: 0,
            rotation,
            duration: 0.85,
            ease: "sine.out",
            onComplete: () => startFloat(item),
          });

          if (itemIndex < items.length - 1) {
            loop.to({}, { duration: ITEM_PAUSE });
          }
        });

        loop
          .to({}, { duration: 1.9 })
          .call(killFloats)
          .to(items, {
            opacity: 0,
            y: -6,
            duration: 0.55,
            ease: "sine.in",
            stagger: 0.06,
          })
          .set(scene, hideScene);
      });

      loop.play(0);

      return () => {
        killFloats();
        loop.kill();
      };
    },
    { scope: containerRef, dependencies: [startDelay] },
  );

  return (
    <div
      ref={containerRef}
      className="pointer-events-none relative mx-auto w-full"
    >
      <div
        ref={stageRef}
        className="relative h-[clamp(8.5rem,28vw,12.25rem)] w-full overflow-hidden"
      >
        {SCENES.map((scene, i) => {
          const offsets = SCENE_OFFSETS[i];

          return (
            <div
              key={i}
              className="float-scene absolute inset-0 flex items-center justify-center"
              style={{ display: "none" }}
            >
              <div className={chatStageClass}>
                <div
                  data-kind="user"
                  className={cn(floatItemClass, "top-0 justify-end", offsets.user)}
                  style={{ display: "none" }}
                >
                  <UserBubble>{scene.user}</UserBubble>
                </div>

                <div
                  data-kind="elio"
                  className={cn(
                    floatItemClass,
                    "top-[clamp(2.85rem,9vw,3.35rem)] justify-start sm:top-[3.35rem] md:top-[3.5rem]",
                    offsets.elio,
                  )}
                  style={{ display: "none" }}
                >
                  <ElioBubble>{scene.elio}</ElioBubble>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (!headlineRef.current) return;

      const words = headlineRef.current.querySelectorAll(".hero-word");

      gsap.set(words, { yPercent: 110, opacity: 0 });
      gsap.to(words, {
        yPercent: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.07,
        ease: "power3.out",
        delay: 0.3,
      });

      gsap.from("[data-hero-enter]", {
        opacity: 0,
        y: 16,
        duration: 0.75,
        stagger: 0.1,
        ease: "power2.out",
        delay: 0.55,
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-svh flex-col overflow-hidden"
    >
      <div
        className={cn(
          contentShellClass,
          pageXClass,
          "flex justify-center pt-[clamp(1.25rem,3.5vw,2.75rem)]",
        )}
      >
        <BrandBadge />
      </div>

      <div
        className={cn(
          contentShellClass,
          pageXClass,
          "flex flex-1 flex-col items-center justify-center pt-[clamp(1.75rem,5vw,4rem)] text-center",
        )}
      >
        <h1
          ref={headlineRef}
          className={cn(
            displayClass,
            "w-full max-w-6xl text-[clamp(2rem,5vw+1.25rem,4.75rem)]",
          )}
        >
          <span className="block overflow-hidden">
            <span className="hero-word inline-block">Your AI</span>
          </span>
          <span className="block overflow-hidden">
            <span className="hero-word inline-block text-[var(--text-secondary)]">
              personal companion
            </span>
          </span>
        </h1>

        <p
          data-hero-enter
          className={cn(
            bodyClass,
            "mx-auto mt-4 max-w-[min(100%,42rem)] text-[clamp(0.9375rem,1.5vw+0.8rem,1.0625rem)] leading-relaxed sm:mt-6",
          )}
        >
          elio is a quiet companion on Telegram — someone to talk to, who
          holds onto what matters and gently follows through.
        </p>

        <div data-hero-enter className="mt-5 flex w-full max-w-sm flex-col items-center sm:mt-8 sm:max-w-none">
          <Button href={TELEGRAM_URL} target="_blank" rel="noreferrer">
            Try elio
          </Button>

          <p className={cn(metaBadgeClass, "mt-4 justify-center")}>
            <span>Early Access</span>
            <span>Telegram</span>
            <span>Free</span>
          </p>
        </div>
      </div>

      <div className="w-full shrink-0 pb-5 sm:pb-8">
        <div className={cn(contentShellClass, pageXClass, "flex justify-center")}>
          <div className="w-full max-w-[min(100%,50rem)] lg:max-w-[54rem]">
            <HeroChat startDelay={CHAT_START_DELAY} />
          </div>
        </div>
      </div>
    </section>
  );
}
