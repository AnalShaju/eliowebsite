import { bodyClass, cn, contentShellClass, displayClass, pageXClass } from "@/lib/utils";

const sectionClass = cn(
  "bg-[var(--bg)] py-12 lg:py-20",
  pageXClass,
);

const gridClass =
  "grid grid-cols-1 items-start gap-6 lg:grid-cols-[45fr_55fr] lg:gap-12";

const eyebrowClass =
  "text-[0.8125rem] font-semibold uppercase tracking-normal text-[var(--text-secondary)]";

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
            <p className={eyebrowClass}>ELIO</p>
            <h2 className={headlineClass}>An AI that remembers you.</h2>
            <p className={copyClass}>
              Not a task-runner. Not a roleplay companion. A quiet presence that
              holds context over time — so every conversation builds on the last
              one instead of starting fresh.
            </p>
          </div>

          {/* GSAP animation mount point — leave empty */}
          <div
            id="memory-animation"
            className="memory-animation-slot min-h-48 lg:min-h-80"
            data-gsap-mount="memory-animation"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
