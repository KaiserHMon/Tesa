import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "warning" | "danger" | "neutral";
}

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          {
            "border-transparent bg-primary text-white": variant === "default",
            "border-transparent bg-success text-white": variant === "success",
            "border-transparent bg-warning text-yellow-900":
              variant === "warning",
            "border-transparent bg-danger text-white": variant === "danger",
            "border-slate-200 bg-slate-100 text-slate-800":
              variant === "neutral",
          },
          className,
        )}
        {...props}
      />
    );
  },
);
Badge.displayName = "Badge";
