import { MemoryFlow } from "@/components/MemoryFlow";
import {
  bodyClass,
  cn,
  contentShellClass,
  displayClass,
  pageXClass,
} from "@/lib/utils";

const sectionClass = cn("bg-[#DDD3B8] py-12 lg:py-20", pageXClass);

const gridClass =
  "grid grid-cols-1 items-center gap-10 lg:grid-cols-[45fr_55fr] lg:gap-16";

const eyebrowClass =
  "text-[0.8125rem] font-semibold tracking-normal text-[var(--text-secondary)] lowercase";

const headlineClass = cn(
  displayClass,
  "mt-4 text-[clamp(2rem,4vw+0.5rem,3.5rem)] leading-[1.12] text-[var(--text-primary)]",
);

const copyClass = cn(
  bodyClass,
  "mt-6 max-w-[26.25rem] text-[1.0625rem] leading-[1.75] text-[var(--text-secondary)]",
);

export function MemorySection() {
  return (
    <section id="memory" className={sectionClass}>
      <div className={contentShellClass}>
        <div className={gridClass}>
          <div className="text-left">
            <p className={eyebrowClass}>elio</p>
            <h2 className={headlineClass}>Your AI companion in Telegram.</h2>
            <p className={copyClass}>
              Not a task-runner. Not a roleplay companion. elio lives in your
              Telegram. Chat about anything, think out loud, set reminders, or
              search the web. The more you talk, the more it gets to know you, so
              every conversation feels familiar.
            </p>
          </div>

          <div
            className="flex min-h-48 items-center justify-center lg:min-h-80 lg:justify-end lg:pr-2"
            aria-hidden="true"
          >
            <MemoryFlow />
          </div>
        </div>
      </div>
    </section>
  );
}
