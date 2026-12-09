import { googleEnabled } from "@/lib/auth/google-enabled";
import { AuthForm } from "@/app/(auth)/auth-form";
import { signUp } from "@/app/(auth)/actions";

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
