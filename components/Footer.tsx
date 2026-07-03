import { cn, contentShellClass, labelClass, linkClass, TELEGRAM_URL } from "@/lib/utils";

const footerClass = cn(
  "relative overflow-hidden bg-[#f3f2ee] px-5 pt-[clamp(2.5rem,5vw,3.5rem)] pb-[clamp(1.25rem,3vw,1.75rem)] text-[var(--text-primary)]",
  "border-t border-[rgba(24,24,27,0.06)] sm:px-6",
);

const watermarkClass = cn(
  "pointer-events-none absolute inset-0 z-0 m-0 flex select-none items-center justify-center whitespace-nowrap",
  "text-[clamp(7rem,24vw,16rem)] font-semibold leading-none tracking-[-0.045em] text-[var(--text-primary)] opacity-[0.03]",
);

const descClass = "text-[0.8125rem] leading-[1.6] tracking-[-0.005em]";

export function Footer() {
  return (
    <footer className={footerClass}>
      <p className={watermarkClass} aria-hidden="true">
        elio
      </p>

      <div className={cn(contentShellClass, "relative z-1 flex w-full flex-col gap-6")}>
        <div className="flex w-full items-start justify-between gap-[clamp(4rem,12vw,9rem)] max-sm:flex-col max-sm:items-start max-sm:gap-7">
          <div className="flex flex-col items-start gap-2.5 text-left">
            <span className="text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              elio
            </span>
            <p className={cn(labelClass, "mt-0.5")}>Personal AI Companion</p>
            <p className={cn(descClass, "mt-1.5 text-[var(--text-secondary)]")}>
              Your personal AI companion.
            </p>
            <p className={cn(descClass, "mt-0.5 text-[var(--text-tertiary)]")}>
              Currently in Early Access.
            </p>
          </div>

          <div className="flex items-start justify-end pt-1 text-right max-sm:justify-start max-sm:pt-0 max-sm:text-left">
            <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className={linkClass}>
              Telegram →
            </a>
          </div>
        </div>

        <p className="text-xs font-normal tracking-[0.005em] text-[var(--text-tertiary)]">
          © 2026 Elio
        </p>
      </div>
    </footer>
  );
}
