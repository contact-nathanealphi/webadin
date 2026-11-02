"use client";
// Navbar: transparan dengan teks putih di atas hero gelap, berubah putih solid
// + blur setelah scroll 80px. Progress scroll pink, scroll-spy garis bawah,
// drawer mobile di-render lewat portal agar tidak terklip oleh backdrop-blur header.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { Menu, MessageCircle, X } from "lucide-react";
import { EASE } from "@/lib/motion";

const LINKS = [
  { id: "proyek", label: "Proyek" },
  { id: "keahlian", label: "Keahlian" },
  { id: "sertifikat", label: "Sertifikat" },
  { id: "kontak", label: "Kontak" },
];

export default function Navbar({ nama, waUrl }: { nama: string; waUrl: string }) {
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Portal hanya di client; server render tanpa drawer (tetap konsisten saat hydration)
  const [mounted] = useState(() => typeof document !== "undefined");
  const reduce = useReducedMotion();
  const router = useRouter();

  // Gerbang tersembunyi admin: 5 klik logo dalam jendela 2 detik. Pakai ref agar
  // tidak memicu re-render dan tidak ada jejak visual apa pun di DOM.
  const logoClicks = useRef(0);
  const logoLastClick = useRef(0);

  function onLogoClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    // Perilaku normal: kembali ke atas dengan halus
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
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

  // Scroll-spy: tandai section yang sedang terlihat; clear saat masih di hero
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const l of LINKS) {
      const el = document.getElementById(l.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
      // Saat masih di hero, tidak ada link yang aktif
      const proyekEl = document.getElementById("proyek");
      if (proyekEl && window.scrollY < proyekEl.offsetTop - window.innerHeight * 0.6) {
        setActive("");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,border-color,padding] duration-300 ${
        solid
          ? "border-b border-[var(--surface-strong)] bg-white/90 py-1 backdrop-blur-md"
          : "border-b border-transparent bg-transparent py-2"
      }`}
    >
      {/* Progress bar scroll - pink setipis garis dimensi */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--accent)]"
      />

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-2 md:px-8">
        <a
          href="#"
          onClick={onLogoClick}
          className={`font-display text-lg font-bold tracking-tight transition-colors select-none [touch-action:manipulation] ${
            solid ? "text-[var(--ink)]" : "text-white"
          }`}
        >
          {nama}
        </a>

        <nav className="hidden items-center gap-6 text-sm font-semibold sm:flex" aria-label="Navigasi bagian">
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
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
                  transition={{ duration: 0.3, ease: EASE }}
                />
              )}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Hubungi Sajida lewat WhatsApp"
            className={`flex items-center gap-1.5 rounded-[2px] px-3 py-2 text-sm font-bold transition-colors duration-200 sm:px-4 ${
              solid
                ? "bg-[var(--accent)] text-[var(--on-accent)] hover:bg-[var(--accent-pressed)]"
                : "border border-[var(--accent)] text-white hover:bg-[var(--accent)] hover:text-[var(--on-accent)]"
            }`}
          >
            <MessageCircle size={16} aria-hidden />
            <span className="hidden sm:inline">Hubungi Saya</span>
            <span className="sm:hidden">Hubungi</span>
          </a>
          <button
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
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
                  className="fixed inset-0 z-40 bg-[var(--ink)]/50 sm:hidden"
                  onClick={() => setOpen(false)}
                />
                <motion.aside
                  key="drawer"
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: reduce ? 0.01 : 0.4, ease: EASE }}
                  className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l-2 border-[var(--surface-strong)] bg-white p-6 sm:hidden"
                  aria-label="Menu navigasi"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-data text-xs uppercase tracking-wide text-[var(--ink-soft)]">Navigasi</span>
                    <button onClick={() => setOpen(false)} aria-label="Tutup menu" className="p-1.5 hover:text-[var(--accent)]">
                      <X size={20} />
                    </button>
                  </div>
                  <nav className="mt-6 flex flex-col gap-1 text-base font-semibold">
                    {LINKS.map((l, i) => (
                      <motion.a
                        key={l.id}
                        href={`#${l.id}`}
                        onClick={() => setOpen(false)}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.35, ease: EASE, delay: 0.08 + i * 0.06 }}
                        className="border-b border-[var(--surface)] px-1 py-3 text-[var(--ink)] hover:text-[var(--accent)]"
                      >
                        {l.label}
                      </motion.a>
                    ))}
                  </nav>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Hubungi Sajida lewat WhatsApp"
                    className="mt-auto flex items-center justify-center gap-2 rounded-[2px] bg-[var(--accent)] px-4 py-3 text-center text-sm font-bold text-[var(--on-accent)] hover:bg-[var(--accent-pressed)]"
                  >
                    <MessageCircle size={16} aria-hidden />
                    Hubungi Saya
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
