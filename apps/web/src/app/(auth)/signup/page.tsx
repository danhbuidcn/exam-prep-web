import { googleEnabled } from "@/lib/auth/google-enabled";
import { AuthForm } from "../auth-form";
import { signUp } from "../actions";

export default async function SignupPage() {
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
