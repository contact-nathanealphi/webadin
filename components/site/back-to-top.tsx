"use client";
// Tombol kembali ke atas: dilengkapi progress ring SVG, aman di mobile (tidak
// menutupi teks kartu proyek saat scroll ke bawah, muncul saat scroll naik / dekat footer).

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowUp } from "lucide-react";
import { EASE } from "@/lib/motion";

export default function BackToTop() {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();
  const lastY = useRef(0);

  const { scrollYProgress } = useScroll();
  const ringProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    lastY.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const scrollingUp = y < lastY.current - 4;
      lastY.current = y;

      if (y <= 450) {
        setShow(false);
        return;
      }

      if (mq.matches) {
        setShow(true);
        return;
      }

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 240;
      setShow(scrollingUp || nearBottom);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", onScroll);
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, scale: 0.85, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 12 }}
          whileHover={reduce ? undefined : { y: -2 }}
          whileTap={reduce ? undefined : { scale: 0.94 }}
          transition={{ duration: reduce ? 0.01 : 0.25, ease: EASE }}
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
          aria-label="Kembali ke atas"
          className="fixed bottom-4 right-4 z-40 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-[var(--ink)] shadow-[0_6px_24px_rgba(42,15,31,0.16)] backdrop-blur-md transition-colors hover:text-[var(--accent)] sm:bottom-6 sm:right-6"
        >
          <svg
            aria-hidden
            viewBox="0 0 44 44"
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
          >
            <circle
              cx="22"
              cy="22"
              r="20"
              fill="none"
              stroke="var(--surface-strong)"
              strokeWidth="2"
            />
            <motion.circle
              cx="22"
              cy="22"
              r="20"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeLinecap="round"
              style={{ pathLength: ringProgress }}
            />
          </svg>
          <ArrowUp size={16} className="relative z-10" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
