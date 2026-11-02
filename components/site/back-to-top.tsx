"use client";
// Tombol kembali ke atas: muncul setelah scroll 600px, fade + scale, hormati reduced motion.

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { EASE } from "@/lib/motion";

export default function BackToTop() {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ duration: reduce ? 0.01 : 0.3, ease: EASE }}
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
          aria-label="Kembali ke atas"
          className="fixed bottom-5 right-5 z-40 border-2 border-[var(--surface-strong)] bg-white p-3 text-[var(--ink)] shadow-[0_4px_20px_rgba(42,15,31,0.12)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <ArrowUp size={18} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
