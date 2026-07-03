import { cn } from "@/lib/utils";

type BadgeProps = {
  children: React.ReactNode;
  variant?: "nav" | "pill";
  dot?: boolean;
  className?: string;
};

const navBadgeClass = cn(
  "inline-flex items-center gap-[0.3125rem] whitespace-nowrap rounded-full",
  "border border-[rgba(79,125,243,0.1)] bg-[rgba(79,125,243,0.08)]",
  "py-[0.125rem] pr-[0.4375rem] pl-[0.375rem] text-[0.5625rem] font-medium tracking-[0.025em] text-[var(--accent)]",
);

const pillBadgeClass = cn(
  "inline-flex items-center rounded-full border border-[rgba(24,24,27,0.07)] bg-[rgba(255,255,255,0.55)] px-3.5 py-[0.4375rem]",
  "text-xs font-medium tracking-[-0.01em] text-[var(--text-secondary)]",
  "shadow-[0_1px_2px_rgba(24,24,27,0.03)] backdrop-blur-[12px]",
  "transition-[transform,border-color,box-shadow] duration-300 ease-in-out",
  "hover:-translate-y-0.5 hover:border-[rgba(79,125,243,0.22)] hover:shadow-[0_4px_14px_rgba(79,125,243,0.08),0_0_0_1px_rgba(79,125,243,0.06)]",
);

export function Badge({
  children,
  variant = "nav",
  dot = false,
  className = "",
}: BadgeProps) {
  if (variant === "pill") {
    return <span className={cn(pillBadgeClass, className)}>{children}</span>;
  }

  return (
    <span className={cn(navBadgeClass, className)}>
      {dot && (
        <span
          className="size-1.5 shrink-0 rounded-full bg-[#4f7df3]"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
