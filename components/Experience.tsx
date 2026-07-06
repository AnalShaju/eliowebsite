"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import {
  ElioBubble,
  TypingBubble,
  UserBubble,
} from "@/components/ChatBubble";
import { setupAnimations } from "@/lib/animations";
import { bodyClass, cn, contentShellClass, displayClass, pageXClass } from "@/lib/utils";

type Message =
  | { type: "user"; text: string }
  | { type: "typing" }
  | { type: "elio"; text: string };

const MOMENTS: { messages: Message[] }[] = [
  {
    messages: [
      { type: "user", text: "I'm preparing for an interview next Tuesday." },
      { type: "typing" },
      { type: "elio", text: "I'll remember that." },
    ],
  },
  {
    messages: [
      { type: "user", text: "Remind me tomorrow at 8." },
      { type: "typing" },
      { type: "elio", text: "Done." },
    ],
  },
  {
    messages: [
      { type: "user", text: 'Add "Finish portfolio".' },
      { type: "typing" },
      { type: "elio", text: "Added." },
    ],
  },
  {
    messages: [
      { type: "user", text: "What's the weather tomorrow?" },
      { type: "typing" },
      { type: "elio", text: "24° and sunny." },
    ],
  },
  {
    messages: [
      { type: "user", text: "I'm feeling stressed today." },
      { type: "typing" },
      {
        type: "elio",
        text: "You'll do great. Want to practice together?",
      },
    ],
  },
];

const MOMENT_COUNT = MOMENTS.length;
const SOFT_IN = "power1.out";
const SOFT_OUT = "power1.in";

const storyBeatClass =
  "story-beat absolute inset-0 flex flex-col justify-start gap-2 will-change-[transform,opacity] sm:gap-2.5";
const storyMsgBase =
  "story-msg flex w-full will-change-[transform,opacity] opacity-100";
const storyCanvasClass = cn(
  "relative flex min-h-0 flex-1 flex-col justify-center overflow-hidden pt-[clamp(1.5rem,6vh,3rem)]",
);
const storyStageClass =
  "relative mx-auto h-[clamp(8.5rem,28vw,10.5rem)] w-full max-w-[min(100%,30rem)] sm:max-w-[32rem]";

function isTransientMessage(msg: Message) {
  return msg.type === "typing";
}

function StoryMessage({ message }: { message: Message }) {
  switch (message.type) {
    case "user":
      return <UserBubble>{message.text}</UserBubble>;
    case "typing":
      return <TypingBubble />;
    case "elio":
      return <ElioBubble>{message.text}</ElioBubble>;
  }
}

