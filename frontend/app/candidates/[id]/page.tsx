"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { apiRequest, type ApiCandidate } from "@/lib/api";
import { candidates as fallbackCandidates } from "@/lib/data";

export default function CandidateDetailsPage() {
  const params = useParams<{ id: string }>();
  const fallback = useMemo(() => fallbackCandidates.find((item) => item.id === params.id) ?? fallbackCandidates[0], [params.id]);
  const [candidate, setCandidate] = useState<ApiCandidate | null>(null);
  const [message, setMessage] = useState("Failed to load live profile.");

  useEffect(() => {
    apiRequest<ApiCandidate>(`/candidates/${params.id}`)
      .then((item) => {
        setCandidate(item);
        setMessage("");
      })
      .catch(() => setMessage("Failed to load live profile."));
  }, [params.id]);

  const name = candidate?.full_name ?? fallback.name;
  const role = candidate?.headline ?? fallback.role;
  const location = candidate?.location ?? fallback.location;
  const skills = candidate?.skills ?? fallback.skills;
  const score = candidate?.profile_completion ?? fallback.score;
  const match = candidate?.profile_completion ?? fallback.match;

  return <AppShell title={name}><div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]"><Card><CardHeader><h2 className="font-semibold">Profile</h2>{message && <p className="mt-1 text-sm text-muted-foreground">{message}</p>}</CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">{role} · {location}</p><div className="flex flex-wrap gap-2">{skills.map((skill) => <Badge key={skill}>{skill}</Badge>)}</div><div className="grid grid-cols-2 gap-3"><div className="rounded-md border p-3"><p className="text-xs text-muted-foreground">ATS score</p><p className="text-2xl font-semibold">{score}</p></div><div className="rounded-md border p-3"><p className="text-xs text-muted-foreground">Job match</p><p className="text-2xl font-semibold">{match}%</p></div></div></CardContent></Card><Card><CardHeader><h2 className="font-semibold">AI screening</h2></CardHeader><CardContent className="space-y-4"><section><h3 className="text-sm font-medium">Summary</h3><p className="mt-1 text-sm text-muted-foreground">{candidate ? "Profile data loaded from the candidate repository. Upload this resume to a job to generate detailed AI evidence." : "Strong evidence of role-aligned delivery, clear project ownership, and measurable outcomes. Recommended for structured interview."}</p></section><section><h3 className="text-sm font-medium">Interview questions</h3><ul className="mt-2 space-y-2 text-sm text-muted-foreground"><li>Describe a recent project using {skills[0] ?? "your strongest skill"}.</li><li>What trade-offs did you make in your most relevant work?</li><li>How would you approach the first 90 days in this role?</li></ul></section></CardContent></Card></div></AppShell>;
}
