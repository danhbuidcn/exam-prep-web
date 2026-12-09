import { AuthForm } from "./auth-form";
import { requestPasswordReset } from "@/features/auth";

export function ForgotPasswordPage() {
  return (
    <AuthForm
      title="forgotTitle"
      submit="sendResetLink"
      action={requestPasswordReset}
      withPassword={false}
      links={[{ href: "/login", label: "backToLogin" }]}
    />
  );
}
