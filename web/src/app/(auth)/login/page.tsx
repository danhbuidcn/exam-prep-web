import { AuthForm } from "../auth-form";
import { signIn } from "../actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthForm
      title="signIn"
      submit="signIn"
      action={signIn}
      next={next}
      links={[
        { href: "/signup", label: "signUpTitle" },
        { href: "/forgot", label: "forgotLink" },
      ]}
    />
  );
}
