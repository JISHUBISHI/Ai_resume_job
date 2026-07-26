import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { candidates as fallbackCandidates } from "@/lib/data";

export type CandidateTableRow = {
  id: string;
  name: string;
  role: string;
  location: string;
  score: number;
  match: number;
  status: string;
  skills: string[];
  source: string;
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function CandidateTable({ rows }: { rows?: CandidateTableRow[] }) {
  const items = rows ?? fallbackCandidates;

  return (
    <Card hover className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-semibold">Latest Applicants</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ranked by profile strength and screening readiness.</p>
        </div>
        <Badge tone="info">{items.length} profiles</Badge>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="sticky top-0 z-10 bg-muted/80 text-left text-xs uppercase tracking-wide text-muted-foreground backdrop-blur">
            <tr>
              <th className="px-5 py-3 font-medium">Candidate</th>
              <th className="px-5 py-3 font-medium">Skills</th>
              <th className="px-5 py-3 font-medium">ATS</th>
              <th className="px-5 py-3 font-medium">Match</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((candidate) => (
              <tr key={candidate.id} className="table-row-soft">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
                      {initials(candidate.name)}
                    </span>
                    <div>
                      <Link href={`/candidates/${candidate.id}`} className="font-medium transition-colors hover:text-primary">
                        {candidate.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {candidate.role} · {candidate.location}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1">
                    {candidate.skills.slice(0, 4).map((skill) => (
                      <Badge key={skill}>{skill}</Badge>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4 font-medium">{candidate.score}</td>
                <td className="px-5 py-4">
                  <span className="font-semibold text-primary">{candidate.match}%</span>
                </td>
                <td className="px-5 py-4">
                  <Badge tone={candidate.status === "Interview" || candidate.status === "shortlisted" ? "success" : "info"}>
                    {candidate.status}
                  </Badge>
                </td>
                <td className="px-5 py-4 text-muted-foreground">{candidate.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
