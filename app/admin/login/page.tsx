"use client";
// /admin/login - form login satu admin. Query ?next= menentukan tujuan sukses.
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Field, Input, StatusLine } from "@/components/admin/ui";
import { api } from "@/lib/api-client";

function LoginForm() {
  const router = useRouter();
  const rawNext = useSearchParams().get("next");
  const next =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/admin/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--surface)] px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm rounded-lg border border-neutral-200 bg-white p-7"
      >
        <h1 className="font-display text-2xl font-bold">Admin Portfolio</h1>
        <p className="mt-1 text-sm text-neutral-500">Masuk untuk mengelola konten situs.</p>

        <div className="mt-6 space-y-4">
          <Field label="Nama pengguna">
            <Input
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nama pengguna admin"
            />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
            />
          </Field>
        </div>

        <StatusLine error={error} />

        <Button type="submit" busy={busy} className="mt-5 w-full justify-center">
          Masuk
        </Button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
