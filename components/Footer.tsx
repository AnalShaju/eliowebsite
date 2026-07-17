import {
  cn,
  contentShellClass,
  linkClass,
  pageXClass,
} from "@/lib/utils";

const footerClass = cn(
  "relative overflow-hidden bg-[#DDD3B8] py-4 text-[var(--text-primary)]",
  "border-t border-[rgba(24,24,27,0.06)]",
  pageXClass,
);

export function Footer() {
  return (
    <footer className={footerClass}>
      <div
        className={cn(
          contentShellClass,
          "flex w-full min-w-0 items-center justify-between gap-4",
        )}
      >
        <span className="shrink-0 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-xl">
          elio
        </span>

        <a
          href="https://x.com/analshaju_"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(linkClass, "shrink-0")}
        >
          built by @analshaju →
        </a>
      </div>
    </footer>
  );
}
