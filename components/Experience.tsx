"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLayoutEffect, useRef, useState } from "react";
import {
  ElioBubble,
  TypingBubble,
  UserBubble,
  VoiceNoteBubble,
} from "@/components/ChatBubble";
import { prefersReducedMotion } from "@/lib/animations";
import {
  CONVERSATION_PLAYBACK_STEPS,
  getFinalConversationMessages,
  type MessageKind,
  type PlaybackStep,
} from "@/lib/memoryConversation";
import {
  bodyClass,
  cn,
  contentShellClass,
  displayClass,
  pageXClass,
} from "@/lib/utils";

const BUBBLE_ENTER_MS = 400;
const TYPING_WAIT_MS = 1100;
const TYPING_FADE_MS = 220;
const USER_EXCHANGE_PAUSE_MS = 850;
const POST_MESSAGE_PAUSE_MS = 450;
const LOOP_PAUSE_MS = 2800;

/** Fixed shell — height never changes, so the CTA below never jumps */
const chatShellClass = cn(
  "relative mt-8 box-border w-full max-w-[min(100%,27rem)] shrink-0 overflow-hidden",
  "rounded-[2rem] border-2 border-black bg-white text-left sm:mt-10 sm:rounded-[40px] sm:max-w-[31rem]",
  "h-[20rem] sm:h-[22rem]",
);

type ChatItem = {
  id: string;
  role: "user" | "elio";
  text: string;
  kind?: MessageKind;
};

function finalChatItems(): ChatItem[] {
  return getFinalConversationMessages().map((message) => ({
    id: message.id,
    role: message.role,
    text: message.text,
    kind: message.kind,
  }));
}

