"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  FileUp,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import { useAuth } from "@/components/layout/auth-provider";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/candidates", label: "Candidates", icon: Users },
  { href: "/resume-upload", label: "Upload", icon: FileUp },
  { href: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { href: "/notifications", label: "Alerts", icon: Bell },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

function SidebarContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <span className="pulse-ring grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/25">
          <Sparkles className="h-4 w-4" />
        </span>
        <Link href="/dashboard" className="min-w-0" onClick={onNavigate}>
          <span className="block font-heading text-lg font-semibold tracking-normal">TalentOS</span>
          <span className="block text-xs text-white/50">AI hiring workspace</span>
        </Link>
      </div>
      <nav className="stagger-enter space-y-1 p-3">
        {nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group relative flex h-11 items-center gap-3 rounded-lg px-3 text-sm text-white/68 transition-all duration-200 hover:translate-x-1 hover:bg-white/10 hover:text-white",
                active && "shine bg-white text-slate-950 shadow-sm hover:bg-white hover:text-slate-950"
              )}
            >
              {active && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />}
              <item.icon className={cn("h-4 w-4 transition-transform duration-200 group-hover:scale-110", active && "text-primary")} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function AppShell({ children, title = "TalentOS" }: { children: ReactNode; title?: string }) {
  const pathname = usePathname();
  const { user, signedIn, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="animated-surface min-h-screen bg-background surface-grid">
      <div className="relative z-10">
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/10 bg-[linear-gradient(160deg,hsl(221_39%_10%),hsl(174_72%_13%)_54%,hsl(221_28%_8%))] text-white shadow-2xl lg:block">
          <SidebarContent pathname={pathname} />
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <aside className="relative flex h-full w-[min(85vw,20rem)] flex-col bg-[linear-gradient(160deg,hsl(221_39%_10%),hsl(174_72%_13%))] text-white shadow-2xl animate-in slide-in-from-left duration-300">
              <button
                type="button"
                aria-label="Close menu"
                className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-white/10 text-white transition-colors hover:bg-white/15"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            </aside>
          </div>
        )}

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/82 px-4 shadow-sm backdrop-blur-xl lg:px-6">
            <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
              <Menu className="h-4 w-4" />
            </Button>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">AI Recruiting Platform</p>
              <h1 className="truncate font-heading text-xl font-semibold tracking-normal">{title}</h1>
            </div>
            <div className="hidden w-full max-w-sm items-center gap-2 rounded-xl border bg-card/80 px-3 shadow-sm backdrop-blur transition-all hover:border-primary/30 hover:shadow-md md:flex">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input className="h-9 border-0 bg-transparent px-0 shadow-none hover:border-transparent hover:shadow-none focus-visible:ring-0" placeholder="Search candidates, skills, jobs" />
            </div>
            {signedIn && (
              <div className="hidden min-w-0 rounded-lg border bg-card/80 px-3 py-2 text-right text-xs shadow-sm backdrop-blur md:block">
                <p className="truncate font-medium">{user?.full_name}</p>
                <p className="capitalize text-muted-foreground">{user?.role.replace("_", " ")}</p>
              </div>
            )}
            <ThemeToggle />
            {signedIn ? (
              <Button variant="outline" size="icon" aria-label="Log out" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            ) : (
              <Button asChild variant="outline" className="hidden sm:inline-flex">
                <Link href="/login">Login</Link>
              </Button>
            )}
            <Button variant="outline" size="icon" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
          </header>
          <main className="page-enter stagger-enter mx-auto w-full max-w-7xl px-4 py-6 lg:px-6">{children}</main>
        </div>
      </div>
    </div>
  );
}