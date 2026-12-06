import React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "neutral"
  | "brand"
  | "success"
  | "warning"
  | "error"
  | "info";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

export function Badge({
  variant = "neutral",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const styles: Record<BadgeVariant, string> = {
    neutral:
      "bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-neutral)]",
    brand:
      "bg-[var(--bg-tinted)] text-[var(--brand-accent-text)] border-[var(--border-purple)]",
    success:
      "bg-[var(--status-success-bg)] text-[var(--status-success)] border-transparent",
    warning:
      "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-transparent",
    error:
      "bg-[var(--status-error-bg)] text-[var(--status-error)] border-transparent",
    info:
      "bg-[var(--status-info-bg)] text-[var(--status-info)] border-transparent",
  };

  const dotColors: Record<BadgeVariant, string> = {
    neutral: "bg-[var(--text-muted)]",
    brand: "bg-[var(--brand-muted)]",
    success: "bg-[var(--status-success)]",
    warning: "bg-[var(--status-warning)]",
    error: "bg-[var(--status-error)]",
    info: "bg-[var(--status-info)]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium border leading-tight whitespace-nowrap",
        styles[variant],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotColors[variant])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
