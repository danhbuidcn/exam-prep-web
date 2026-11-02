import { AuthForm } from "../auth-form";
import { signIn } from "../actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthForm
      title="Đăng nhập"
      submit="Đăng nhập"
      action={signIn}
      next={next}
      links={[
        { href: "/signup", label: "Tạo tài khoản" },
        { href: "/forgot", label: "Quên mật khẩu?" },
      ]}
    />
  );
}
