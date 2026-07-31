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

/** Telegram-style voice note - HTML/CSS only (no image) */
const VOICE_WAVEFORM = [
  4, 8, 12, 7, 14, 18, 10, 16, 20, 13, 17, 9, 15, 19, 11, 16, 8, 14, 18, 12, 7,
  13, 17, 10, 15, 9, 12, 6, 10, 14, 8, 11, 5, 9, 7, 4,
] as const;

const VOICE_PLAYED_BARS = 14;

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="ml-0.5 size-4" aria-hidden="true">
      <path fill="#8774E1" d="M8.5 5.8v12.4c0 .7.8 1.1 1.4.7l9.2-6.2c.5-.4.5-1.1 0-1.4L9.9 5.1c-.6-.4-1.4 0-1.4.7z" />
    </svg>
  );
}

function DoubleCheckIcon() {
  return (
    <svg viewBox="0 0 18 11" className="h-2.5 w-[1.1rem]" aria-hidden="true">
      <path
        fill="currentColor"
        d="M11.2 1.1 5.5 6.8 3.2 4.5l-1 1 3.3 3.3 6.7-6.7z"
      />
      <path
        fill="currentColor"
        d="M15.8 1.1 10.1 6.8 9 5.7l-1 1 2.1 2.1 6.7-6.7z"
      />
    </svg>
  );
}

function TranscribeIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-3.5" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4 10.25h5.1l-1.55-1.55.9-.9L11.5 10l-3.05 3.05-.9-.9L9.1 10.75H4v-1.5zm7.25-3.5h1.1c1.85 0 3.05 1.1 3.05 2.85 0 1.35-.7 2.25-1.85 2.65l2.15 3.35h-1.45l-2-3.1h-.1v3.1h-1.1V6.75zm1.1 1.05v2.55h.1c.9 0 1.45-.5 1.45-1.3 0-.8-.55-1.25-1.45-1.25h-.1z"
      />
    </svg>
  );
}

export function VoiceNoteBubble({
  label = "Voice message",
  time = "20:47",
}: {
  label?: string;
  time?: string;
}) {
  return (
    <div
      className={cn(
        "relative w-[min(100%,15.75rem)] select-none sm:w-[16.75rem]",
        "rounded-[18px] bg-[#8774E1] px-2.5 pb-5 pt-2.5 text-white",
        "shadow-[0_8px_24px_rgba(0,0,0,0.08)]",
      )}
      role="img"
      aria-label={label}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white">
          <PlayIcon />
        </span>

        <div className="relative min-w-0 flex-1 pr-6">
          <div className="flex h-7 items-end gap-[1.5px] sm:gap-[2px]">
            {VOICE_WAVEFORM.map((height, index) => {
              const played = index < VOICE_PLAYED_BARS;
              return (
                <span
                  key={index}
                  className={cn(
                    "w-[2px] shrink-0 rounded-full sm:w-[2.5px]",
                    played ? "bg-white" : "bg-white/35",
                  )}
                  style={{ height: `${height * 1.15}px` }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <span
        className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-md bg-white/15 text-white/90"
        aria-hidden="true"
      >
        <TranscribeIcon />
      </span>

      <span className="absolute bottom-1.5 right-2.5 flex items-center gap-1 text-[0.625rem] leading-none text-white/90">
        <span>{time}</span>
        <DoubleCheckIcon />
      </span>
    </div>
  );
}
