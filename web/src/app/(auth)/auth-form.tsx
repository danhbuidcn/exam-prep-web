"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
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
    <main className="flex min-h-screen items-center justify-center p-4">
      <form
        className="w-full max-w-sm space-y-4 rounded-xl border bg-card p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          start(async () => setResult((await action(form)) ?? {}));
        }}
      >
        <h1 className="text-xl font-semibold">{title}</h1>
        {next && <input type="hidden" name="next" value={next} />}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" />
        </div>
        {withPassword && (
          <div className="space-y-1.5">
            <Label htmlFor="password">Mật khẩu</Label>
            <Input id="password" name="password" type="password" required autoComplete="current-password" />
          </div>
        )}
        {result.error && <p role="alert" className="text-sm text-destructive">{result.error}</p>}
        {result.info && <p role="status" className="text-sm text-muted-foreground">{result.info}</p>}
        <Button type="submit" className="w-full" disabled={pending}>{submit}</Button>
        <nav className="flex justify-between text-sm text-muted-foreground">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-foreground">{l.label}</Link>
          ))}
        </nav>
      </form>
    </main>
  );
}
