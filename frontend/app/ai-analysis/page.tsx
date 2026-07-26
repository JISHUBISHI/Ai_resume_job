import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { candidates } from "@/lib/data";

const candidate = candidates[0];

const toneForStatus = {
  match: "success",
  partial: "warning",
  missing: "danger",
  review: "info"
} as const;

export default function AIAnalysisPage() {
  return (
    <AppShell title="AI Analysis">
      <div className="grid gap-5 xl:grid-cols-[.9fr_1.1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Resume intelligence report</h2>
              <p className="mt-1 text-sm text-muted-foreground">Evidence-backed screening for {candidate.name}</p>
            </div>
            <Badge tone="success">Groq-ready</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">ATS score</p>
                <p className="text-2xl font-semibold">{candidate.score}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Job match</p>
                <p className="text-2xl font-semibold">{candidate.match}%</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Confidence</p>
                <p className="text-2xl font-semibold capitalize">{candidate.confidence}</p>
              </div>
            </div>

            <section className="rounded-md border p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-medium">Recommendation</h3>
                <Badge tone={candidate.recommendation === "Strong Fit" ? "success" : "warning"}>{candidate.recommendation}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{candidate.nextAction}</p>
            </section>

            <section className="rounded-md border p-4">
              <h3 className="font-medium">Risk flags</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {candidate.riskFlags.map((flag) => (
                  <Badge key={flag} tone="warning">{flag}</Badge>
                ))}
              </div>
            </section>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-semibold">Evidence table</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {candidate.evidence.map((row) => (
              <div key={row.requirement} className="rounded-md border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{row.requirement}</p>
                  <div className="flex gap-2">
                    <Badge tone={toneForStatus[row.status]}>{row.status}</Badge>
                    <Badge tone="info">{row.confidence}</Badge>
                  </div>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{row.candidateEvidence}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <h2 className="font-semibold">Interview plan</h2>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            {candidate.skills.slice(0, 3).map((skill) => (
              <div key={skill} className="rounded-md border p-3 text-sm text-muted-foreground">
                Tell me about a recent project where you used <span className="font-medium text-foreground">{skill}</span>, including trade-offs and measurable outcomes.
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
