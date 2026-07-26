"use client";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function AdminPage() {
  const rows = ["Users", "Recruiters", "Companies", "Jobs", "Candidates", "AI Usage", "Logs", "Settings"];
  return <AppShell title="Admin Dashboard"><Card><CardHeader><h2 className="font-semibold">Platform administration</h2></CardHeader><CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{rows.map((row, index) => <div key={row} className="rounded-md border p-4"><div className="flex items-center justify-between"><h3 className="font-medium">{row}</h3><Badge tone={index % 3 === 0 ? "info" : "neutral"}>{index * 17 + 12}</Badge></div><p className="mt-2 text-sm text-muted-foreground">Manage {row.toLowerCase()} with RBAC-aware controls and audit visibility.</p></div>)}</CardContent></Card></AppShell>;
}
