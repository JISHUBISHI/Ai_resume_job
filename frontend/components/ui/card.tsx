import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, children, hover = false }: { className?: string; children: ReactNode; hover?: boolean }) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border/80 bg-card/95 text-card-foreground shadow-panel backdrop-blur transition-colors",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-primary/30 before:to-transparent",
        "relative overflow-hidden",
        hover && "card-hover",
        className
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("border-b bg-muted/20 px-5 py-4", className)}>{children}</div>;
}

export function CardContent({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("p-5", className)}>{children}</div>;
}