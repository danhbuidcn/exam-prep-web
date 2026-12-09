import { googleEnabled } from "@/lib/auth/google-enabled";
import { AuthForm } from "@/app/(auth)/auth-form";
import { signIn } from "@/app/(auth)/actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthForm
      title="signIn"
      submit="signIn"
      action={signIn}
      next={next}
      google={await googleEnabled()}
      links={[
        { href: "/signup", label: "signUpTitle" },
        { href: "/forgot", label: "forgotLink" },
      ]}
    />
  );
}