function wait(ms: number, signal: { cancelled: boolean }) {
  return new Promise<void>((resolve) => {
    if (signal.cancelled) {
      resolve();
      return;
    }
    const id = window.setTimeout(() => resolve(), ms);
    const check = window.setInterval(() => {
      if (signal.cancelled) {
        window.clearTimeout(id);
        window.clearInterval(check);
        resolve();
      }
    }, 50);
  });
}

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasStartedRef = useRef(false);
  const messageCountRef = useRef(0);
  const settledIdsRef = useRef(new Set<string>());
  const cancelRef = useRef({ cancelled: false });
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [pendingEnterIds, setPendingEnterIds] = useState<Set<string>>(
    new Set(),
  );
  const [showTyping, setShowTyping] = useState(false);
  const [stackVisible, setStackVisible] = useState(true);

  const scrollToBottom = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const top = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    if (prefersReducedMotion()) {
      viewport.scrollTop = top;
      return;
    }

    gsap.to(viewport, {
      scrollTop: top,
      duration: 0.32,
      ease: "power2.out",
      overwrite: true,
    });
  };

  const resetConversation = () => {
    messageCountRef.current = 0;
    settledIdsRef.current = new Set();
    setMessages([]);
    setPendingEnterIds(new Set());
    setShowTyping(false);

    const viewport = viewportRef.current;
    if (viewport) {
      gsap.killTweensOf(viewport);
      viewport.scrollTop = 0;
    }
  };

  const appendMessage = (
    step: Extract<PlaybackStep, { type: "user" | "elio" }>,
  ) => {
    const id = `chat-${messageCountRef.current}`;
    messageCountRef.current += 1;

    setMessages((current) => [
      ...current,
      {
        id,
        role: step.type,
        text: step.text,
        kind: step.type === "user" ? (step.kind ?? "text") : undefined,
      },
    ]);

    if (!prefersReducedMotion()) {
      setPendingEnterIds((current) => new Set(current).add(id));
    }

    return id;
  };

  const markSettled = (id: string) => {
    settledIdsRef.current.add(id);
    setPendingEnterIds((current) => {
      if (!current.has(id)) return current;
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  };

  useLayoutEffect(() => {
    const frame = requestAnimationFrame(() => scrollToBottom());
    return () => cancelAnimationFrame(frame);
  }, [messages.length, showTyping]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      cancelRef.current = { cancelled: false };
      const signal = cancelRef.current;

      if (prefersReducedMotion()) {
        messageCountRef.current = finalChatItems().length;
        setMessages(finalChatItems());
        setShowTyping(false);
        requestAnimationFrame(() => scrollToBottom());
        return;
      }

      const playOneCycle = async () => {
        const steps = CONVERSATION_PLAYBACK_STEPS;

        for (let i = 0; i < steps.length; i++) {
          if (signal.cancelled) return;

          const step = steps[i];

          if (step.type === "user") {
            if (i > 0) {
              await wait(USER_EXCHANGE_PAUSE_MS, signal);
              if (signal.cancelled) return;
            }

            setShowTyping(false);
            appendMessage(step);
            await wait(BUBBLE_ENTER_MS + POST_MESSAGE_PAUSE_MS, signal);
            continue;
          }

          if (step.type === "typing") {
            const reply = steps[i + 1];

            setShowTyping(true);
            await wait(TYPING_WAIT_MS - TYPING_FADE_MS, signal);
            if (signal.cancelled) return;

            setShowTyping(false);
            await wait(TYPING_FADE_MS, signal);
            if (signal.cancelled) return;

            if (reply?.type === "elio") {
              appendMessage(reply);
              await wait(BUBBLE_ENTER_MS + POST_MESSAGE_PAUSE_MS, signal);
              i += 1;
            }
          }
        }

        setShowTyping(false);
      };

      const runLoop = async () => {
        if (hasStartedRef.current || signal.cancelled) return;
        hasStartedRef.current = true;

        while (!signal.cancelled) {
          setStackVisible(true);
          resetConversation();
          await wait(80, signal);
          if (signal.cancelled) return;

          await playOneCycle();
          if (signal.cancelled) return;

          await wait(LOOP_PAUSE_MS, signal);
          if (signal.cancelled) return;

          setStackVisible(false);
          await wait(350, signal);
          if (signal.cancelled) return;
        }
      };

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            void runLoop();
            observer.disconnect();
          }
        },
        { threshold: 0.25, rootMargin: "0px 0px -5% 0px" },
      );

      observer.observe(section);

      requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const visible =
          rect.top < window.innerHeight * 0.85 &&
          rect.bottom > window.innerHeight * 0.15;
        if (visible) {
          void runLoop();
          observer.disconnect();
        }
      });

      return () => {
        signal.cancelled = true;
        observer.disconnect();
        if (viewportRef.current) gsap.killTweensOf(viewportRef.current);
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="features"
      className={cn(
        "relative bg-[#DDD3B8] pt-10 pb-12 lg:pt-14 lg:pb-16",
        pageXClass,
      )}
    >
      <div className={contentShellClass}>
        <div className="mx-auto flex w-full max-w-[min(100%,34rem)] flex-col items-center text-center">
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
            you simply keep talking. elio remembers, plans, searches, and gets
            things done — without changing apps.
          </p>

          <div className={chatShellClass} aria-label="Chat conversation demo">
            <div
              ref={viewportRef}
              className={cn(
                "chat-fade-viewport absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain",
                "text-left [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                "transition-opacity duration-300 ease-out",
                stackVisible ? "opacity-100" : "opacity-0",
              )}
            >
              <div
                className={cn(
                  "flex min-h-full w-full flex-col justify-end gap-2.5 sm:gap-3",
                  "px-4 pt-8 pb-14 sm:px-6 sm:pt-9 sm:pb-16",
                )}
                aria-live="polite"
                aria-relevant="additions"
              >
                {messages.map((message) => {
                  const shouldEnter =
                    pendingEnterIds.has(message.id) &&
                    !settledIdsRef.current.has(message.id);

                  return (
                    <div
                      key={message.id}
                      className={cn(
                        "flex w-full shrink-0",
                        message.role === "user"
                          ? "justify-end"
                          : "justify-start",
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[85%] text-left sm:max-w-[80%]",
                          shouldEnter && "chat-bubble-enter",
                        )}
                        onAnimationEnd={() => markSettled(message.id)}
                      >
                        {message.role === "user" ? (
                          message.kind === "voice" ? (
                            <VoiceNoteBubble label={message.text} />
                          ) : (
                            <UserBubble straight>{message.text}</UserBubble>
                          )
                        ) : (
                          <ElioBubble straight>{message.text}</ElioBubble>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} className="h-0 w-full shrink-0" />
              </div>
            </div>

            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-start",
                "px-4 pb-4 sm:px-6 sm:pb-5",
                "transition-opacity duration-[220ms] ease-out",
                showTyping ? "opacity-100" : "opacity-0",
              )}
              aria-hidden={!showTyping}
            >
              <TypingBubble straight />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
