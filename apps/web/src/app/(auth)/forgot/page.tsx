import { AuthForm } from "../auth-form";
import { requestPasswordReset } from "../actions";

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
