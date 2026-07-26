"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiRequest, commaList, lineList, type ApiJob, type JobPayload } from "@/lib/api";

function toPayload(formData: FormData): JobPayload {
  const requiredSkills = commaList(String(formData.get("required_skills") ?? ""));
  const mustHaveSkills = commaList(String(formData.get("must_have_skills") ?? ""));
  return {
    title: String(formData.get("title") ?? ""),
    department: String(formData.get("department") ?? ""),
    location: String(formData.get("location") ?? ""),
    employment_type: String(formData.get("employment_type") ?? "Full-time"),
    seniority: String(formData.get("seniority") ?? "Mid"),
    description: String(formData.get("description") ?? ""),
    responsibilities: lineList(String(formData.get("responsibilities") ?? "")),
    requirements: lineList(String(formData.get("requirements") ?? "")),
    required_skills: requiredSkills,
    must_have_skills: mustHaveSkills.length ? mustHaveSkills : requiredSkills,
    nice_to_have_skills: commaList(String(formData.get("nice_to_have_skills") ?? "")),
    bonus_skills: commaList(String(formData.get("bonus_skills") ?? "")),
    deal_breakers: lineList(String(formData.get("deal_breakers") ?? "")),
    min_experience_years: Number(formData.get("min_experience_years") ?? 0),
    status: String(formData.get("status") ?? "open"),
  };
}

export function JobForm({ job }: { job?: ApiJob }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const rubric = job?.ai_rubric;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const payload = toPayload(new FormData(event.currentTarget));
    try {
      const saved = await apiRequest<ApiJob>(job ? `/jobs/${job.id}` : "/jobs", {
        method: job ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      router.push(`/jobs/${saved.id}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save the job.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold">{job ? "Edit requisition" : "Job details"}</h2>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 lg:grid-cols-2" onSubmit={onSubmit}>
          <Input name="title" required minLength={3} placeholder="Title" defaultValue={job?.title} />
          <Input name="department" required minLength={2} placeholder="Department" defaultValue={job?.department} />
          <Input name="location" required minLength={2} placeholder="Location" defaultValue={job?.location} />
          <Input name="employment_type" placeholder="Employment type" defaultValue={job?.employment_type ?? "Full-time"} />
          <Input name="seniority" placeholder="Seniority" defaultValue={job?.seniority ?? "Mid"} />
          <Input name="min_experience_years" type="number" min={0} max={40} placeholder="Minimum experience" defaultValue={job?.min_experience_years ?? 0} />
          <Input name="required_skills" placeholder="Required skills, comma separated" defaultValue={job?.required_skills.join(", ")} />
          <Input name="must_have_skills" placeholder="Must-have skills, comma separated" defaultValue={rubric?.must_have_skills.join(", ")} />
          <Input name="nice_to_have_skills" placeholder="Nice-to-have skills, comma separated" defaultValue={rubric?.nice_to_have_skills.join(", ")} />
          <Input name="bonus_skills" placeholder="Bonus skills, comma separated" defaultValue={rubric?.bonus_skills.join(", ")} />
          <label className="grid gap-2 text-sm lg:col-span-2">
            <span className="font-medium">Description</span>
            <textarea name="description" required minLength={40} className="focus-ring min-h-36 rounded-md border bg-background p-3 text-sm" placeholder="Describe the role, team, and impact." defaultValue={job?.description} />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium">Responsibilities</span>
            <textarea name="responsibilities" className="focus-ring min-h-28 rounded-md border bg-background p-3 text-sm" placeholder="One per line" defaultValue={job?.responsibilities.join("\n")} />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium">Requirements</span>
            <textarea name="requirements" className="focus-ring min-h-28 rounded-md border bg-background p-3 text-sm" placeholder="One per line" defaultValue={job?.requirements.join("\n")} />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium">Deal breakers</span>
            <textarea name="deal_breakers" className="focus-ring min-h-24 rounded-md border bg-background p-3 text-sm" placeholder="One per line" defaultValue={rubric?.deal_breakers.join("\n")} />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium">Status</span>
            <select name="status" className="focus-ring h-10 rounded-md border bg-background px-3 text-sm" defaultValue={job?.status ?? "open"}>
              <option value="open">Open</option>
              <option value="draft">Draft</option>
              <option value="closed">Closed</option>
            </select>
          </label>
          {message && <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground lg:col-span-2">{message}</p>}
          <Button className="lg:col-span-2" disabled={submitting}>{submitting ? "Saving..." : job ? "Save changes" : "Publish job"}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
