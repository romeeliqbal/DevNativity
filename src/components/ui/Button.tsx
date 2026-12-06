"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      icon,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const base =
      "inline-flex items-center justify-center gap-2 font-medium transition-colors rounded-md select-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-secondary)] active:opacity-95 shadow-[var(--shadow-xs)]",
      secondary:
        "bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--border-neutral)] border border-[var(--border-neutral)]",
      outline:
        "bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-neutral)] hover:bg-[var(--bg-tinted)] hover:border-[var(--border-purple)]",
      ghost:
        "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]",
      danger:
        "bg-[var(--status-error)] text-white hover:opacity-90",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-2.5 text-xs",
      md: "h-9 px-3.5 text-[13px]",
      lg: "h-10 px-4 text-sm",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : icon ? (
          <span className="inline-flex shrink-0" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
