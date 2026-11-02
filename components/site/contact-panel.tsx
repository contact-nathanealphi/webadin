"use client";
// Panel kontak gelap plum/navy: tiga kartu aksi besar (WhatsApp, Email, CV).
// Hover: isian pink naik dari bawah (clip-path). Salin email/nomor + toast "Tersalin".

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ClipboardCopy, Download, Mail, MessageCircle } from "lucide-react";
import { EASE, VIEWPORT, fadeUp, staggerContainer } from "@/lib/motion";

type Action = {
  href: string;
  label: string;
  value: string;
  icon: typeof MessageCircle;
  external?: boolean;
  copy?: string;
};

export default function ContactPanel({
  waUrl,
  phone,
  email,
  cvUrl,
}: {
  waUrl: string;
  phone: string;
  email: string;
  cvUrl: string | null;
}) {
  const [toast, setToast] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const actions: Action[] = [
    { href: waUrl, label: "WhatsApp", value: phone, icon: MessageCircle, external: true, copy: phone },
    { href: `mailto:${email}`, label: "Email", value: email, icon: Mail, copy: email },
  ];
  if (cvUrl) {
    actions.push({ href: cvUrl, label: "Curriculum Vitae", value: "Unduh PDF", icon: Download, external: true });
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast("Tersalin");
      setTimeout(() => setToast(null), 1800);
    } catch {
      setToast("Gagal menyalin");
      setTimeout(() => setToast(null), 1800);
    }
  };

  return (
    <div className="blueprint-grid relative overflow-hidden border-2 border-[var(--ink)] text-white"
      style={{ background: "linear-gradient(150deg, var(--ink) 0%, var(--navy) 100%)" }}>
      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
        className="grid gap-px bg-[var(--surface-strong)]/20 p-px sm:grid-cols-3"
      >
        {actions.map((a) => (
          <motion.li key={a.label} variants={fadeUp} className="group relative bg-[var(--ink)]/55">
            <a
              href={a.href}
              target={a.external ? "_blank" : undefined}
              rel={a.external ? "noopener noreferrer" : undefined}
              className="flex flex-col gap-3 p-6"
            >
              {/* isian pink naik dari bawah saat hover - transform scaleY agar 60fps */}
              <span
                aria-hidden
                className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--accent-pressed)] transition-transform duration-400 ease-out group-hover:scale-y-100 motion-reduce:transition-none"
              />
              <span className="relative flex items-center justify-between">
                <a.icon size={20} className="text-[var(--surface-strong)] transition-colors group-hover:text-[var(--on-accent)]" />
                <ArrowUpRight
                  size={18}
                  className="text-[var(--surface-strong)]/60 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--on-accent)]"
                />
              </span>
              <span className="relative font-data text-[11px] uppercase tracking-[0.2em] text-[var(--surface-strong)]/70 transition-colors group-hover:text-[var(--ink)]/70">
                {a.label}
              </span>
              <span className="relative text-[15px] font-bold transition-colors group-hover:text-[var(--on-accent)]">
                {a.value}
              </span>
            </a>
            {a.copy && (
              <button
                onClick={() => copy(a.copy!)}
                aria-label={`Salin ${a.label}`}
                className="absolute bottom-3 right-3 z-10 border border-[var(--surface-strong)]/40 p-1.5 text-[var(--surface-strong)]/70 opacity-0 transition-opacity hover:border-[var(--surface-strong)] hover:text-white focus-visible:opacity-100 group-hover:opacity-100"
              >
                <ClipboardCopy size={14} />
              </button>
            )}
          </motion.li>
        ))}
      </motion.ul>

      {/* Toast "Tersalin" */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: reduce ? 0.01 : 0.25, ease: EASE }}
            className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2 border border-[var(--surface-strong)] bg-[var(--ink)] px-4 py-2 font-data text-xs uppercase tracking-wide text-white"
            role="status"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
