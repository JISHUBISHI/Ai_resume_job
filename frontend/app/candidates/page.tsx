"use client";

import Link from "next/link";
import { Search, Users } from "lucide-react";
import { useEffect, useState } from "react";

import { CandidateTable, type CandidateTableRow } from "@/components/dashboard/candidate-table";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest, type ApiCandidate } from "@/lib/api";

function toRows(items: ApiCandidate[]): CandidateTableRow[] {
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

export default function CandidatesPage() {
  const [rows, setRows] = useState<CandidateTableRow[] | undefined>();
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("Failed to load live profiles.");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      apiRequest<{ items: ApiCandidate[] }>(`/candidates?page_size=50${query ? `&query=${encodeURIComponent(query)}` : ""}`)
        .then((payload) => {
          setRows(toRows(payload.items));
          setMessage(payload.items.length ? "" : "No candidates matched that search.");
        })
        .catch(() => setMessage("Failed to load live profiles."));
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  return (
    <AppShell title="Candidates">
      <div className="space-y-5">
        <section className="rounded-xl border bg-card/90 p-5 shadow-panel">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary"><Users className="h-5 w-5" /></span>
              <div>
                <h2 className="font-heading text-xl font-semibold tracking-normal">Candidate pipeline</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Search profiles and review AI-ready candidate records with skills, scores, and source context.</p>
                {message && <p className="mt-2 text-sm text-primary">{message}</p>}
              </div>
            </div>
            <Badge tone="info">{rows?.length ?? 4} visible</Badge>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or email" /></div>
            <Input placeholder="Skill" />
            <Input placeholder="Experience" />
            <Input placeholder="Location" />
          </div>
        </section>
        <Link href="/candidates/cand-1" className="sr-only">Candidate detail</Link>
        <CandidateTable rows={rows} />
      </div>
    </AppShell>
  );
}
