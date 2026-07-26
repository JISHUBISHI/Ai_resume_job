import Link from "next/link";
import { ArrowRight, CheckCircle2, FileSearch, ShieldCheck, Sparkles } from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { candidates, metrics } from "@/lib/data";

const navLinks: { href: string; label: string }[] = [
  { href: "/login", label: "Login" },
  { href: "/signup", label: "Sign Up" },
];

const features = [
  {
    icon: FileSearch,
    title: "Resume intelligence",
    body: "Extract skills, education, projects, certifications, languages, and ATS readiness.",
  },
  {
    icon: Sparkles,
    title: "Candidate ranking",
    body: "Compare every resume to job requirements and rank applicants automatically.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise controls",
    body: "Use RBAC, audit logs, normalized data, Docker, CI, and deployment-ready settings.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          <Link href="/" className="inline-flex items-center gap-3 text-white transition-transform duration-300 hover:translate-x-1">
            <span className="pulse-ring grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/25">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-heading text-lg font-semibold">TalentOS</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              <Link key={link.href} href={link.href as any} className="text-sm text-white/70 transition-colors hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="secondary" className="hidden sm:inline-flex">
              <Link href="/signup">
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b bg-[linear-gradient(120deg,rgba(15,118,110,.96),rgba(17,24,39,.9)),url('https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1800&auto=format&fit=crop')] bg-cover bg-center text-white">
        <div className="absolute inset-0 surface-grid opacity-20" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background/95 to-transparent" />
        <div className="relative mx-auto grid min-h-[82vh] max-w-7xl content-center gap-8 px-4 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-6">
          <div className="max-w-2xl page-enter">
            <Badge className="border-white/15 bg-white/10 text-white">AI-native recruiting operations</Badge>
            <h1 className="mt-5 font-heading text-4xl font-semibold tracking-normal sm:text-5xl lg:text-6xl">TalentOS</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/85">
              Screen resumes, rank applicants, generate structured interview plans, and manage the full hiring funnel from one responsive platform.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="secondary">
                <Link href="/signup">
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20">
                <Link href="/login">Login</Link>
              </Button>
            </div>
            <ul className="mt-8 space-y-2 text-sm text-white/80">
              {["AI resume parsing", "Smart candidate ranking", "Recruiter-ready dashboards"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="float-soft glass-panel rounded-xl p-4 page-enter">
            <div className="grid gap-3 sm:grid-cols-3">
              {metrics.slice(0, 3).map((metric) => (
                <div key={metric.label} className="shine card-hover rounded-lg bg-white p-4 text-slate-950">
                  <p className="text-xs text-slate-500">{metric.label}</p>
                  <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 overflow-hidden rounded-lg bg-white text-slate-950 shadow-xl">
              <div className="border-b px-4 py-3 text-sm font-semibold">AI ranking queue</div>
              {candidates.slice(0, 3).map((candidate) => (
                <div key={candidate.id} className="flex items-center justify-between border-b px-4 py-3 transition-colors hover:bg-teal-50 last:border-b-0">
                  <div>
                    <p className="text-sm font-medium">{candidate.name}</p>
                    <p className="text-xs text-slate-500">{candidate.skills.join(" / ")}</p>
                  </div>
                  <span className="text-sm font-semibold text-teal-700">{candidate.match}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="stagger-enter mx-auto grid max-w-7xl gap-4 px-4 py-12 md:grid-cols-3 lg:px-6">
        {features.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card-hover rounded-xl border bg-card/95 p-6 shadow-panel backdrop-blur">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </span>
            <h2 className="mt-4 font-heading font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t bg-card/50">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-6">
          <div>
            <p className="font-heading font-semibold">TalentOS</p>
            <p className="mt-1 text-sm text-muted-foreground">AI resume screening and recruiting operations.</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <Link href="/login" className="hover:text-primary">
              Login
            </Link>
            <Link href="/signup" className="hover:text-primary">
              Sign Up
            </Link>
          </div>
          <p className="text-xs text-muted-foreground">Copyright {new Date().getFullYear()} TalentOS. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}