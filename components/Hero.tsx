"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { Button } from "@/components/Button";
import {
  ELIO_ROTATION,
  ElioBubble,
  StatusTag,
  TAG_ROTATION,
  UserBubble,
  USER_ROTATION,
} from "@/components/ChatBubble";
import {
  bodyClass,
  cn,
  contentShellClass,
  displayClass,
  labelClass,
  metaBadgeClass,
  TELEGRAM_URL,
} from "@/lib/utils";

const CHAT_START_DELAY = 1.55;
const ITEM_PAUSE = 0.5;

const SCENE_OFFSETS = [
  { user: "pr-[1%] sm:pr-[3%]", elio: "pl-[4%] sm:pl-[8%]", tag: "justify-center" },
  { user: "pr-[4%] sm:pr-[8%]", elio: "pl-[8%] sm:pl-[14%]", tag: "justify-center" },
  { user: "pr-[2%] sm:pr-[5%]", elio: "pl-[2%] sm:pl-[6%]", tag: "justify-center" },
] as const;

const SCENES = [
  {
    user: "I'm preparing for my interview next Tuesday.",
    elio: "I'll remember that.",
    tag: { text: "Saved to memory ✓", variant: "memory" as const },
    tagAfter: "elio" as const,
  },
  {
    user: "Remind me the day before.",
    elio: "Got it — reminder set.",
    tag: { text: "Reminder created ✓", variant: "reminder" as const },
    tagAfter: "user" as const,
  },
  {
    user: "What's on my plate this week?",
    elio: "2 reminders, 3 todos — want the list?",
  },
];

const floatItemClass =
  "float-item flex w-full will-change-[transform,opacity]";

function HeroChat({ startDelay = 1.6 }: { startDelay?: number }) {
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

      const getRotation = (kind: string | undefined) => {
        if (kind === "user") return USER_ROTATION;
        if (kind === "elio") return ELIO_ROTATION;
        return TAG_ROTATION;
      };

      const startFloat = (element: HTMLElement) => {
        const tween = gsap.to(element, {
          y: "+=3",
          duration: 3.4 + Math.random() * 1.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        floatTweensRef.current.push(tween);
      };

      const resetItem = (element: HTMLElement, finalRotation: number) => {
        gsap.set(element, {
          opacity: 0,
          y: 18,
          rotation: finalRotation + (finalRotation >= 0 ? 2 : -2),
        });
      };

      gsap.set(scenes, hideScene);

      const loop = gsap.timeline({ paused: true, repeat: -1, delay: startDelay });

      scenes.forEach((scene, index) => {
        const items = gsap.utils.toArray<HTMLElement>(".float-item", scene);

        if (index > 0) {
          loop.to({}, { duration: 0.35 });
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
            duration: 0.55,
            ease: "power2.out",
            onComplete: () => startFloat(item),
          });

          if (itemIndex < items.length - 1) {
            loop.to({}, { duration: ITEM_PAUSE });
          }
        });

        loop
          .to({}, { duration: 1.8 })
          .call(killFloats)
          .to(items, {
            opacity: 0,
            y: -8,
            duration: 0.3,
            ease: "power2.in",
            stagger: 0.04,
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
        className="relative h-[9.25rem] w-full overflow-hidden sm:h-[9.75rem]"
      >
        {SCENES.map((scene, i) => {
          const offsets = SCENE_OFFSETS[i];

          return (
            <div
              key={i}
              className="float-scene absolute inset-0 flex flex-col justify-start gap-1.5"
              style={{ display: "none" }}
            >
              <div
                data-kind="user"
                className={`${floatItemClass} justify-end ${offsets.user}`}
              >
                <UserBubble>{scene.user}</UserBubble>
              </div>

              {scene.tag && scene.tagAfter === "user" && (
                <div
                  data-kind="tag"
                  className={`${floatItemClass} ${offsets.tag}`}
                >
                  <StatusTag text={scene.tag.text} variant={scene.tag.variant} />
                </div>
              )}

              <div
                data-kind="elio"
                className={`${floatItemClass} justify-start ${offsets.elio}`}
              >
                <ElioBubble>{scene.elio}</ElioBubble>
              </div>

              {scene.tag && scene.tagAfter !== "user" && (
                <div
                  data-kind="tag"
                  className={`${floatItemClass} ${offsets.tag}`}
                >
                  <StatusTag text={scene.tag.text} variant={scene.tag.variant} />
                </div>
              )}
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
      className="relative flex min-h-[100svh] flex-col overflow-hidden pt-[5.25rem] sm:pt-[5.75rem]"
    >
      <div className={cn(contentShellClass, "flex flex-1 flex-col items-center justify-center px-4 text-center sm:px-6 lg:px-8")}>
        <p data-hero-enter className={labelClass}>
          Personal AI Companion
        </p>

        <h1
          ref={headlineRef}
          className={cn(displayClass, "mt-3 w-full max-w-5xl text-[clamp(2.375rem,5.5vw,4.25rem)] sm:mt-4")}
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
          className={cn(bodyClass, "mx-auto mt-4 max-w-[40rem] text-[0.9375rem] leading-relaxed sm:mt-5 sm:text-base")}
        >
          elio is a quiet companion on Telegram — someone to talk to, who
          holds onto what matters and gently follows through.
        </p>

        <div data-hero-enter className="mt-5 flex flex-col items-center sm:mt-6">
          <Button href={TELEGRAM_URL} target="_blank" rel="noreferrer">
            Try elio
          </Button>

          <p className={cn(metaBadgeClass, "mt-3 justify-center")}>
            <span>Early Access</span>
            <span>Telegram</span>
            <span>Free</span>
          </p>
        </div>
      </div>

      <div className="w-full shrink-0 pb-5 sm:pb-6">
        <div className={cn(contentShellClass, "flex justify-center px-4 sm:px-6 lg:px-8")}>
          <div className="w-full max-w-[48rem] lg:max-w-[52rem]">
            <HeroChat startDelay={CHAT_START_DELAY} />
          </div>
        </div>
      </div>
    </section>
  );
}
