import { googleEnabled } from "../api/google-enabled";
import { AuthForm } from "./auth-form";
import { signUp } from "@/features/auth";

export async function SignupPage() {
  return (
    <AuthForm
      title="signUpTitle"
      submit="signUpSubmit"
      action={signUp}
      withConsents
      google={await googleEnabled()}
      links={[{ href: "/login", label: "haveAccount" }]}
    />
  );
}
