"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, FileUp, Sparkles } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ApplicationsChart, FunnelChart, MonthlyHiringChart } from "@/components/dashboard/charts";
import { CandidateTable, type CandidateTableRow } from "@/components/dashboard/candidate-table";
import { MetricGrid } from "@/components/dashboard/metric-grid";
import { apiRequest, type AnalyticsDashboard, type ApiCandidate, type ApiJob } from "@/lib/api";
import { jobs as fallbackJobs, metrics, notifications } from "@/lib/data";

function candidateRows(items: ApiCandidate[]): CandidateTableRow[] {
  return items.map((candidate) => ({
    id: candidate.id,
    name: candidate.full_name,
    role: candidate.headline ?? `${candidate.years_experience} yrs experience`,
    location: candidate.location ?? "Remote",
    score: candidate.profile_completion,
    match: candidate.profile_completion,
    status: "Profile",
    skills: candidate.skills,
    source: candidate.email,
  }));
}

import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<AnalyticsDashboard | null>(null);
  const [jobs, setJobs] = useState<ApiJob[]>([]);
  const [candidates, setCandidates] = useState<ApiCandidate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<AnalyticsDashboard>("/analytics/dashboard").then(setAnalytics).catch(() => undefined),
      apiRequest<{ items: ApiJob[] }>("/jobs?page_size=3").then((payload) => setJobs(payload.items)).catch(() => undefined),
      apiRequest<{ items: ApiCandidate[] }>("/candidates?page_size=6").then((payload) => setCandidates(payload.items)).catch(() => undefined),
    ]).finally(() => setLoading(false));
  }, []);

  const funnel = analytics?.hiring_funnel.map((item) => ({ name: item.name, value: item.count }));
  const applications = analytics?.applications_per_job.map((item) => ({ name: String(item.name ?? item.title ?? "Job"), applications: Number(item.applications ?? item.count ?? 0) }));
  const monthly = analytics?.monthly_hiring.map((item) => ({ month: String(item.month), hired: Number(item.hired ?? 0), rejected: Number(item.rejected ?? 0) }));
  const liveJobs = useMemo(() => jobs.map((job) => ({ id: job.id, title: job.title, department: job.department, location: job.location, applicants: job.applicants })), [jobs]);

  return (
    <AppShell title="Recruiter Dashboard">
      <div className="space-y-5">
        <section className="animated-surface overflow-hidden rounded-xl border border-white/10 bg-[linear-gradient(135deg,hsl(174_72%_18%),hsl(221_39%_12%)_58%,hsl(27_92%_24%))] text-white shadow-panel">
          <div className="relative z-10 grid gap-6 p-5 lg:grid-cols-[1.2fr_.8fr] lg:p-6">
            <div className="max-w-2xl">
              <Badge className="border-white/15 bg-white/10 text-white">AI recruiting command center</Badge>
              <h2 className="mt-5 font-heading text-2xl font-semibold tracking-normal sm:text-3xl">Prioritize the right candidates faster.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Track funnel health, inspect ranked applicants, and move from resume upload to structured review without leaving the workspace.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild variant="secondary"><Link href="/resume-upload"><FileUp className="h-4 w-4" /> Upload resume</Link></Button>
                <Button asChild variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/15"><Link href="/jobs">View jobs <ArrowRight className="h-4 w-4" /></Link></Button>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {["Screen", "Rank", "Review"].map((label, index) => (
                <div key={label} className="shine rounded-lg border border-white/10 bg-white/10 p-4 transition-all hover:-translate-y-0.5 hover:bg-white/15 hover:shadow-lg">
                  <div className="flex items-center justify-between gap-3"><p className="text-sm font-medium">{label}</p><Sparkles className="h-4 w-4 text-secondary" /></div>
                  <p className="mt-2 text-xs leading-5 text-white/60">{["Parse resumes and score ATS readiness.", "Compare candidates to live job rubrics.", "Turn evidence into recruiter actions."][index]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
          </div>
        ) : (
          <MetricGrid metrics={analytics?.metrics ?? metrics} />
        )}
        
        <div className="grid gap-5 xl:grid-cols-3">
          <Card hover><CardHeader><h2 className="font-heading font-semibold">Hiring Funnel</h2><p className="mt-1 text-sm text-muted-foreground">Stage volume across active openings.</p></CardHeader><CardContent>{loading ? <Skeleton className="h-64 w-full" /> : <FunnelChart data={funnel} />}</CardContent></Card>
          <Card hover><CardHeader><h2 className="font-heading font-semibold">Applications per Job</h2><p className="mt-1 text-sm text-muted-foreground">Open requisition workload.</p></CardHeader><CardContent>{loading ? <Skeleton className="h-64 w-full" /> : <ApplicationsChart data={applications} />}</CardContent></Card>
          <Card hover><CardHeader><h2 className="font-heading font-semibold">Monthly Hiring</h2><p className="mt-1 text-sm text-muted-foreground">Hiring and rejection trend.</p></CardHeader><CardContent>{loading ? <Skeleton className="h-64 w-full" /> : <MonthlyHiringChart data={monthly} />}</CardContent></Card>
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.5fr_.8fr]">
          <div className="space-y-4">
            {loading ? <Skeleton className="h-96 w-full" /> : <CandidateTable rows={candidates.length ? candidateRows(candidates) : undefined} />}
          </div>
          <Card hover><CardHeader><h2 className="font-heading font-semibold">Recent Jobs</h2><p className="mt-1 text-sm text-muted-foreground">Fast access to active hiring lanes.</p></CardHeader><CardContent className="space-y-3">{loading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />) : (liveJobs.length ? liveJobs : fallbackJobs.slice(0,3)).map((job) => <Link href={`/jobs/${job.id}`} key={job.id} className="block rounded-md border bg-background/60 p-4 transition-colors hover:border-primary/40 hover:bg-primary/5"><div className="flex items-center justify-between gap-3"><div><p className="font-medium">{job.title}</p><p className="mt-1 text-sm text-muted-foreground">{job.department} / {job.location}</p></div><span className="rounded-md bg-primary/10 px-2.5 py-1 text-sm font-semibold text-primary">{job.applicants}</span></div></Link>)}</CardContent></Card>
        </div>
        <Card hover><CardHeader><h2 className="font-heading font-semibold">Notifications</h2><p className="mt-1 text-sm text-muted-foreground">Recent activity that needs recruiter attention.</p></CardHeader><CardContent className="grid gap-3 md:grid-cols-3">{notifications.map((item) => <div key={item.title} className="rounded-md border bg-background/60 p-4"><p className="font-medium">{item.title}</p><p className="mt-1 text-sm text-muted-foreground">{item.body}</p><p className="mt-3 text-xs font-medium text-primary">{item.time} ago</p></div>)}</CardContent></Card>
      </div>
    </AppShell>
  );
}
