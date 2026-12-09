import { AuthForm } from "@/app/(auth)/auth-form";
import { requestPasswordReset } from "@/app/(auth)/actions";

export default function ForgotPage() {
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
