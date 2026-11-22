import type { Variants } from "framer-motion";

// Token motion sistem "konstruksi": elemen digambar, dirakit, dibangun.
// Easing utama easeOutExpo halus; durasi bertingkat; stagger tipis.

export const EASE = [0.22, 1, 0.36, 1] as const;

export const SPRING_SNAPPY = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.8,
} as const;

export const SPRING_MODAL = {
  type: "spring",
  stiffness: 320,
  damping: 32,
  mass: 0.9,
} as const;

export const DURATION = {
  instant: 0.14,
  fast: 0.22,
  base: 0.38,
  slow: 0.72,
} as const;

export const STAGGER = 0.05;

// Semua animasi scroll memakai whileInView + viewport di bawah ini.
// Memakai `amount: 0.02` agar IntersectionObserver iOS WebKit selalu terpicu.
export const VIEWPORT = { once: true, amount: 0.02 } as const;

// Hanya transform/opacity yang dianimasikan agar tetap 60fps.
// Opacity awal 0.12 (bukan 0) agar konten tidak pernah macet kosong total di iOS.

export const fadeUp: Variants = {
  hidden: { opacity: 0.12, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0.12 },
  visible: { opacity: 1, transition: { duration: DURATION.base, ease: EASE } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0.12, scale: 0.94 },
  visible: { opacity: 1, scale: 1, transition: { duration: DURATION.base, ease: EASE } },
};

export const slideLeft: Variants = {
  hidden: { opacity: 0.12, x: 32 },
  visible: { opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE } },
};

export const slideRight: Variants = {
  hidden: { opacity: 0.12, x: -32 },
  visible: { opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE } },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER, delayChildren: 0.04 } },
};

export const drawLineX: Variants = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 0.6, ease: EASE } },
};

export const drawTickY: Variants = {
  hidden: { scaleY: 0, opacity: 0 },
  visible: { scaleY: 1, opacity: 1, transition: { duration: 0.24, delay: 0.3, ease: EASE } },
};
