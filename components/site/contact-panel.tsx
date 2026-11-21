"use client";
// Panel kontak gelap plum/navy: tiga kartu aksi besar (WhatsApp, Email, CV).
// Hover: isian pink naik dari bawah. Tombol salin selalu terlihat & kontras tinggi
// dengan animasi ikon ClipboardCopy -> Check + toast status.

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { EASE, VIEWPORT, fadeUp, staggerContainer } from "@/lib/motion";
import { validateEmailAddress } from "@/lib/email-check";
import { useLanguage } from "@/components/site/language-provider";

type Action = {
  href: string;
  label: string;
  value: string;
  icon: typeof MessageCircle;
  external?: boolean;
  copy?: string;
  hint: string;
};

type Ripple = { id: number; x: number; y: number };

function MagneticActionCard({
  action: a,
  isCopied,
  reduce,
  copyText,
  copiedText,
  onCopy,
}: {
  action: Action;
  isCopied: boolean;
  reduce: boolean;
  copyText: string;
  copiedText: string;
  onCopy: (label: string, text: string) => void;
}) {
  const xRaw = useMotionValue(0);
  const yRaw = useMotionValue(0);
  const x = useSpring(xRaw, { stiffness: 260, damping: 20 });
  const y = useSpring(yRaw, { stiffness: 260, damping: 20 });
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextRippleId = useRef(0);

  const onPointerMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    xRaw.set(dx * 5);
    yRaw.set(dy * 5);
  };

  const onPointerLeave = () => {
    xRaw.set(0);
    yRaw.set(0);
  };

  const spawnRipple = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const ry = e.clientY ? e.clientY - rect.top : rect.height / 2;
    const id = ++nextRippleId.current;
    setRipples((prev) => [...prev.slice(-2), { id, x: rx, y: ry }]);
  };

  return (
    <motion.li
      variants={fadeUp}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={reduce ? undefined : { x, y }}
      className="group relative flex flex-col justify-between overflow-hidden bg-[var(--ink)]/55 will-change-transform"
    >
      {/* Isian pink naik dari bawah saat hover - berlaku untuk seluruh kartu */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-[var(--accent-pressed)] transition-transform duration-300 ease-out group-hover:scale-y-100 motion-reduce:transition-none"
      />

      {/* Ripple pink saat klik */}
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden
          initial={{ scale: 0, opacity: 0.45 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          onAnimationComplete={() =>
            setRipples((prev) => prev.filter((item) => item.id !== r.id))
          }
          style={{ left: r.x, top: r.y }}
          className="pointer-events-none absolute z-20 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--surface-strong)]"
        />
      ))}

      <a
        href={a.href}
        target={a.external ? "_blank" : undefined}
        rel={a.external ? "noopener noreferrer" : undefined}
        onClick={spawnRipple}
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
            onClick={(e) => {
              spawnRipple(e);
              onCopy(a.label, a.copy!);
            }}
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
                  <span>{copiedText}</span>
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
                  <span>{copyText}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        )}
      </div>
    </motion.li>
  );
}

type FieldErrors = {
  senderName?: string;
  senderEmail?: string;
  message?: string;
};

function validateFields(name: string, email: string, msg: string): FieldErrors {
  const errs: FieldErrors = {};
  if (!name.trim()) errs.senderName = "Nama wajib diisi";
  else if (name.trim().length > 120) errs.senderName = "Nama maksimal 120 karakter";

  const emailErr = validateEmailAddress(email);
  if (emailErr) errs.senderEmail = emailErr;

  if (msg.trim().length < 10) errs.message = "Pesan minimal 10 karakter";
  else if (msg.trim().length > 5000) errs.message = "Pesan maksimal 5000 karakter";

  return errs;
}

