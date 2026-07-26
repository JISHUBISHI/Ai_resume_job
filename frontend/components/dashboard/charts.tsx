"use client";

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { chartColors, chartPrimary, chartSecondary } from "@/lib/chart-colors";
import { applicationsByJob, funnelData, monthlyHiring } from "@/lib/data";

type FunnelDatum = { name: string; value: number };
type ApplicationsDatum = { name: string; applications: number };
type MonthlyDatum = { month: string; hired: number; rejected: number };

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color?: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card px-3 py-2 text-xs shadow-panel">
      {label && <p className="mb-1 font-medium text-foreground">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} className="text-muted-foreground">
          <span className="font-medium text-foreground">{entry.name}:</span> {entry.value}
        </p>
      ))}
    </div>
  );
}

export function FunnelChart({ data = funnelData }: { data?: FunnelDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ left: 12, right: 12 }}>
        <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" horizontal={false} strokeOpacity={0.6} />
        <XAxis type="number" hide />
        <YAxis dataKey="name" type="category" width={74} tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey="value" radius={[0, 8, 8, 0]}>
          {data.map((_, index) => (
            <Cell key={index} fill={chartColors[index % chartColors.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ApplicationsChart({ data = applicationsByJob }: { data?: ApplicationsDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} strokeOpacity={0.6} />
        <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey="applications" fill={chartPrimary} radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MonthlyHiringChart({ data = monthlyHiring }: { data?: MonthlyDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data}>
        <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} strokeOpacity={0.6} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
        <Tooltip content={<ChartTooltip />} />
        <Line type="monotone" dataKey="hired" name="Hired" stroke={chartPrimary} strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey="rejected" name="Rejected" stroke={chartSecondary} strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
