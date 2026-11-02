"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthResult } from "./actions";

export function AuthForm({
  title,
  submit,
  action,
  withPassword = true,
  next,
  links,
}: {
  title: string;
  submit: string;
  action: (form: FormData) => Promise<AuthResult>;
  withPassword?: boolean;
  next?: string;
  links: { href: string; label: string }[];
}) {
  const [result, setResult] = useState<AuthResult>({});
  const [pending, start] = useTransition();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-primary/10 via-background to-primary/5 p-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
          <GraduationCap className="size-7" aria-hidden />
        </span>
        <p className="text-lg font-semibold">Exam Prep</p>
        <p className="text-sm text-muted-foreground">Học IELTS và TOEIC mỗi ngày</p>
      </div>
      <form
        className="w-full max-w-sm space-y-5 rounded-2xl border bg-card p-8 shadow-lg shadow-primary/5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          start(async () => setResult((await action(form)) ?? {}));
        }}
      >
        <h1 className="text-center text-2xl font-semibold">{title}</h1>
        {next && <input type="hidden" name="next" value={next} />}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" placeholder="ban@email.com" className="h-10" />
        </div>
        {withPassword && (
          <div className="space-y-1.5">
            <Label htmlFor="password">Mật khẩu</Label>
            <Input id="password" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" className="h-10" />
          </div>
        )}
        {result.error && <p role="alert" className="text-sm text-destructive">{result.error}</p>}
        {result.info && <p role="status" className="text-sm text-muted-foreground">{result.info}</p>}
        <Button type="submit" className="h-10 w-full text-base" disabled={pending}>{submit}</Button>
        <nav className="flex flex-wrap justify-between gap-2 border-t pt-4 text-sm text-muted-foreground">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="font-medium text-primary hover:underline">{l.label}</Link>
          ))}
        </nav>
      </form>
    </main>
  );
}
