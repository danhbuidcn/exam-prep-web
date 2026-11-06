import { AuthForm } from "../auth-form";
import { signUp } from "../actions";

export default function SignupPage() {
  return (
    <AuthForm
      title="signUpTitle"
      submit="signUpSubmit"
      action={signUp}
      withConsents
      withConsents
      links={[{ href: "/login", label: "haveAccount" }]}
    />
  );
}
