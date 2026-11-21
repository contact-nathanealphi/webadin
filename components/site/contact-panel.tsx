"use client";
// Panel kontak gelap plum/navy: tiga kartu aksi besar (WhatsApp, Email, CV).
// Hover: isian pink naik dari bawah. Tombol salin selalu terlihat & kontras tinggi
// dengan animasi ikon ClipboardCopy -> Check + toast status.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ClipboardCopy,
  Download,
  Mail,
  MessageCircle,
} from "lucide-react";
import { EASE, VIEWPORT, fadeUp, staggerContainer } from "@/lib/motion";

type Action = {
  href: string;
  label: string;
  value: string;
  icon: typeof MessageCircle;
  external?: boolean;
  copy?: string;
  hint: string;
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
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const actions: Action[] = [
    {
      href: waUrl,
      label: "WhatsApp",
      value: phone,
      icon: MessageCircle,
      external: true,
      copy: phone,
      hint: "Chat langsung",
    },
    {
      href: `mailto:${email}`,
      label: "Email",
      value: email,
      icon: Mail,
      copy: email,
      hint: "Kirim email",
    },
  ];
  if (cvUrl) {
    actions.push({
      href: cvUrl,
      label: "Curriculum Vitae",
      value: "Unduh PDF",
      icon: Download,
      external: true,
      hint: "Unduh dokumen",
    });
  }

  const copy = async (label: string, text: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(label);
      setToast("Tersalin");
    } catch {
      setCopiedLabel(null);
      setToast("Gagal menyalin");
    }
    timeoutRef.current = setTimeout(() => {
      setToast(null);
      setCopiedLabel(null);
    }, 1800);
  };

  return (
    <div
      className="blueprint-grid relative overflow-hidden border-2 border-[var(--ink)] text-white"
      style={{ background: "linear-gradient(150deg, var(--ink) 0%, var(--navy) 100%)" }}
    >
      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
        className="grid gap-px bg-[var(--surface-strong)]/20 p-px sm:grid-cols-3"
      >
        {actions.map((a) => {
          const isCopied = copiedLabel === a.label;
          return (
            <motion.li
              key={a.label}
              variants={fadeUp}
              className="group relative flex flex-col justify-between overflow-hidden bg-[var(--ink)]/55"
            >
              {/* Isian pink naik dari bawah saat hover - berlaku untuk seluruh kartu */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-[var(--accent-pressed)] transition-transform duration-300 ease-out group-hover:scale-y-100 motion-reduce:transition-none"
              />

              <a
                href={a.href}
                target={a.external ? "_blank" : undefined}
                rel={a.external ? "noopener noreferrer" : undefined}
                data-cursor={a.label === "WhatsApp" ? "CHAT" : a.label === "Email" ? "EMAIL" : "UNDUH"}
                className="relative z-10 flex flex-1 flex-col gap-3 p-6"
              >
                <span className="flex items-center justify-between">
                  <a.icon
                    size={20}
                    className="text-[var(--surface-strong)] transition-colors group-hover:text-white"
                  />
                  <ArrowUpRight
                    size={18}
                    className="text-[var(--surface-strong)]/70 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                  />
                </span>
                <span className="font-data text-[11px] uppercase tracking-[0.2em] text-[var(--surface-strong)]/75 transition-colors group-hover:text-white/90">
                  {a.label}
                </span>
                <span className="break-all text-[15px] font-bold text-white sm:break-normal">
                  {a.value}
                </span>
              </a>

              {/* Strip aksi bawah (sibling, bukan nested di dalam <a>) */}
              <div className="relative z-10 flex items-center justify-between gap-2 border-t border-white/10 px-6 py-2.5">
                <span className="font-data text-[10px] uppercase tracking-[0.15em] text-white/60 transition-colors group-hover:text-white/85">
                  {a.hint}
                </span>
                {a.copy && (
                  <button
                    type="button"
                    data-cursor="SALIN"
                    onClick={() => copy(a.label, a.copy!)}
                    aria-label={`Salin ${a.label}`}
                    className="inline-flex items-center gap-1.5 border border-white/30 bg-white/10 px-2.5 py-1 font-data text-[10px] uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/20"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {isCopied ? (
                        <motion.span
                          key="copied"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center gap-1 text-[var(--surface-strong)]"
                        >
                          <Check size={12} aria-hidden />
                          <span>Tersalin</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.15 }}
                          className="inline-flex items-center gap-1"
                        >
                          <ClipboardCopy size={12} aria-hidden />
                          <span>Salin</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                )}
              </div>
            </motion.li>
          );
        })}
      </motion.ul>

      {/* Toast "Tersalin" */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: reduce ? 0.01 : 0.25, ease: EASE }}
            className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2 border border-[var(--surface-strong)] bg-[var(--ink)] px-4 py-2 font-data text-xs uppercase tracking-wide text-white shadow-lg"
            role="status"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
