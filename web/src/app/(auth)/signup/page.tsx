import { AuthForm } from "../auth-form";
import { signUp } from "../actions";

export default function SignupPage() {
  return (
    <AuthForm
      title="Tạo tài khoản"
      submit="Đăng ký"
      action={signUp}
      links={[{ href: "/login", label: "Đã có tài khoản? Đăng nhập" }]}
    />
  );
}
