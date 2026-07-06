import { cn } from "@/lib/utils";

type BadgeProps = {
  children: React.ReactNode;
  className?: string;
};

const pillBadgeClass = cn(
  "inline-flex items-center rounded-full border border-[rgba(24,24,27,0.07)] bg-[rgba(255,255,255,0.55)] px-3 py-[0.4375rem] sm:px-3.5",
  "text-xs font-medium tracking-[-0.01em] text-[var(--text-secondary)]",
  "shadow-[0_1px_2px_rgba(24,24,27,0.03)] backdrop-blur-[12px]",
  "transition-[transform,border-color,box-shadow] duration-300 ease-in-out",
  "hover:-translate-y-0.5 hover:border-[rgba(79,125,243,0.22)] hover:shadow-[0_4px_14px_rgba(79,125,243,0.08),0_0_0_1px_rgba(79,125,243,0.06)]",
);

export function Badge({ children, className = "" }: BadgeProps) {
  return <span className={cn(pillBadgeClass, className)}>{children}</span>;
}
