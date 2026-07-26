"use client";

import { useState } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

type AIStatus = {
  provider: string;
  model: string | null;
  api_key_configured: boolean;
  status: string;
  base_url?: string | null;
};

export default function SettingsPage() {
  const [status, setStatus] = useState<AIStatus | null>(null);
  const [message, setMessage] = useState("Run a connection check after signing in as a recruiter or admin.");
  const [loading, setLoading] = useState(false);

  async function checkConnection() {
    setLoading(true);
    setMessage("Checking Groq connection...");
    const token = window.localStorage.getItem("access_token") ?? "";
    try {
      const statusResponse = await fetch(`${apiUrl}/ai/status`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!statusResponse.ok) {
        throw new Error(statusResponse.status === 401 ? "Sign in first, then retry the connection check." : "Could not read AI status.");
      }
      const nextStatus = (await statusResponse.json()) as AIStatus;
      setStatus(nextStatus);
      const testResponse = await fetch(`${apiUrl}/ai/test`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const test = await testResponse.json();
      setMessage(test.message ?? "AI status loaded.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Connection check failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="Settings">
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-semibold">Workspace</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input defaultValue="Acme Talent" />
            <Input defaultValue="Recruiter workspace" />
            <Button>Save settings</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <h2 className="font-semibold">AI provider</h2>
            <Badge tone={status?.status === "configured" ? "success" : "warning"}>{status?.status ?? "Not checked"}</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Provider</p>
                <p className="font-medium">{status?.provider ?? "Groq-ready"}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Model</p>
                <p className="font-medium">{status?.model ?? "openai/gpt-oss-20b"}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">API key</p>
                <p className="font-medium">{status ? (status.api_key_configured ? "Configured" : "Missing") : "Server-side only"}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Base URL</p>
                <p className="truncate text-sm font-medium">{status?.base_url ?? "https://api.groq.com/openai/v1"}</p>
              </div>
            </div>
            <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">{message}</p>
            <Button variant="secondary" onClick={checkConnection} disabled={loading}>
              {loading ? "Testing..." : "Test Groq connection"}
            </Button>
            <div className="rounded-md border p-3 text-sm text-muted-foreground">
              Add these to your backend environment: <code>AI_PROVIDER=groq</code>, <code>GROQ_API_KEY</code>, and <code>GROQ_MODEL</code>.
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
