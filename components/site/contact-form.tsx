"use client";
// Form kontak: POST /api/contact, validasi mengikuti skema Zod di server.
import { useState } from "react";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [detail, setDetail] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setDetail(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName: name, senderEmail: email, message }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const first = json?.error?.detail?.[0]?.message;
        throw new Error(first ?? json?.error?.message ?? "Pesan gagal terkirim");
      }
      setState("sent");
    } catch (err) {
      setState("error");
      setDetail(err instanceof Error ? err.message : "Terjadi kesalahan");
    }
  }

  const inputCls =
    "w-full rounded-md border-2 border-[var(--surface-strong)] bg-white px-3.5 py-2.5 text-[15px] focus:border-[var(--accent)] focus:outline-none";

  if (state === "sent") {
    return (
      <p className="rounded-lg bg-[var(--surface-strong)] px-5 py-4 text-[15px] font-semibold">
        Terima kasih. Pesanmu sudah terkirim - saya balas secepatnya.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Nama
          <input
            className={`mt-1.5 ${inputCls}`}
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold">
          Email
          <input
            type="email"
            className={`mt-1.5 ${inputCls}`}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
      </div>
      <label className="block text-sm font-semibold">
        Pesan
        <textarea
          className={`mt-1.5 ${inputCls} min-h-32`}
          required
          minLength={10}
          maxLength={5000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <p className="text-xs text-[var(--ink-soft)]" id="contact-privacy">
        Pesan disimpan dan dikirim ke email saya. Minimal 10 karakter.
      </p>
      {state === "error" && detail && (
        <p className="text-sm font-semibold text-[var(--accent-pressed)]">{detail}</p>
      )}
      <button
        type="submit"
        disabled={state === "sending"}
        className="rounded-md bg-[var(--accent)] px-6 py-3 text-[15px] font-bold text-[var(--on-accent)] transition-colors duration-150 ease-out hover:bg-[var(--accent-pressed)] active:scale-[0.98] disabled:opacity-60"
      >
        {state === "sending" ? "Mengirim..." : "Kirim pesan"}
      </button>
    </form>
  );
}
