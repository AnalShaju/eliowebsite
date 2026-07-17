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
  pageXClass,
  TELEGRAM_START_BTN1,
} from "@/lib/utils";

const CHAT_START_DELAY = 1.55;
const ITEM_PAUSE = 0.55;

const heroGlowClass =
  "pointer-events-none absolute left-1/2 top-[46%] z-0 h-[min(100vh,52rem)] w-[min(140vw,64rem)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_85%_75%_at_50%_50%,rgba(79,125,243,0.09)_0%,rgba(79,125,243,0.06)_32%,rgba(79,125,243,0.025)_52%,transparent_68%)] blur-[140px]";

const SCENES = [
  {
    user: "interview's next tuesday, kinda nervous",
    elio: "haha you never actually told me, what's the role",
  },
  {
    user: "what did i tell you about tuesday?",
    elio: "you mentioned you've got an interview that tuesday and you're feeling nervous about it",
  },
  {
    user: "remind me to prep for it sunday evening",
    elio: "got it, prep for interview sunday, what time works",
  },
] as const;

const chatStageClass =
  "relative mx-auto h-full w-full max-w-[min(100%,22rem)] sm:max-w-[min(100%,31rem)]";

const floatItemClass =
  "float-item absolute inset-x-0 flex px-3 sm:px-5 md:px-6 will-change-[transform,opacity]";

const bubbleWrapClass = "max-w-[78%] sm:max-w-[min(100%,22rem)]";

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

      const getRotation = (kind: string | undefined) => {
        const narrow =
          typeof window !== "undefined" && window.innerWidth < 640;
        if (narrow) return 0;
        return kind === "user" ? USER_ROTATION : ELIO_ROTATION;
      };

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

      const loop = gsap.timeline({
        paused: true,
        repeat: -1,
        delay: startDelay,
      });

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
      className="pointer-events-none relative mx-auto mt-8 w-full min-w-0 max-w-full overflow-x-clip sm:mt-12 md:mt-14 [&_p]:leading-normal"
    >
      <div
        ref={stageRef}
        className="relative mx-auto h-[13rem] w-full min-w-0 max-w-full overflow-hidden sm:h-[clamp(10rem,28vw,13rem)]"
      >
        {SCENES.map((scene, i) => (
          <div
            key={i}
            className="float-scene absolute inset-0 flex items-center justify-center"
            style={{ display: "none" }}
          >
            <div className={chatStageClass}>
              <div
                data-kind="user"
                className={cn(floatItemClass, "top-0 justify-end")}
                style={{ display: "none" }}
              >
                <div className={bubbleWrapClass}>
                  <UserBubble>{scene.user}</UserBubble>
                </div>
              </div>

              <div
                data-kind="elio"
                className={cn(
                  floatItemClass,
                  "top-[5.75rem] justify-start sm:top-[3.85rem]",
                )}
                style={{ display: "none" }}
              >
                <div className={bubbleWrapClass}>
                  <ElioBubble>{scene.elio}</ElioBubble>
                </div>
              </div>
            </div>
          </div>
        ))}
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
      className="relative isolate flex min-h-0 flex-col overflow-x-clip bg-[#DDD3B8] md:min-h-svh"
    >
      <div className={heroGlowClass} aria-hidden="true" />

      <div
        className={cn(
          contentShellClass,
          pageXClass,
          "relative z-10 flex justify-center pt-[clamp(1rem,3vw,2.75rem)]",
        )}
      >
        <BrandBadge />
      </div>

      <div
        className={cn(
          contentShellClass,
          pageXClass,
          "relative z-10 flex w-full flex-1 flex-col items-center justify-center",
          "pt-[clamp(1.5rem,4.5vw,4rem)] pb-2 text-center",
        )}
      >
        <p
          data-hero-enter
          className={cn(
            "mb-3 inline-flex max-w-full items-center rounded-full px-3 py-1 sm:mb-4",
            "bg-[rgba(24,24,27,0.06)] text-xs font-medium tracking-[-0.01em]",
            "text-[var(--text-secondary)]",
          )}
        >
          Beta, live on Telegram
        </p>

        <h1
          ref={headlineRef}
          className={cn(
            displayClass,
            "mx-auto w-full max-w-full text-balance text-center",
            "sm:max-w-[min(90vw,38rem)]",
            "lg:max-w-[min(90vw,42rem)]",
            "text-[clamp(2.375rem,8vw+0.85rem,4.25rem)] leading-[1.08]",
          )}
        >
          <span className="inline-block max-w-full overflow-hidden">
            <span className="hero-word inline-block">your personal</span>{" "}
            <span className="hero-word inline-block text-[var(--text-secondary)]">
              ai companion
            </span>
          </span>
        </h1>

        <p
          data-hero-enter
          className={cn(
            bodyClass,
            "mx-auto mt-4 w-full max-w-[min(100%,36rem)] px-1",
            "text-[clamp(0.9375rem,1.5vw+0.8rem,1.0625rem)] leading-relaxed sm:mt-7 sm:px-0",
          )}
        >
          elio lives in your Telegram. Just talk naturally. Set reminders, search
          the web, and pick up every conversation right where you left off.
        </p>

        <div
          data-hero-enter
          className="mt-5 flex w-full max-w-full flex-col items-center px-2 sm:mt-8 sm:max-w-none sm:px-0"
        >
          <Button
            href={TELEGRAM_START_BTN1}
            target="_blank"
            rel="noopener noreferrer"
            size="lg"
          >
            Try elio
          </Button>
        </div>
      </div>

      <div className="relative z-10 w-full min-w-0 shrink-0 overflow-x-clip pb-6 sm:pb-8">
        <div
          className={cn(
            contentShellClass,
            pageXClass,
            "flex w-full min-w-0 justify-center",
          )}
        >
          <div className="w-full min-w-0 max-w-[min(100%,36rem)] sm:max-w-[min(100%,50rem)] lg:max-w-[54rem]">
            <HeroChat startDelay={CHAT_START_DELAY} />
          </div>
        </div>
      </div>
    </section>
  );
}
