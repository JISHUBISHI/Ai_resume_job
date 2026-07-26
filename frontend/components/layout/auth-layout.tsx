import type { ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, Sparkles, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";

const highlights = [
  "AI resume parsing and ATS scoring",
  "Candidate ranking against job rubrics",
  "Enterprise-ready recruiting workflows",
];

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-2">
      <section className="auth-gradient relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 surface-grid opacity-30" />
        <div className="absolute inset-x-8 top-28 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        <div className="absolute inset-x-16 bottom-28 h-px bg-gradient-to-r from-transparent via-secondary/45 to-transparent" />
        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3 transition-transform duration-300 hover:translate-x-1">
            <span className="pulse-ring grid h-10 w-10 place-items-center rounded-lg bg-white/15 shadow-lg">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="flex flex-col">
              <span className="font-heading text-xl font-semibold">TalentOS</span>
              <span className="text-xs text-white/60">AI hiring workspace</span>
            </span>
          </Link>
        </div>
        <div className="relative grid max-w-xl gap-8">
          <div className="max-w-md page-enter">
            <Badge className="border-white/15 bg-white/10 text-white">Recruiting intelligence</Badge>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-tight">{title}</h1>
            <p className="mt-4 text-sm leading-7 text-white/75">{subtitle}</p>
            <ul className="mt-8 space-y-3">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-white/85">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="float-soft grid max-w-md gap-3 rounded-xl border border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-white/55">Live screening</p>
                <p className="mt-1 font-heading text-lg font-semibold">Resume match signal</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-secondary text-secondary-foreground shadow-lg shadow-secondary/20">
                <TrendingUp className="h-5 w-5" />
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              {[
                ["92%", "ATS"],
                ["18", "Skills"],
                ["4.8x", "Faster"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-lg border border-white/10 bg-white/10 px-3 py-3">
                  <p className="font-heading text-xl font-semibold">{value}</p>
                  <p className="mt-1 text-xs text-white/55">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="relative text-xs text-white/45">Secure workspace for recruiters and hiring teams.</p>
      </section>

      <section className="animated-surface flex min-h-screen flex-col bg-background">
        <div className="relative z-10 flex items-center justify-between border-b bg-background/80 px-4 py-4 backdrop-blur-xl lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="flex flex-col">
              <span className="font-heading text-base font-semibold">TalentOS</span>
              <span className="text-xs text-muted-foreground">AI hiring workspace</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 grid flex-1 place-items-center px-4 py-10 lg:px-8">
          <div className="w-full max-w-md page-enter">{children}</div>
        </div>
      </section>
    </main>
  );
}