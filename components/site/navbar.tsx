"use client";
// Navbar: transparan dengan teks putih di atas hero gelap, berubah putih solid
// + blur setelah scroll 80px. Progress scroll pink, scroll-spy rAF akurat,
// drawer mobile via portal dengan scroll-lock, Escape handler, dan nomor indeks CAD.

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Loader2, Menu, MessageCircle, X } from "lucide-react";
import { EASE, SPRING_SNAPPY } from "@/lib/motion";
import { useLanguage } from "@/components/site/language-provider";

function FlagId() {
  return (
    <svg aria-hidden viewBox="0 0 18 12" className="h-3 w-4 shrink-0 rounded-[1px] border border-black/15">
      <rect width="18" height="6" fill="#E11D48" />
      <rect y="6" width="18" height="6" fill="#FFFFFF" />
    </svg>
  );
}

function FlagEn() {
  return (
    <svg aria-hidden viewBox="0 0 18 12" className="h-3 w-4 shrink-0 rounded-[1px] border border-black/15">
      <rect width="18" height="12" fill="#012169" />
      <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.2" />
      <path d="M0 0L18 12M18 0L0 12" stroke="#C8102E" strokeWidth="1.1" />
      <path d="M9 0V12M0 6H18" stroke="#FFFFFF" strokeWidth="3.4" />
      <path d="M9 0V12M0 6H18" stroke="#C8102E" strokeWidth="1.9" />
    </svg>
  );
}

const emptySubscribe = () => () => {};

