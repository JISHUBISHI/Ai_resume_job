"use client";
import { AuthForm } from "@/components/forms/auth-form";
import { AuthLayout } from "@/components/layout/auth-layout";

export default function SignupPage() {
  return (
    <AuthLayout title="Build your hiring workspace." subtitle="Create an account to upload resumes, score applicants, and collaborate on requisitions.">
      <AuthForm mode="signup" />
    </AuthLayout>
  );
}
