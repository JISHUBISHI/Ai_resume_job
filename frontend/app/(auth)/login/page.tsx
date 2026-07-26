import { AuthForm } from "@/components/forms/auth-form";
import { AuthLayout } from "@/components/layout/auth-layout";

export default function LoginPage() {
  return (
    <AuthLayout title="Hire smarter with AI screening." subtitle="Access your recruiting command center to review ranked candidates and manage hiring pipelines.">
      <AuthForm mode="login" />
    </AuthLayout>
  );
}
