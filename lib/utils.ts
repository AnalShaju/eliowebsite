export const TELEGRAM_URL = "https://t.me/";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export const pageXClass = "px-4 sm:px-6 lg:px-8";

export const contentWidthClass = cn(
  "w-[min(92%,var(--content-max))] max-w-[var(--content-max)]",
  "sm:w-[min(94%,var(--content-max))]",
);

export const contentShellClass = cn(contentWidthClass, "mx-auto");

export const labelClass =
  "text-[0.6875rem] font-medium tracking-[0.14em] uppercase text-[var(--text-tertiary)]";

export const bodyClass =
  "font-normal leading-[1.75] text-[var(--text-secondary)]";

export const displayClass =
  "font-serif font-normal tracking-[-0.02em] leading-[1.02] text-[var(--text-primary)]";

const linkBaseClass =
  "text-sm tracking-[-0.01em] text-[var(--text-secondary)] transition-colors duration-[250ms] ease-in-out hover:text-[var(--text-primary)]";

export const linkClass = cn(linkBaseClass, "font-normal");

export const metaBadgeClass = cn(
  "inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-[var(--text-tertiary)]",
  "[&>span:not(:last-child)]:after:ml-3 [&>span:not(:last-child)]:after:opacity-50 [&>span:not(:last-child)]:after:content-['·']",
);
