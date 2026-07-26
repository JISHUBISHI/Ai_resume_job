"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { apiRequest, type ApiJob, type RankedCandidate } from "@/lib/api";
import { candidates as fallbackCandidates, jobs as fallbackJobs } from "@/lib/data";

import { Skeleton } from "@/components/ui/skeleton";

export default function JobDetailsPage() {
  const params = useParams<{ id: string }>();
  const fallback = useMemo(() => fallbackJobs.find((item) => item.id === params.id) ?? fallbackJobs[0], [params.id]);
  const [job, setJob] = useState<ApiJob | null>(null);
  const [ranked, setRanked] = useState<RankedCandidate[]>([]);
  const [message, setMessage] = useState("Failed to load live data.");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<ApiJob>(`/jobs/${params.id}`)
        .then((item) => {
          setJob(item);
          setMessage("");
        })
        .catch(() => setMessage("Failed to load live data.")),
      apiRequest<{ items: RankedCandidate[] }>(`/jobs/${params.id}/candidates/ranking`)
        .then((payload) => setRanked(payload.items))
        .catch(() => undefined)
    ]).finally(() => setLoading(false));
  }, [params.id]);

  async function updateStatus(applicationId: string, status: "shortlisted" | "needs_review") {
    const updated = await apiRequest<RankedCandidate | { status: string }>(`/applications/${applicationId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setRanked((items) => items.map((item) => item.application_id === applicationId ? { ...item, status: "status" in updated ? updated.status : status } : item));
  }

  const displayJob = {
    title: job?.title ?? fallback.title,
    department: job?.department ?? fallback.department,
    location: job?.location ?? fallback.location,
    mustHaveSkills: job?.ai_rubric.must_have_skills ?? fallback.mustHaveSkills,
    niceToHaveSkills: job?.ai_rubric.nice_to_have_skills ?? fallback.niceToHaveSkills,
    bonusSkills: job?.ai_rubric.bonus_skills ?? fallback.bonusSkills,
  };
  const fallbackRanked = [...fallbackCandidates].sort((a, b) => b.match - a.match);

  return (
    <AppShell title={loading ? "Loading Job..." : displayJob.title}>
      <div className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Job profile</h2>
              {message && <p className="mt-1 text-sm text-muted-foreground">{message}</p>}
            </div>
            {job && <Button asChild variant="outline" size="sm"><Link href={`/jobs/${job.id}/edit`}>Edit</Link></Button>}
          </CardHeader>
          <CardContent className="space-y-5">
            {loading ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">{displayJob.department} · {displayJob.location}</p>
                <section>
                  <h3 className="text-sm font-medium">Must-have skills</h3>
                  <div className="mt-2 flex flex-wrap gap-2">{displayJob.mustHaveSkills.map((skill) => <Badge key={skill} tone="success">{skill}</Badge>)}</div>
                </section>
                <section>
                  <h3 className="text-sm font-medium">Nice-to-have</h3>
                  <div className="mt-2 flex flex-wrap gap-2">{displayJob.niceToHaveSkills.map((skill) => <Badge key={skill} tone="info">{skill}</Badge>)}</div>
                </section>
                <section>
                  <h3 className="text-sm font-medium">Bonus signals</h3>
                  <div className="mt-2 flex flex-wrap gap-2">{displayJob.bonusSkills.map((skill) => <Badge key={skill}>{skill}</Badge>)}</div>
                </section>
                <section className="rounded-md border p-3 text-sm text-muted-foreground">
                  The AI rubric weighs must-have skills, experience, resume quality, nice-to-have evidence, and risk flags before recommending a next action.
                </section>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <h2 className="font-semibold">Ranked applicants</h2>
            {!loading && <Badge tone="info">{ranked.length || fallbackRanked.length} shown</Badge>}
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 w-full" />)
            ) : ranked.length ? ranked.map((candidate, index) => (
              <div key={candidate.application_id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/candidates/${candidate.candidate_id}`} className="font-medium hover:text-primary">#{index + 1} {candidate.candidate_name}</Link>
                    <p className="text-sm text-muted-foreground">{candidate.headline ?? candidate.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-semibold text-primary">{candidate.match_score}%</p>
                    <Badge tone={candidate.recommendation === "Strong Fit" ? "success" : "warning"}>{candidate.recommendation}</Badge>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {candidate.matching_skills.map((skill) => <Badge key={skill}>{skill}</Badge>)}
                  {candidate.missing_skills.map((skill) => <Badge key={skill} tone="danger">Missing {skill}</Badge>)}
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{candidate.next_action ?? "Manual recruiter review recommended."}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => updateStatus(candidate.application_id, "shortlisted")}>Shortlist</Button>
                  <Button size="sm" variant="secondary" onClick={() => updateStatus(candidate.application_id, "needs_review")}>Needs review</Button>
                </div>
              </div>
            )) : fallbackRanked.map((candidate, index) => (
              <div key={candidate.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-medium">#{index + 1} {candidate.name}</p><p className="text-sm text-muted-foreground">{candidate.role} · {candidate.location}</p></div><div className="text-right"><p className="text-2xl font-semibold text-primary">{candidate.match}%</p><Badge tone={candidate.recommendation === "Strong Fit" ? "success" : "warning"}>{candidate.recommendation}</Badge></div></div>
                <div className="mt-3 flex flex-wrap gap-2">{candidate.skills.map((skill) => <Badge key={skill}>{skill}</Badge>)}</div>
                <p className="mt-3 text-sm text-muted-foreground">{candidate.nextAction}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

