"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { AlertCircle, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FieldError, Input, Label } from "@/components/ui/input";
import { apiRequest, saveAuth, type AuthResponse } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().optional(),
  role: z.string().optional(),
});

const signupSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Enter your full name"),
  role: z.enum(["recruiter", "hiring_manager", "candidate"], {
    required_error: "Select a role",
  }),
});

const forgotSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().optional(),
  fullName: z.string().optional(),
  role: z.string().optional(),
});

type Values = z.infer<typeof signupSchema>;

function getDashboardPath(role: AuthResponse["user"]["role"]) {
  if (role === "candidate") {
    return "/candidate-dashboard";
  }
  if (role === "super_admin") {
    return "/admin";
  }
  return "/dashboard";
}
const ROLES = [
  {
    value: "recruiter",
    label: "Recruiter",
    description: "Post jobs, screen candidates, manage hiring",
  },
  {
    value: "hiring_manager",
    label: "Hiring Manager",
    description: "Review shortlists and make hiring decisions",
  },
  {
    value: "candidate",
    label: "Candidate",
    description: "Upload resume and track applications",
  },
];

export function AuthForm({ mode }: { mode: "login" | "signup" | "forgot" }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const schema = useMemo(
    () => (mode === "signup" ? signupSchema : mode === "forgot" ? forgotSchema : loginSchema),
    [mode]
  );
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { role: "recruiter" },
  });

  const selectedRole = form.watch("role");

  async function onSubmit(values: Values) {
    setSubmitting(true);
    setErrorMessage(null);
    try {
      if (mode === "forgot") {
        const result = await apiRequest<{ message: string }>("/auth/forgot-password", {
          method: "POST",
          body: JSON.stringify({ email: values.email }),
        });
        toast.success(result.message);
        return;
      }

      const response = await apiRequest<AuthResponse>(
        mode === "signup" ? "/auth/register" : "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(
            mode === "signup"
              ? {
                  email: values.email,
                  full_name: values.fullName,
                  password: values.password,
                  role: values.role ?? "recruiter",
                  company_name: "TalentOS Workspace",
                }
              : { email: values.email, password: values.password }
          ),
        }
      );

      // Save JWT tokens and user info to localStorage
      saveAuth(response);
      setSuccess(true);
      toast.success(mode === "signup" ? "Account created successfully!" : "Signed in successfully!");

      router.replace(getDashboardPath(response.user.role));
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Authentication failed. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }
  function onFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void form.handleSubmit(onSubmit)(event);
  }

  const title =
    mode === "login"
      ? "Welcome back"
      : mode === "signup"
      ? "Create your account"
      : "Reset password";
  const subtitle =
    mode === "signup"
      ? "Join TalentOS and streamline your hiring."
      : mode === "forgot"
      ? "We will send a secure reset link to your inbox."
      : "Sign in to manage candidates, jobs, and AI screening.";

  return (
    <Card className="shine border-border/70 bg-card/90 shadow-glow">
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary lg:hidden">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-heading text-xl font-semibold tracking-normal">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onFormSubmit} noValidate>
          {mode === "signup" && (
            <>
              <div>
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  placeholder="Jane Smith"
                  autoComplete="name"
                  {...form.register("fullName")}
                />
                <FieldError message={form.formState.errors.fullName?.message} />
              </div>
              {/* Role selector */}
              <div>
                <Label>I am a...</Label>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {ROLES.map((r) => (
                    <label
                      key={r.value}
                      className={cn(
                        "flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md",
                        selectedRole === r.value
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "hover:border-primary/40 hover:bg-muted/30"
                      )}
                    >
                      <input
                        type="radio"
                        value={r.value}
                        className="sr-only"
                        {...form.register("role")}
                      />
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{r.label}</span>
                        {selectedRole === r.value && (
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">{r.description}</span>
                    </label>
                  ))}
                </div>
                <FieldError message={form.formState.errors.role?.message} />
              </div>
            </>
          )}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              placeholder="you@company.com"
              type="email"
              autoComplete="email"
              {...form.register("email")}
            />
            <FieldError message={form.formState.errors.email?.message} />
          </div>

          {mode !== "forgot" && (
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                placeholder="Minimum 8 characters"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                {...form.register("password")}
              />
              <FieldError message={form.formState.errors.password?.message} />
            </div>
          )}

          {success && (
            <div className="animate-in fade-in slide-in-from-bottom-2 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {mode === "signup" ? "Account created! Redirecting to dashboard..." : "Signed in! Redirecting..."}
            </div>
          )}

          {errorMessage && !success && (
            <div role="alert" className="animate-in fade-in slide-in-from-bottom-2 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <Button className="w-full" type="submit" disabled={submitting || success}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {mode === "signup" ? "Creating account..." : "Signing in..."}
              </>
            ) : success ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Redirecting...
              </>
            ) : mode === "login" ? (
              "Sign in"
            ) : mode === "signup" ? (
              "Create account"
            ) : (
              "Send reset link"
            )}
          </Button>
        </form>

        <div className="mt-6 flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          {mode === "login" ? (
            <>
              <p>
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="font-medium text-primary hover:underline">
                  Sign up
                </Link>
              </p>
              <Link
                href="/forgot-password"
                className="font-medium transition-colors hover:text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </>
          ) : mode === "signup" ? (
            <p>
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Log in
              </Link>
            </p>
          ) : (
            <p>
              Remember your password?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Log in
              </Link>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
