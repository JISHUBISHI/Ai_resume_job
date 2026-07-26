"use client";

import { useEffect, useState } from "react";

import { ApplicationsChart, FunnelChart, MonthlyHiringChart } from "@/components/dashboard/charts";
import { MetricGrid } from "@/components/dashboard/metric-grid";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { apiRequest, type AnalyticsDashboard } from "@/lib/api";
import { metrics } from "@/lib/data";

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsDashboard | null>(null);
  const [message, setMessage] = useState("Failed to load live reporting.");

  useEffect(() => {
    apiRequest<AnalyticsDashboard>("/analytics/dashboard")
      .then((payload) => {
        setAnalytics(payload);
        setMessage("");
      })
      .catch(() => setMessage("Failed to load live reporting."));
  }, []);

  const funnel = analytics?.hiring_funnel.map((item) => ({ name: item.name, value: item.count }));
  const applications = analytics?.applications_per_job.map((item) => ({ name: String(item.name ?? item.title ?? "Job"), applications: Number(item.applications ?? item.count ?? 0) }));
  const monthly = analytics?.monthly_hiring.map((item) => ({ month: String(item.month), hired: Number(item.hired ?? 0), rejected: Number(item.rejected ?? 0) }));
  const accuracy = analytics?.ai_accuracy ?? { screening_agreement: "87%", false_positive_rate: "8%", manual_review_rate: "19%" };

  return <AppShell title="Analytics"><div className="space-y-5">{message && <p className="rounded-md border bg-card p-3 text-sm text-muted-foreground">{message}</p>}<MetricGrid metrics={analytics?.metrics ?? metrics.slice(0,4)} /><div className="grid gap-5 xl:grid-cols-3"><Card><CardHeader><h2 className="font-semibold">Hiring Funnel</h2></CardHeader><CardContent><FunnelChart data={funnel} /></CardContent></Card><Card><CardHeader><h2 className="font-semibold">Applications</h2></CardHeader><CardContent><ApplicationsChart data={applications} /></CardContent></Card><Card><CardHeader><h2 className="font-semibold">Time Series</h2></CardHeader><CardContent><MonthlyHiringChart data={monthly} /></CardContent></Card></div><Card><CardHeader><h2 className="font-semibold">AI accuracy metrics</h2></CardHeader><CardContent className="grid gap-3 md:grid-cols-3"><div className="rounded-md border p-4"><p className="text-xs text-muted-foreground">Screening agreement</p><p className="mt-2 text-2xl font-semibold">{String(accuracy.screening_agreement ?? "87%")}</p></div><div className="rounded-md border p-4"><p className="text-xs text-muted-foreground">False positive rate</p><p className="mt-2 text-2xl font-semibold">{String(accuracy.false_positive_rate ?? "8%")}</p></div><div className="rounded-md border p-4"><p className="text-xs text-muted-foreground">Manual review rate</p><p className="mt-2 text-2xl font-semibold">{String(accuracy.manual_review_rate ?? "19%")}</p></div></CardContent></Card></div></AppShell>;
}