export default function ContactPanel({
  waUrl,
  phone,
  email,
  cvUrl,
  cvUrlEn,
}: {
  waUrl: string;
  phone: string;
  email: string;
  cvUrl: string | null;
  cvUrlEn?: string | null;
}) {
  const [toast, setToast] = useState<string | null>(null);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useReducedMotion();
  const { lang, t } = useLanguage();
  const activeCvUrl = lang === "en" && cvUrlEn ? cvUrlEn : cvUrl;

  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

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
      hint: t.contact.whatsappHint,
    },
    {
      href: `mailto:${email}`,
      label: "Email",
      value: email,
      icon: Mail,
      copy: email,
      hint: t.contact.emailHint,
    },
  ];
  if (activeCvUrl) {
    actions.push({
      href: activeCvUrl,
      label: t.contact.cvTitle,
      value: t.contact.cvValue,
      icon: Download,
      external: true,
      hint: t.contact.cvHint,
    });
  }

  const copy = async (label: string, text: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLabel(label);
      setToast(t.contact.copied);
    } catch {
      setCopiedLabel(null);
      setToast(t.contact.copyFail);
    }
    timeoutRef.current = setTimeout(() => {
      setToast(null);
      setCopiedLabel(null);
    }, 1800);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const errs = validateFields(senderName, senderEmail, message);
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: senderName.trim(),
          senderEmail: senderEmail.trim(),
          message: message.trim(),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: {
          message?: string;
          detail?: Array<{ field?: string; message?: string }> | null;
        } | null;
      } | null;

      if (!res.ok || !json?.success) {
        const nextFieldErrors: FieldErrors = {};
        if (Array.isArray(json?.error?.detail)) {
          for (const d of json.error.detail) {
            if (d.field === "senderName" && d.message) nextFieldErrors.senderName = d.message;
            if (d.field === "senderEmail" && d.message) nextFieldErrors.senderEmail = d.message;
            if (d.field === "message" && d.message) nextFieldErrors.message = d.message;
          }
        }
        if (Object.keys(nextFieldErrors).length > 0) {
          setFieldErrors(nextFieldErrors);
        } else {
          setSubmitError(json?.error?.message ?? "Gagal mengirim pesan. Silakan coba lagi.");
        }
        return;
      }

      setSent(true);
      setSenderName("");
      setSenderEmail("");
      setMessage("");
      setFieldErrors({});
    } catch {
      setSubmitError("Terjadi gangguan jaringan. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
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
        {actions.map((a) => (
          <MagneticActionCard
            key={a.label}
            action={a}
            isCopied={copiedLabel === a.label}
            reduce={!!reduce}
            copyText={t.contact.copy}
            copiedText={t.contact.copied}
            onCopy={copy}
          />
        ))}
      </motion.ul>

      {/* Form kirim pesan langsung */}
      <div className="border-t border-[var(--surface-strong)]/20 bg-[var(--ink)]/45 p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-data text-[11px] uppercase tracking-[0.2em] text-[var(--surface-strong)]">
              {t.contact.formBadge}
            </p>
            <h3 className="mt-1 text-lg font-bold text-white">
              {t.contact.formTitle}
            </h3>
          </div>
          <span className="font-data text-[10px] uppercase tracking-[0.15em] text-white/55">
            {t.contact.replyViaEmail}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="contact-sent"
              initial={reduce ? false : { opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
              aria-live="polite"
              className="flex flex-col items-start justify-between gap-4 border border-[var(--accent)]/50 bg-white/[0.06] p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
                <div>
                  <p className="text-sm font-bold text-white">{t.contact.sentTitle}</p>
                  <p className="mt-0.5 text-xs text-white/75">
                    {t.contact.sentDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="shrink-0 border border-white/30 bg-white/10 px-3.5 py-2 font-data text-[11px] uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white/20"
              >
                {t.contact.sendAgain}
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="contact-form"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubmit}
              noValidate
              className="grid gap-4 sm:grid-cols-2"
            >
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block font-data text-[11px] uppercase tracking-[0.14em] text-[var(--surface-strong)]/85"
                >
                  {t.contact.nameLabel}
                </label>
                <input
                  id="contact-name"
                  name="senderName"
                  type="text"
                  autoComplete="name"
                  value={senderName}
                  onChange={(e) => {
                    setSenderName(e.target.value);
                    if (fieldErrors.senderName) {
                      setFieldErrors((prev) => ({ ...prev, senderName: undefined }));
                    }
                  }}
                  placeholder={t.contact.namePlaceholder}
                  aria-invalid={!!fieldErrors.senderName}
                  className="w-full border border-white/20 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 transition-colors focus:border-[var(--accent)] focus:bg-white/[0.09] focus:outline-none"
                />
                {fieldErrors.senderName && (
                  <p className="mt-1 font-data text-[11px] text-[var(--surface-strong)]" role="alert">
                    {fieldErrors.senderName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block font-data text-[11px] uppercase tracking-[0.14em] text-[var(--surface-strong)]/85"
                >
                  {t.contact.emailLabel}
                </label>
                <input
                  id="contact-email"
                  name="senderEmail"
                  type="email"
                  autoComplete="email"
                  value={senderEmail}
                  onChange={(e) => {
                    setSenderEmail(e.target.value);
                    if (fieldErrors.senderEmail) {
                      setFieldErrors((prev) => ({ ...prev, senderEmail: undefined }));
                    }
                  }}
                  placeholder={t.contact.emailPlaceholder}
                  aria-invalid={!!fieldErrors.senderEmail}
                  className="w-full border border-white/20 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 transition-colors focus:border-[var(--accent)] focus:bg-white/[0.09] focus:outline-none"
                />
                {fieldErrors.senderEmail && (
                  <p className="mt-1 font-data text-[11px] text-[var(--surface-strong)]" role="alert">
                    {fieldErrors.senderEmail}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block font-data text-[11px] uppercase tracking-[0.14em] text-[var(--surface-strong)]/85"
                >
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (fieldErrors.message) {
                      setFieldErrors((prev) => ({ ...prev, message: undefined }));
                    }
                  }}
                  placeholder={t.contact.messagePlaceholder}
                  aria-invalid={!!fieldErrors.message}
                  className="w-full resize-y border border-white/20 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 transition-colors focus:border-[var(--accent)] focus:bg-white/[0.09] focus:outline-none"
                />
                {fieldErrors.message && (
                  <p className="mt-1 font-data text-[11px] text-[var(--surface-strong)]" role="alert">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="border border-[var(--accent)] bg-[var(--accent)]/15 px-3.5 py-2.5 text-xs text-white sm:col-span-2"
                >
                  {submitError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                <span className="font-data text-[10px] uppercase tracking-[0.14em] text-white/50">
                  {t.contact.minChars}
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  data-cursor="KIRIM"
                  className="inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-2.5 font-data text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[var(--accent-pressed)] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" aria-hidden />
                      <span>{t.contact.sendingBtn}</span>
                    </>
                  ) : (
                    <>
                      <Send size={14} aria-hidden />
                      <span>{t.contact.sendBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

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
