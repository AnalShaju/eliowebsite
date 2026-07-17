import { cn } from "@/lib/utils";

export const USER_ROTATION = -1;
export const ELIO_ROTATION = 1;

const bubbleBaseClass =
  "w-fit max-w-full px-3.5 py-2.5 text-left text-[0.875rem] leading-[1.45] shadow-[0_8px_24px_rgba(0,0,0,0.08)] sm:px-4 sm:py-[11px] sm:text-[0.9375rem]";

const userBubbleClass = cn(
  bubbleBaseClass,
  "rounded-[22px_22px_7px_22px] bg-[var(--accent)] text-white",
);

const userBubbleStraightClass = cn(
  bubbleBaseClass,
  "rotate-0 rounded-[22px] bg-[var(--accent)] text-left text-white",
);

const elioBubbleClass = cn(
  bubbleBaseClass,
  "rounded-[22px_22px_22px_7px] border border-[var(--line)] bg-[var(--surface)] text-[var(--text-primary)]",
);

const elioBubbleStraightClass = cn(
  bubbleBaseClass,
  "rotate-0 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] text-left text-[var(--text-primary)]",
);

export function UserBubble({
  children,
  straight = false,
}: {
  children: string;
  straight?: boolean;
}) {
  return <p className={straight ? userBubbleStraightClass : userBubbleClass}>{children}</p>;
}

export function ElioBubble({
  children,
  straight = false,
}: {
  children: string;
  straight?: boolean;
}) {
  return <p className={straight ? elioBubbleStraightClass : elioBubbleClass}>{children}</p>;
}

export function TypingBubble({ straight = false }: { straight?: boolean }) {
  return (
    <div
      className={cn(
        straight ? elioBubbleStraightClass : elioBubbleClass,
        "inline-flex min-w-[3.75rem] items-center gap-[5px] px-[18px] py-3.5",
      )}
      aria-label="elio is typing"
    >
      <span className="size-1.5 animate-[typing-bounce_0.9s_ease-in-out_infinite] rounded-full bg-[var(--text-tertiary)]" />
      <span className="size-1.5 animate-[typing-bounce_0.9s_ease-in-out_infinite] rounded-full bg-[var(--text-tertiary)] [animation-delay:0.2s]" />
      <span className="size-1.5 animate-[typing-bounce_0.9s_ease-in-out_infinite] rounded-full bg-[var(--text-tertiary)] [animation-delay:0.4s]" />
    </div>
  );
}
