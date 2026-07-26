"use client";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function CandidateDashboardPage() {
  return <AppShell title="Candidate Dashboard"><div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]"><Card><CardHeader><h2 className="font-semibold">Resume health</h2></CardHeader><CardContent><p className="text-4xl font-semibold">88</p><p className="mt-2 text-sm text-muted-foreground">Resume score with AI suggestions and profile completion.</p><div className="mt-4 h-2 rounded bg-muted"><div className="h-full w-[88%] rounded bg-primary" /></div></CardContent></Card><Card><CardHeader><h2 className="font-semibold">Applied jobs</h2></CardHeader><CardContent className="space-y-3">{["Machine Learning Engineer", "Senior Full Stack Engineer", "Data Analyst"].map((job, index) => <div key={job} className="flex items-center justify-between rounded-md border p-3"><p className="font-medium">{job}</p><Badge tone={index === 0 ? "success" : "info"}>{index === 0 ? "Interview" : "Screened"}</Badge></div>)}</CardContent></Card></div></AppShell>;
}
