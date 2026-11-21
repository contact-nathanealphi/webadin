"use client";
// Reticle kursor CAD kontekstual (desktop pointer: fine saja, tanpa menyembunyikan kursor asli).
// Mengikuti pointer dengan spring responsif dan menampilkan label aksi dari atribut [data-cursor].

import { useEffect, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const FINE_QUERY = "(pointer: fine)";

function subscribeFinePointer(cb: () => void) {
  const mq = window.matchMedia(FINE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getFinePointer() {
  return typeof window !== "undefined" && window.matchMedia(FINE_QUERY).matches;
}

export default function CadCursor() {
  const isFine = useSyncExternalStore(subscribeFinePointer, getFinePointer, () => false);
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [flipLeft, setFlipLeft] = useState(false);
  const [hover, setHover] = useState<{ active: boolean; tag: string | null }>({
    active: false,
    tag: null,
  });

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const springX = useSpring(rawX, { stiffness: 520, damping: 36, mass: 0.35 });
  const springY = useSpring(rawY, { stiffness: 520, damping: 36, mass: 0.35 });

  useEffect(() => {
    if (!isFine || reduce) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      const nearRight = e.clientX > window.innerWidth - 120;
      setFlipLeft((prev) => (prev === nearRight ? prev : nearRight));
      setVisible(true);
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const tagged = target?.closest?.("[data-cursor]");
      const tag = tagged?.getAttribute("data-cursor") ?? null;
      const interactive = Boolean(tagged || target?.closest?.("a, button, [role='button']"));
      setHover((prev) => (prev.active === interactive && prev.tag === tag ? prev : { active: interactive, tag }));
    };

    const onLeave = () => {
      setVisible(false);
      setHover({ active: false, tag: null });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [isFine, reduce, rawX, rawY]);

  if (!isFine || reduce) return null;

  const size = hover.active ? 32 : 22;
  const cornerColor = hover.active ? "border-[var(--accent)]" : "border-[var(--accent)]/60";

  return (
    <motion.div
      aria-hidden
      style={{ x: springX, y: springY }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.15 }}
      className="pointer-events-none fixed left-0 top-0 z-[70] -translate-x-1/2 -translate-y-1/2"
    >
      {/* Bingkai siku CAD 4 sudut */}
      <motion.div
        animate={{ width: size, height: size }}
        transition={{ type: "spring", stiffness: 460, damping: 32 }}
        className="relative flex items-center justify-center"
      >
        <span className={`absolute left-0 top-0 h-2 w-2 border-l-[1.5px] border-t-[1.5px] transition-colors ${cornerColor}`} />
        <span className={`absolute right-0 top-0 h-2 w-2 border-r-[1.5px] border-t-[1.5px] transition-colors ${cornerColor}`} />
        <span className={`absolute bottom-0 left-0 h-2 w-2 border-b-[1.5px] border-l-[1.5px] transition-colors ${cornerColor}`} />
        <span className={`absolute bottom-0 right-0 h-2 w-2 border-b-[1.5px] border-r-[1.5px] transition-colors ${cornerColor}`} />
        <span className="h-[3px] w-[3px] rounded-full bg-[var(--accent)]/75" />
      </motion.div>

      {/* Label aksi mikro saat hover elemen bertanda [data-cursor] */}
      {hover.tag && (
        <span
          className={`absolute top-5 whitespace-nowrap border border-[var(--accent)]/50 bg-[var(--ink)]/90 px-1.5 py-0.5 font-data text-[9px] font-semibold uppercase tracking-[0.16em] text-white shadow-sm ${
            flipLeft ? "right-5" : "left-5"
          }`}
        >
          [ {hover.tag} ]
        </span>
      )}
    </motion.div>
  );
}
