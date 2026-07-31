export const TELEGRAM_START_BTN1 = "https://t.me/heyeliobot?start=btn1";
export const TELEGRAM_START_BTN2 = "https://t.me/heyeliobot?start=btn2";

/** Tally - report a bug (opens in a new tab) */
export const TALLY_BUG_REPORT_URL = "https://tally.so/r/ZjXDd5";

/** Tally - feedback (opens in a new tab) */
export const TALLY_FEEDBACK_URL = "https://tally.so/r/1Az6J1";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export const pageXClass = "px-4 sm:px-6 lg:px-8";

export const contentWidthClass = cn(
  "w-[min(92%,var(--content-max))] max-w-[var(--content-max)]",
  "sm:w-[min(94%,var(--content-max))]",
);

export const contentShellClass = cn(contentWidthClass, "mx-auto");

export const bodyClass =
  "font-normal leading-[1.75] text-[var(--text-secondary)]";

export const displayClass =
  "font-serif font-normal tracking-[-0.02em] leading-[1.02] text-[var(--text-primary)]";

const linkBaseClass =
  "text-sm tracking-[-0.01em] text-[var(--text-secondary)] transition-colors duration-[250ms] ease-in-out hover:text-[var(--text-primary)]";

export const linkClass = cn(linkBaseClass, "font-normal");
