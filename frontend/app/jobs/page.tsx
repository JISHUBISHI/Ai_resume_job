"use client";

import Link from "next/link";
import { BriefcaseBusiness, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { apiRequest, type ApiJob } from "@/lib/api";
import { jobs as fallbackJobs } from "@/lib/data";

export default function JobsPage() {
  const [jobs, setJobs] = useState<ApiJob[]>([]);
  const [message, setMessage] = useState("Failed to load live requisitions.");

  useEffect(() => {
    apiRequest<{ items: ApiJob[] }>("/jobs")
      .then((payload) => {
        setJobs(payload.items);
        setMessage(payload.items.length ? "" : "No live jobs yet. Create your first requisition.");
      })
      .catch(() => setMessage("Failed to load live requisitions."));
  }, []);

  const rows = jobs.length
    ? jobs.map((job) => ({
        id: job.id,
        title: job.title,
        department: job.department,
        location: job.location,
        status: job.status,
        applicants: job.applicants,
        matchAverage: 0,
        requiredSkills: job.required_skills,
      }))
    : fallbackJobs;
  const openJobs = useMemo(() => rows.filter((job) => job.status === "open").length, [rows]);
  const applicants = useMemo(() => rows.reduce((sum, job) => sum + job.applicants, 0), [rows]);

  return (
    <AppShell title="Jobs">
      <div className="space-y-5">
        <section className="flex flex-col justify-between gap-4 rounded-xl border bg-card/90 p-5 shadow-panel md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary"><BriefcaseBusiness className="h-5 w-5" /></span>
            <div>
              <h2 className="font-heading text-xl font-semibold tracking-normal">Requisition workspace</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Create roles, maintain screening rubrics, and jump into ranked applicants from one organized queue.</p>
              {message && <p className="mt-2 text-sm text-primary">{message}</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="success">{openJobs} open</Badge>
            <Badge tone="info">{applicants} applicants</Badge>
            <Button asChild><Link href="/jobs/new"><Plus className="h-4 w-4" /> Create job</Link></Button>
          </div>
        </section>

        <Card hover className="overflow-hidden">
          <CardHeader>
            <h2 className="font-heading font-semibold">Open requisitions</h2>
            <p className="mt-1 text-sm text-muted-foreground">A scannable view of roles, skills, applicant volume, and status.</p>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[800px] text-sm">
              <thead className="sticky top-0 z-10 bg-muted/80 text-left text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
                <tr><th className="px-5 py-3">Role</th><th className="px-5 py-3">Department</th><th className="px-5 py-3">Skills</th><th className="px-5 py-3">Applicants</th><th className="px-5 py-3">AI Avg</th><th className="px-5 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((job) => (
                  <tr key={job.id} className="table-row-soft">
                    <td className="px-5 py-4"><Link className="font-medium hover:text-primary" href={`/jobs/${job.id}`}>{job.title}</Link><p className="mt-1 text-xs text-muted-foreground">{job.location}</p></td>
                    <td className="px-5 py-4">{job.department}</td>
                    <td className="px-5 py-4"><div className="flex flex-wrap gap-1">{job.requiredSkills.slice(0, 5).map((skill) => <Badge key={skill}>{skill}</Badge>)}</div></td>
                    <td className="px-5 py-4"><span className="rounded-md bg-primary/10 px-2.5 py-1 font-semibold text-primary">{job.applicants}</span></td>
                    <td className="px-5 py-4 font-medium">{job.matchAverage ? `${job.matchAverage}%` : "-"}</td>
                    <td className="px-5 py-4"><Badge tone={job.status === "open" ? "success" : job.status === "draft" ? "warning" : "neutral"}>{job.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
