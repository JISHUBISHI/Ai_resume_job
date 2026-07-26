"use client";
import { AuthForm } from "@/components/forms/auth-form";
import { AuthLayout } from "@/components/layout/auth-layout";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout title="Recover your account." subtitle="Enter your work email and we will send instructions to reset your password securely.">
      <AuthForm mode="forgot" />
    </AuthLayout>
  );
}