function alignFor(message: Message) {
  if (message.type === "user") return "justify-end pl-3 sm:pl-6";
  return "justify-start pr-3 sm:pr-6";
}

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const activeMomentRef = useRef(-1);
  const revealedRef = useRef<Set<number>>(new Set());
  const entranceRef = useRef<gsap.core.Timeline | null>(null);
  const startedRef = useRef(false);

  useGSAP(
    () => {
      setupAnimations();

      const section = sectionRef.current;
      const pin = pinRef.current;
      const thread = threadRef.current;
      const header = headerRef.current;
      if (!section || !pin || !thread || !header) return;

      const beats = gsap.utils.toArray<HTMLElement>(".story-beat", section);

      const hideMsg = (el: HTMLElement) => {
        gsap.killTweensOf(el);
        gsap.set(el, { opacity: 0, y: 0, x: 0, scale: 1, display: "none" });
      };

      const resetAll = () => {
        entranceRef.current?.kill();
        activeMomentRef.current = -1;
        revealedRef.current.clear();
        startedRef.current = false;
        gsap.set(header, { opacity: 1 });
        beats.forEach((beat) => {
          gsap.killTweensOf(beat);
          gsap.set(beat, { opacity: 0, y: 0, display: "none" });
          gsap.utils.toArray<HTMLElement>(".story-msg", beat).forEach(hideMsg);
        });
      };

      beats.forEach((beat) => {
        gsap.utils.toArray<HTMLElement>(".story-msg", beat).forEach(hideMsg);
      });

      const showBeatComplete = (momentIndex: number) => {
        const beat = beats[momentIndex];
        if (!beat) return;

        const items = gsap.utils.toArray<HTMLElement>(".story-msg", beat);
        const messages = MOMENTS[momentIndex].messages;

        items.forEach((item, i) => {
          gsap.killTweensOf(item);
          const msg = messages[i];
          if (isTransientMessage(msg)) {
            hideMsg(item);
          } else {
            gsap.set(item, {
              display: "flex",
              opacity: 1,
              y: 0,
              x: 0,
              scale: 1,
            });
          }
        });

        revealedRef.current.add(momentIndex);
      };

      const hideBeat = (momentIndex: number) => {
        const beat = beats[momentIndex];
        if (!beat) return;

        gsap.killTweensOf(beat);
        gsap.set(beat, { opacity: 0, y: 0 });
        gsap.utils.toArray<HTMLElement>(".story-msg", beat).forEach(hideMsg);
        revealedRef.current.delete(momentIndex);
      };

      const pauseAfter = (msg: Message | undefined) => {
        if (msg?.type === "user") return 0.28;
        if (msg?.type === "elio") return 0.3;
        return 0.26;
      };

      const playMomentEntrance = (momentIndex: number) => {
        entranceRef.current?.kill();

        const beat = beats[momentIndex];
        if (!beat) return;

        const items = gsap.utils.toArray<HTMLElement>(".story-msg", beat);
        const messages = MOMENTS[momentIndex].messages;

        items.forEach(hideMsg);

        const tl = gsap.timeline({
          onComplete: () => showBeatComplete(momentIndex),
        });
        entranceRef.current = tl;

        items.forEach((item, i) => {
          const msg = messages[i];
          const isFirstBubble = momentIndex === 0 && i === 0;

          tl.call(() => {
            gsap.set(item, { display: "flex", opacity: 0, y: isFirstBubble ? 8 : 10 });
          });

          if (msg?.type === "typing") {
            tl.to(item, { opacity: 1, y: 0, duration: 0.38, ease: SOFT_IN });
            tl.to({}, { duration: 0.62 });
            tl.to(item, { opacity: 0, y: -5, duration: 0.3, ease: SOFT_OUT });
            tl.call(() => hideMsg(item));
            if (i < items.length - 1) tl.to({}, { duration: 0.1 });
            return;
          }

          tl.to(item, {
            opacity: 1,
            y: 0,
            duration: isFirstBubble ? 0.36 : 0.48,
            ease: SOFT_IN,
          });

          if (i < items.length - 1) {
            tl.to({}, { duration: pauseAfter(msg) });
          }
        });
      };

      const goToMoment = (index: number) => {
        if (index === activeMomentRef.current) return;

        const prev = activeMomentRef.current;
        activeMomentRef.current = index;

        entranceRef.current?.kill();

        beats.forEach((beat, i) => {
          gsap.killTweensOf(beat);
          if (i === index) {
            gsap.set(beat, { display: "flex", opacity: 1, y: 0 });
          } else {
            hideBeat(i);
            gsap.set(beat, { display: "none", opacity: 0, y: 0 });
          }
        });

        gsap.set(header, { opacity: 1 });

        const jumpedForward = prev >= 0 && index > prev + 1;

        if (jumpedForward) {
          showBeatComplete(index);
        } else {
          playMomentEntrance(index);
        }
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${(MOMENT_COUNT - 1) * window.innerHeight}`,
        pin: pin,
        pinSpacing: true,
        anticipatePin: 1,
        onEnter: () => {
          if (!startedRef.current) {
            startedRef.current = true;
            goToMoment(0);
          }
        },
        onLeaveBack: () => {
          resetAll();
        },
        onUpdate: (self) => {
          if (!startedRef.current) return;
          const index = Math.min(
            MOMENT_COUNT - 1,
            Math.floor(self.progress * MOMENT_COUNT),
          );
          if (index !== activeMomentRef.current) {
            goToMoment(index);
          }
        },
      });

      const onResize = () => ScrollTrigger.refresh();
      window.addEventListener("resize", onResize);

      return () => {
        window.removeEventListener("resize", onResize);
        entranceRef.current?.kill();
        st.kill();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative"
      style={{ height: `${MOMENT_COUNT * 100}vh` }}
    >
      <div
        ref={pinRef}
        className="flex h-svh items-stretch overflow-hidden"
      >
        <div
          className={cn(
            contentShellClass,
            pageXClass,
            "flex h-full w-full flex-col justify-start pt-[clamp(3rem,10vw,4.5rem)] pb-6 sm:pb-8",
          )}
        >
          <div
            ref={headerRef}
            className="mx-auto w-full max-w-[min(100%,34rem)] shrink-0 text-center"
          >
            <h2
              className={cn(
                displayClass,
                "text-[clamp(1.875rem,3.6vw+0.85rem,2.875rem)] leading-[1.12]",
              )}
            >
              Everything happens in one conversation.
            </h2>
            <p
              className={cn(
                bodyClass,
                "mt-3 text-[clamp(1rem,1.35vw+0.85rem,1.125rem)] leading-[1.7] text-[var(--text-primary)]/75 sm:mt-4",
              )}
            >
              You simply keep talking — elio remembers, plans, searches, and
              helps without changing apps.
            </p>
          </div>

          <div className={storyCanvasClass}>
            <div ref={threadRef} className={storyStageClass}>
              {MOMENTS.map((moment, mi) => (
                <div
                  key={mi}
                  className={storyBeatClass}
                  data-moment={mi}
                  style={{ display: "none" }}
                >
                  {moment.messages.map((message, ji) => (
                    <div
                      key={ji}
                      className={cn(storyMsgBase, alignFor(message))}
                      data-type={message.type}
                      style={{ display: "none" }}
                    >
                      <StoryMessage message={message} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
