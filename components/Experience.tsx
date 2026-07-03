"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import {
  ElioBubble,
  StatusTag,
  type TagVariant,
  TypingBubble,
  UserBubble,
} from "@/components/ChatBubble";
import { setupAnimations } from "@/lib/animations";
import { bodyClass, cn, contentShellClass, displayClass } from "@/lib/utils";

type Message =
  | { type: "user"; text: string }
  | { type: "typing" }
  | { type: "elio"; text: string }
  | { type: "tag"; text: string; variant: TagVariant; pulse?: boolean };

const MOMENTS: { messages: Message[] }[] = [
  {
    messages: [
      { type: "user", text: "I'm preparing for an interview next Tuesday." },
      { type: "typing" },
      { type: "elio", text: "I'll remember that." },
      { type: "tag", text: "Saved to memory ✓", variant: "memory" },
    ],
  },
  {
    messages: [
      { type: "user", text: "Remind me tomorrow at 8." },
      { type: "typing" },
      { type: "elio", text: "Done." },
      { type: "tag", text: "Reminder scheduled ✓", variant: "reminder" },
    ],
  },
  {
    messages: [
      { type: "user", text: 'Add "Finish portfolio".' },
      { type: "tag", text: "Todo added ✓", variant: "todo" },
    ],
  },
  {
    messages: [
      { type: "user", text: "What's the weather tomorrow?" },
      { type: "tag", text: "Searching…", variant: "search", pulse: true },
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
const SHIFT_PER_MOMENT = 140;

const storyBeatClass =
  "story-beat flex flex-col gap-2 will-change-[transform,opacity] sm:gap-2.5";
const storyMsgBase =
  "story-msg flex w-full will-change-[transform,opacity] opacity-100";
const storyCanvasClass = cn(
  "relative mt-7 flex min-h-0 flex-1 items-center justify-center overflow-hidden sm:mt-8",
  "[mask-image:linear-gradient(to_bottom,transparent_0%,black_8%,black_92%,transparent_100%)]",
  "[-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_8%,black_92%,transparent_100%)]",
);

function isTransientMessage(
  msg: Message,
  messages: Message[],
  index: number,
) {
  if (msg.type === "typing") return true;
  if (
    msg.type === "tag" &&
    msg.variant === "search" &&
    messages[index + 1]?.type === "elio"
  ) {
    return true;
  }
  return false;
}

function StoryMessage({ message }: { message: Message }) {
  switch (message.type) {
    case "user":
      return <UserBubble>{message.text}</UserBubble>;
    case "typing":
      return <TypingBubble />;
    case "elio":
      return <ElioBubble>{message.text}</ElioBubble>;
    case "tag":
      return (
        <StatusTag
          text={message.text}
          variant={message.variant}
          pulse={message.pulse}
        />
      );
  }
}

function alignFor(message: Message) {
  if (message.type === "user") return "justify-end pl-6";
  if (message.type === "elio" || message.type === "typing") {
    return "justify-start pr-6";
  }
  return "justify-center";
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
        gsap.set(thread, { y: 0 });
        gsap.set(header, { opacity: 1 });
        beats.forEach((beat) => {
          gsap.killTweensOf(beat);
          gsap.set(beat, { opacity: 1, y: 0, display: "block" });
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
          if (isTransientMessage(msg, messages, i)) {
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
          const next = messages[i + 1];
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

          if (
            msg?.type === "tag" &&
            msg.variant === "search" &&
            next?.type === "elio"
          ) {
            tl.to(item, { opacity: 1, y: 0, duration: 0.42, ease: SOFT_IN });
            tl.to({}, { duration: 0.65 });
            tl.to(item, { opacity: 0, y: -4, duration: 0.3, ease: SOFT_OUT });
            tl.call(() => hideMsg(item));
            if (i < items.length - 1) tl.to({}, { duration: 0.1 });
            return;
          }

          if (msg?.type === "tag" && msg.variant === "memory") {
            tl.fromTo(
              item,
              { opacity: 0, y: 8, scale: 0.98 },
              { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: SOFT_IN },
            );
          } else if (msg?.type === "tag" && msg.variant === "reminder") {
            tl.fromTo(
              item,
              { opacity: 0, x: -6 },
              { opacity: 1, x: 0, duration: 0.45, ease: SOFT_IN },
            );
          } else {
            tl.to(item, {
              opacity: 1,
              y: 0,
              duration: isFirstBubble ? 0.36 : 0.48,
              ease: SOFT_IN,
            });
          }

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

        if (prev > index) {
          for (let m = index + 1; m <= prev; m++) {
            hideBeat(m);
          }
        }

        for (let m = 0; m < index; m++) {
          showBeatComplete(m);
        }

        const transitionDur = index === 0 ? 0.45 : 0.65;
        const jumpedForward = prev >= 0 && index > prev + 1;
        const scrollingBack = prev > index;

        beats.forEach((beat, i) => {
          gsap.killTweensOf(beat);

          if (i < index) {
            gsap.to(beat, {
              opacity: 0.42,
              y: -6 * (index - i),
              duration: transitionDur,
              ease: "power1.inOut",
            });
          } else if (i === index) {
            gsap.set(beat, { display: "block" });
            gsap.to(beat, {
              opacity: 1,
              y: 0,
              duration: transitionDur,
              ease: "power1.inOut",
            });
          } else {
            hideBeat(i);
          }
        });

        gsap.to(header, {
          opacity: Math.max(0.5, 1 - index * 0.1),
          duration: transitionDur,
          ease: "power1.inOut",
        });

        gsap.to(thread, {
          y: -index * SHIFT_PER_MOMENT,
          duration: transitionDur + 0.1,
          ease: "power1.inOut",
        });

        if (jumpedForward || scrollingBack) {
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

      return () => {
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
        <div className={cn(contentShellClass, "flex h-full w-full flex-col pt-[4.5rem] pb-7 sm:pt-20 sm:pb-8")}>
          <div
            ref={headerRef}
            className="mx-auto max-w-[34rem] shrink-0 text-center"
          >
            <h2
              className={cn(displayClass, "text-[clamp(1.875rem,3.6vw,2.625rem)] leading-[1.12]")}
            >
              Everything happens in one conversation.
            </h2>
            <p
              className={cn(bodyClass, "mt-3.5 text-[0.9375rem] leading-[1.7] text-[var(--text-secondary)] sm:mt-4 sm:text-base")}
            >
              You simply keep talking — elio remembers, plans, searches, and
              helps without changing apps.
            </p>
          </div>

          <div className={storyCanvasClass}>
            <div
              ref={threadRef}
              className="mx-auto flex w-full max-w-[30rem] flex-col items-stretch will-change-transform sm:max-w-[32rem]"
            >
              {MOMENTS.map((moment, mi) => (
                <div key={mi} className={storyBeatClass} data-moment={mi}>
                  {moment.messages.map((message, ji) => (
                    <div
                      key={ji}
                      className={`${storyMsgBase} ${alignFor(message)}`}
                      data-type={message.type}
                      style={{ display: "none" }}
                    >
                      <StoryMessage message={message} />
                    </div>
                  ))}
                  {mi < MOMENTS.length - 1 && (
                    <div
                      className="h-9 shrink-0 sm:h-11"
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
