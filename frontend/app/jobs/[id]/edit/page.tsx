"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { JobForm } from "@/components/forms/job-form";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { apiRequest, type ApiJob } from "@/lib/api";

export default function EditJobPage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<ApiJob | null>(null);
  const [message, setMessage] = useState("Loading job...");

  useEffect(() => {
    apiRequest<ApiJob>(`/jobs/${params.id}`)
      .then((item) => {
        setJob(item);
        setMessage("");
      })
      .catch((error) => setMessage(error instanceof Error ? error.message : "Could not load this job."));
  }, [params.id]);

  return (
    <AppShell title={job ? `Edit ${job.title}` : "Edit Job"}>
      {job ? <JobForm job={job} /> : <Card><CardContent className="text-sm text-muted-foreground">{message}</CardContent></Card>}
    </AppShell>
  );
}