export default function Navbar({ nama, waUrl }: { nama: string; waUrl: string }) {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Portal hanya di client; server render tanpa drawer (tetap konsisten saat hydration)
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const reduce = useReducedMotion();
  const router = useRouter();
  const { lang, setLang, translating, t } = useLanguage();

  const links = [
    { id: "proyek", label: t.nav.projects },
    { id: "keahlian", label: t.nav.skills },
    { id: "sertifikat", label: t.nav.certificates },
    { id: "kontak", label: t.nav.contact },
  ];

  // Gerbang tersembunyi admin: 5 klik logo dalam jendela 2 detik. Pakai ref agar
  // tidak memicu re-render dan tidak ada jejak visual apa pun di DOM.
  const logoClicks = useRef(0);
  const logoLastClick = useRef(0);

  function onLogoClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    // Perilaku normal: kembali ke atas dengan halus
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    setActive("");
    const now = Date.now();
    logoClicks.current = now - logoLastClick.current < 2000 ? logoClicks.current + 1 : 1;
    logoLastClick.current = now;
    if (logoClicks.current >= 5) {
      logoClicks.current = 0;
      logoLastClick.current = 0;
      router.push("/admin/login");
    }
  }

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Scroll-spy rAF-throttled: akurat termasuk di section paling bawah (#kontak) & saat anchor jump
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 80);

      const existing = [
        { id: "proyek", el: document.getElementById("proyek") },
        { id: "keahlian", el: document.getElementById("keahlian") },
        { id: "sertifikat", el: document.getElementById("sertifikat") },
        { id: "kontak", el: document.getElementById("kontak") },
      ].filter((item): item is { id: string; el: HTMLElement } => item.el !== null);

      if (existing.length === 0) return;

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActive(existing[existing.length - 1].id);
        return;
      }

      const first = existing[0];
      if (first.el.getBoundingClientRect().top > window.innerHeight * 0.45) {
        setActive("");
        return;
      }

      let current = first.id;
      for (const item of existing) {
        if (item.el.getBoundingClientRect().top <= 180) {
          current = item.id;
        }
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Lock scroll body & tutup drawer dengan Escape saat drawer mobile terbuka
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,border-color,padding] duration-300 ${
        solid
          ? "border-b border-[var(--surface-strong)] bg-white/90 py-1 shadow-[0_4px_24px_rgba(42,15,31,0.06)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent py-2"
      }`}
    >
      {/* Progress bar scroll - pink setipis garis dimensi */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--accent)]"
      />

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:gap-6 sm:px-5 md:px-8">
        <a
          href="#"
          onClick={onLogoClick}
          className={`min-w-0 truncate whitespace-nowrap font-display text-[15px] font-bold tracking-tight transition-colors select-none [touch-action:manipulation] sm:text-lg ${
            solid ? "text-[var(--ink)]" : "text-white"
          }`}
        >
          {nama === "Sajida Patma Adinda" ? (
            <>
              <span className="sm:hidden">Sajida P.A.</span>
              <span className="hidden sm:inline">{nama}</span>
            </>
          ) : (
            nama
          )}
        </a>

        <nav className="hidden items-center gap-6 text-sm font-semibold sm:flex" aria-label="Navigasi bagian">
          {links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={() => setActive(l.id)}
              aria-current={active === l.id ? "true" : undefined}
              className={`relative py-1 transition-colors ${
                solid
                  ? active === l.id
                    ? "text-[var(--ink)]"
                    : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                  : active === l.id
                    ? "text-white"
                    : "text-white/70 hover:text-white"
              }`}
            >
              {l.label}
              {active === l.id && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[var(--accent)]"
                  transition={SPRING_SNAPPY}
                />
              )}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Switcher bahasa ID / EN dengan bendera SVG */}
          <div
            role="group"
            aria-label={t.nav.switchLangLabel}
            className={`inline-flex items-center rounded-[2px] border p-0.5 font-data text-[10px] font-bold tracking-wider transition-colors ${
              solid
                ? "border-[var(--surface-strong)] bg-[var(--surface)]/80 text-[var(--ink)]"
                : "border-white/25 bg-[var(--ink)]/55 text-white"
            }`}
          >
            <button
              type="button"
              onClick={() => setLang("id")}
              aria-pressed={lang === "id"}
              data-cursor="ID"
              className={`inline-flex items-center gap-1 rounded-[1px] px-1.5 py-1 transition-colors ${
                lang === "id"
                  ? "bg-[var(--accent)] text-white"
                  : solid
                    ? "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                    : "text-white/70 hover:text-white"
              }`}
            >
              <FlagId />
              <span>ID</span>
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              aria-pressed={lang === "en"}
              data-cursor="EN"
              className={`inline-flex items-center gap-1 rounded-[1px] px-1.5 py-1 transition-colors ${
                lang === "en"
                  ? "bg-[var(--accent)] text-white"
                  : solid
                    ? "text-[var(--ink-soft)] hover:text-[var(--ink)]"
                    : "text-white/70 hover:text-white"
              }`}
            >
              {translating ? (
                <Loader2 size={11} className="animate-spin" aria-hidden />
              ) : (
                <FlagEn />
              )}
              <span>EN</span>
            </button>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="CHAT"
            aria-label={t.nav.ctaDesktop}
            className={`flex items-center gap-1.5 rounded-[2px] px-2.5 py-2 text-xs font-bold transition-colors duration-200 sm:px-4 sm:text-sm ${
              solid
                ? "bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-pressed)]"
                : "border border-[var(--accent)] text-white hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
            }`}
          >
            <MessageCircle size={15} aria-hidden />
            <span className="hidden sm:inline">{t.nav.ctaDesktop}</span>
            <span className="sm:hidden">{t.nav.ctaMobile}</span>
          </a>
          <button
            onClick={() => setOpen(true)}
            aria-label={t.nav.openMenu}
            aria-expanded={open}
            className={`border p-2 transition-colors sm:hidden ${
              solid
                ? "border-[var(--surface-strong)] text-[var(--ink)]"
                : "border-white/40 text-white"
            }`}
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {/* Drawer mobile - portal ke body agar tidak terklip containing block header */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <>
                <motion.div
                  key="backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="fixed inset-0 z-40 bg-[var(--ink)]/50 backdrop-blur-sm sm:hidden"
                  onClick={() => setOpen(false)}
                />
                <motion.aside
                  key="drawer"
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: reduce ? 0.01 : 0.36, ease: EASE }}
                  className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l-2 border-[var(--surface-strong)] bg-white p-6 sm:hidden"
                  aria-label="Menu navigasi"
                >
                  <div className="flex items-center justify-between border-b border-[var(--surface)] pb-3">
                    <span className="font-data text-xs uppercase tracking-wide text-[var(--ink-soft)]">
                      Navigasi // Lembar
                    </span>
                    <button
                      onClick={() => setOpen(false)}
                      aria-label={t.nav.closeMenu}
                      className="p-1.5 text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  <nav className="mt-4 flex flex-col gap-1 text-base font-semibold">
                    {links.map((l, i) => {
                      const isActive = active === l.id;
                      return (
                        <motion.a
                          key={l.id}
                          href={`#${l.id}`}
                          onClick={() => {
                            setActive(l.id);
                            setOpen(false);
                          }}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, ease: EASE, delay: 0.05 + i * 0.045 }}
                          className={`flex items-center gap-3 border-b border-[var(--surface)] py-3 transition-colors ${
                            isActive
                              ? "border-l-2 border-l-[var(--accent)] pl-3 text-[var(--accent)]"
                              : "pl-1 text-[var(--ink)] hover:text-[var(--accent)]"
                          }`}
                        >
                          <span className="font-data text-[11px] font-medium text-[var(--accent)]">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span>{l.label}</span>
                        </motion.a>
                      );
                    })}
                  </nav>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t.nav.ctaDesktop}
                    className="mt-auto flex items-center justify-center gap-2 rounded-[2px] bg-[var(--accent)] px-4 py-3 text-center text-sm font-bold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-pressed)]"
                  >
                    <MessageCircle size={16} aria-hidden />
                    {t.nav.ctaDesktop}
                  </a>
                </motion.aside>
              </>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </header>
  );
}
