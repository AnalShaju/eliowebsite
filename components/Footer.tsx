import {
  cn,
  contentShellClass,
  linkClass,
  pageXClass,
  TALLY_BUG_REPORT_URL,
  TALLY_FEEDBACK_URL,
} from "@/lib/utils";

const footerClass = cn(
  "relative overflow-hidden bg-[#DDD3B8] py-4 text-[var(--text-primary)]",
  "border-t border-[rgba(24,24,27,0.06)]",
  pageXClass,
);

const FOOTER_LINKS = [
  { label: "report a bug", href: TALLY_BUG_REPORT_URL },
  { label: "feedback", href: TALLY_FEEDBACK_URL },
] as const;

export function Footer() {
  return (
    <footer className={footerClass}>
      <div
        className={cn(
          contentShellClass,
          "flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
        )}
      >
        <span className="shrink-0 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl">
          elio
        </span>

        <nav
          aria-label="Footer"
          className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 sm:justify-end"
        >
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(linkClass, "shrink-0")}
            >
              {link.label}
            </a>
          ))}

          <span
            className="hidden h-3 w-px bg-[rgba(24,24,27,0.12)] sm:block"
            aria-hidden="true"
          />

          <a
            href="https://x.com/analshaju_"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(linkClass, "shrink-0")}
          >
            built by @analshaju →
          </a>
        </nav>
      </div>
    </footer>
  );
}
