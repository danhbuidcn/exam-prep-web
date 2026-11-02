import { AuthForm } from "../auth-form";
import { requestPasswordReset } from "../actions";

export default function ForgotPage() {
  return (
    <AuthForm
      title="Quên mật khẩu"
      submit="Gửi liên kết"
      action={requestPasswordReset}
      withPassword={false}
      links={[{ href: "/login", label: "Quay lại đăng nhập" }]}
    />
  );
}
