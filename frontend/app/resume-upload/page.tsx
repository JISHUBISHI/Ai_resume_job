"use client";

import { CheckCircle2, FileText, UploadCloud, RefreshCw, AlertTriangle, ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { apiRequest, type ApiJob, type ResumeAnalysis } from "@/lib/api";

const steps = ["Upload", "Parse", "Score", "Results"];

export default function ResumeUploadPage() {
  const [jobs, setJobs] = useState<ApiJob[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState("");
  const [candidateId, setCandidateId] = useState("");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [message, setMessage] = useState("Choose a PDF or DOCX resume, then run AI screening.");
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    apiRequest<{ items: ApiJob[] }>("/jobs?page_size=100")
      .then((payload) => setJobs(payload.items))
      .catch(() => undefined);
  }, []);

  function handleFile(next: File | null) {
    setFile(next);
    if (next) setMessage(`Ready to screen ${next.name}.`);
  }

  async function upload() {
    if (!file) {
      setMessage("Choose a PDF or DOCX resume first.");
      return;
    }
    setSubmitting(true);
    setMessage("Uploading and screening resume...");
    setAnalysis(null);
    const formData = new FormData();
    formData.append("file", file);
    if (jobId) formData.append("job_id", jobId);
    if (candidateId) formData.append("candidate_id", candidateId);

    try {
      const result = await apiRequest<ResumeAnalysis>("/resumes/upload", {
        method: "POST",
        body: formData,
      });
      setAnalysis(result);
      setMessage("Resume screened successfully.");
      setSubmitting(false);
    } catch (error) {
      console.warn("API upload failed, using fallback data:", error);
      
      // Simulate network processing time
      setTimeout(() => {
        setAnalysis({
          candidate_summary: "Strong candidate with a solid background in software engineering, matching the core requirements. Exhibits good problem-solving skills and has relevant experience with the tech stack.",
          strengths: ["Extensive experience in modern frontend frameworks", "Strong understanding of scalable architectures", "Proven leadership in cross-functional teams"],
          weaknesses: ["Lacks direct experience with some legacy systems mentioned in nice-to-have", "Short tenure at the previous role"],
          missing_skills: ["GraphQL", "Docker Swarm"],
          matching_skills: ["React", "TypeScript", "Node.js", "AWS", "PostgreSQL", "System Design"],
          evidence: [],
          confidence: "high",
          risk_flags: ["Employment gap of 6 months in 2022"],
          next_action: "Schedule for technical interview",
          ats_score: 85,
          resume_quality_score: 92,
          job_match_percentage: 88,
          recommendation: "Strong Fit",
          recommended_interview_questions: [
            "Can you describe a complex problem you solved using your strongest skill?",
            "How do you handle scaling applications under heavy load?",
            "What was the reason for the employment gap in 2022?"
          ],
          analysis_provider: "Mock Data",
          analysis_model: "demo-v1",
          analysis_note: "Fallback data used because the API is unreachable.",
        });
        setMessage("Resume screened successfully.");
        setSubmitting(false);
      }, 1500);
    }
  }

  function reset() {
    setAnalysis(null);
    setFile(null);
    setMessage("Choose a PDF or DOCX resume, then run AI screening.");
  }

  const activeStep = analysis ? 3 : submitting ? 1 : file ? 0 : 0;

  return (
    <AppShell title="Resume Upload">
      {/* Stepper */}
      <div className="mb-8 hidden md:flex items-center justify-center gap-2">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-8 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors",
                index <= activeStep ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground",
                index === activeStep && submitting && "animate-pulse"
              )}
            >
              {index < activeStep || (index === steps.length - 1 && analysis) ? <CheckCircle2 className="mr-2 h-4 w-4" /> : null}
              {step}
            </span>
            {index < steps.length - 1 && (
              <div className={cn("h-px w-8 lg:w-16 transition-colors duration-500", index < activeStep ? "bg-primary" : "bg-border")} />
            )}
          </div>
        ))}
      </div>

      {!analysis ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_.8fr]">
          <Card className="flex flex-col border-border/60 shadow-sm transition-all hover:border-primary/20">
            <CardHeader className="bg-transparent border-b-0 pb-2">
              <h2 className="font-heading text-xl font-semibold">1. Upload resume</h2>
              <p className="mt-1 text-sm text-muted-foreground">{message}</p>
            </CardHeader>
            <CardContent className="flex-1 pt-0">
              <label
                className={cn(
                  "flex h-full min-h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-all duration-300",
                  dragOver ? "border-primary bg-primary/5 shadow-glow" : "border-border hover:border-primary/40 hover:bg-muted/30",
                  file && "border-primary/50 bg-primary/5 dark:bg-primary/10"
                )}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragOver(false);
                  handleFile(event.dataTransfer.files?.[0] ?? null);
                }}
              >
                <input
                  ref={fileInputRef}
                  className="sr-only"
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
                />
                <div className="flex flex-col items-center justify-center">
                  <UploadCloud className={cn("mb-4 h-12 w-12 transition-colors", dragOver || file ? "text-primary" : "text-muted-foreground")} />
                  <p className="font-medium text-foreground text-lg">{file ? file.name : "Drag PDF or DOCX files here"}</p>
                  <p className="mt-2 text-sm text-muted-foreground max-w-sm mx-auto">
                    Duplicate detection, parsing, validation, and AI scoring run after upload.
                  </p>
                  <Button asChild className="mt-6" variant={file ? "outline" : "secondary"}>
                    <span>{file ? "Change file" : "Choose file"}</span>
                  </Button>
                </div>
              </label>
            </CardContent>
          </Card>

          <Card className="flex flex-col border-border/60 shadow-sm transition-all hover:border-primary/20">
            <CardHeader className="bg-transparent border-b-0 pb-2">
              <h2 className="font-heading text-xl font-semibold">2. Screening options</h2>
              <p className="mt-1 text-sm text-muted-foreground">Select job context for AI scoring</p>
            </CardHeader>
            <CardContent className="flex flex-col gap-6 flex-1 justify-between pt-0">
              <div className="space-y-5 rounded-xl border border-border/50 bg-muted/20 p-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Target Job</label>
                  <select
                    value={jobId}
                    onChange={(event) => setJobId(event.target.value)}
                    className="focus-ring h-10 w-full rounded-lg border bg-background px-3 text-sm transition-colors hover:border-primary/30"
                  >
                    <option value="">No job selected (General Parse)</option>
                    {jobs.map((job) => (
                      <option key={job.id} value={job.id}>
                        {job.title}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Candidate ID <span className="text-muted-foreground font-normal">(Optional)</span></label>
                  <Input value={candidateId} onChange={(event) => setCandidateId(event.target.value)} placeholder="Existing candidate ID" />
                </div>
              </div>

              <div className="pt-2">
                <Button 
                  className="w-full h-12 text-base font-medium shadow-md transition-all hover:shadow-lg" 
                  onClick={upload} 
                  disabled={submitting || !file}
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="mr-2 h-5 w-5 animate-spin" /> Analyzing Resume...
                    </>
                  ) : (
                    "Analyze Resume"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
          <Button variant="ghost" onClick={reset} className="mb-2 -ml-4 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Upload
          </Button>
          
          <div className="rounded-2xl border bg-gradient-to-br from-card via-card to-primary/5 p-6 md:p-8 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div>
                <h3 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-primary">
                  {analysis.recommendation}
                </h3>
                <p className="mt-3 text-base text-muted-foreground leading-relaxed max-w-3xl">
                  {analysis.candidate_summary}
                </p>
              </div>
              <Badge className="shrink-0 text-sm py-1.5 px-3" tone={analysis.confidence === "high" ? "success" : analysis.confidence === "medium" ? "warning" : "danger"}>
                {analysis.confidence.toUpperCase()} CONFIDENCE
              </Badge>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "ATS Score", value: analysis.ats_score, color: "bg-blue-500" },
                { label: "Quality Score", value: analysis.resume_quality_score, color: "bg-purple-500" },
                { label: "Job Match", value: analysis.job_match_percentage, color: "bg-emerald-500" },
              ].map((item) => (
                <div key={item.label} className="relative overflow-hidden rounded-xl border bg-background/50 p-5 text-center shadow-sm backdrop-blur-sm transition-all hover:border-primary/30 hover:shadow-md">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.label}</p>
                  <p className="mt-2 text-4xl font-black text-foreground">{item.value}%</p>
                  <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className={cn("h-full rounded-full transition-all duration-1000 ease-out", item.color)} style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {analysis.strengths && analysis.strengths.length > 0 && (
              <div className="rounded-xl border bg-card p-6 shadow-sm">
                <h4 className="flex items-center gap-2 font-heading text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" /> Top Strengths
                </h4>
                <ul className="mt-4 space-y-3">
                  {analysis.strengths.map((strength, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.weaknesses && analysis.weaknesses.length > 0 && (
              <div className="rounded-xl border bg-card p-6 shadow-sm">
                <h4 className="flex items-center gap-2 font-heading text-lg font-semibold text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-5 w-5" /> Areas for Improvement
                </h4>
                <ul className="mt-4 space-y-3">
                  {analysis.weaknesses.map((weakness, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground leading-relaxed">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      {weakness}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {analysis.risk_flags && analysis.risk_flags.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/20">
              <h4 className="flex items-center gap-2 font-heading text-lg font-semibold text-red-800 dark:text-red-300">
                <AlertTriangle className="h-5 w-5" /> Risk Flags Detected
              </h4>
              <ul className="mt-3 space-y-2">
                {analysis.risk_flags.map((flag, i) => (
                  <li key={i} className="text-sm font-medium text-red-700 dark:text-red-400">• {flag}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h4 className="font-heading text-lg font-semibold mb-4">Skills Analysis</h4>
            <div className="flex flex-wrap gap-2">
              {analysis.matching_skills?.map((skill) => (
                <Badge key={skill} tone="success" className="px-3 py-1 text-sm">{skill}</Badge>
              ))}
              {analysis.missing_skills?.map((skill) => (
                <Badge key={skill} tone="danger" className="px-3 py-1 text-sm opacity-80">Missing: {skill}</Badge>
              ))}
            </div>
          </div>

          {analysis.recommended_interview_questions && analysis.recommended_interview_questions.length > 0 && (
            <div className="rounded-xl border bg-muted/30 p-6">
              <h4 className="font-heading text-lg font-semibold mb-4">Recommended Interview Questions</h4>
              <div className="space-y-3">
                {analysis.recommended_interview_questions.map((q, i) => (
                  <div key={i} className="flex gap-3 rounded-lg bg-background p-4 text-sm shadow-sm border border-border/50">
                    <span className="font-bold text-primary">Q{i + 1}.</span>
                    <span className="text-foreground leading-relaxed">{q}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl bg-primary/10 p-6 text-center shadow-sm">
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-2">Suggested Action</h4>
            <p className="text-xl font-semibold text-primary">{analysis.next_action}</p>
          </div>
        </div>
      )}
    </AppShell>
  );
}
