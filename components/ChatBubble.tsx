import { cn } from "@/lib/utils";

export type TagVariant = "memory" | "reminder" | "todo" | "search";

export const USER_ROTATION = -1;
export const ELIO_ROTATION = 1;
export const TAG_ROTATION = 0.5;

const bubbleBaseClass =
  "w-fit max-w-full px-4 py-[11px] text-[0.9375rem] leading-[1.45] shadow-[0_8px_24px_rgba(0,0,0,0.08)] sm:max-w-[min(100%,24rem)]";

const userBubbleClass = cn(
  bubbleBaseClass,
  "rounded-[22px_22px_7px_22px] bg-[var(--text-primary)] text-[var(--bg)]",
);

const elioBubbleClass = cn(
  bubbleBaseClass,
  "rounded-[22px_22px_22px_7px] border border-[var(--line)] bg-[var(--surface)] text-[var(--text-primary)]",
);

const tagBaseClass =
  "inline-flex items-center rounded-full px-[0.8rem] py-[0.4rem] text-[0.6875rem] font-medium tracking-[0.02em] shadow-[0_8px_24px_rgba(0,0,0,0.08)]";

const tagVariantClass: Record<TagVariant, string> = {
  memory: "bg-[var(--memory-soft)] text-[var(--memory)]",
  reminder: "bg-[var(--reminder-soft)] text-[var(--reminder)]",
  todo: "bg-[rgba(92,83,72,0.1)] text-[#5c5348]",
  search:
    "border border-[rgba(79,125,243,0.14)] bg-[rgba(79,125,243,0.1)] text-[var(--accent)]",
};

export function UserBubble({ children }: { children: string }) {
  return <p className={userBubbleClass}>{children}</p>;
}

export function ElioBubble({ children }: { children: string }) {
  return <p className={elioBubbleClass}>{children}</p>;
}

export function TypingBubble() {
  return (
    <div
      className={cn(
        elioBubbleClass,
        "inline-flex min-w-[3.75rem] items-center gap-[5px] px-[18px] py-3.5",
      )}
      aria-label="elio is typing"
    >
      <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_infinite] rounded-full bg-[var(--text-tertiary)]" />
      <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_infinite] rounded-full bg-[var(--text-tertiary)] [animation-delay:0.15s]" />
      <span className="size-1.5 animate-[typing-bounce_1.2s_ease-in-out_infinite] rounded-full bg-[var(--text-tertiary)] [animation-delay:0.3s]" />
    </div>
  );
}

export function StatusTag({
  text,
  variant,
  pulse,
}: {
  text: string;
  variant: TagVariant;
  pulse?: boolean;
}) {
  return (
    <span
      className={cn(
        tagBaseClass,
        tagVariantClass[variant],
        pulse && "animate-[tag-pulse_1.4s_ease-in-out_infinite]",
      )}
    >
      {text}
    </span>
  );
}
