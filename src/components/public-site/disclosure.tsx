import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export function Disclosure({
  label,
  children,
  summaryClassName,
  variant = "inline",
}: {
  label: ReactNode;
  children: ReactNode;
  summaryClassName?: string;
  variant?: "inline" | "row";
}) {
  return (
    <details className="group">
      <summary
        className={cn(
          "flex min-h-11 cursor-pointer list-none items-center font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden",
          variant === "row"
            ? "w-full justify-between gap-4 py-4 text-lg leading-snug tracking-tight sm:text-xl"
            : "w-fit gap-2 text-sm text-primary",
          summaryClassName,
        )}
      >
        <span>{label}</span>
        <Plus aria-hidden className="size-4 shrink-0 text-primary group-open:hidden" />
        <Minus aria-hidden className="hidden size-4 shrink-0 text-primary group-open:block" />
      </summary>
      {children}
    </details>
  );
}
