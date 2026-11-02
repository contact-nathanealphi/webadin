import type { Variants } from "framer-motion";

// Token motion sistem "konstruksi": elemen digambar, dirakit, dibangun.
// Easing utama easeOutExpo halus; durasi bertingkat; stagger tipis.

export const EASE = [0.22, 1, 0.36, 1] as const;

export const DURATION = {
  fast: 0.2,
  base: 0.5,
  slow: 0.9,
} as const;

export const STAGGER = 0.08;

// Semua animasi scroll memakai whileInView + viewport di bawah ini.
// PENTING: pakai `amount` (rasio elemen yang harus terlihat), BUKAN `margin`
// negatif. Margin negatif (-80px) mengecilkan area pengamatan sehingga elemen
// di layar kecil / saat filter berganti tidak pernah dianggap terlihat.
export const VIEWPORT = { once: true, amount: 0.15 } as const;

// Hanya transform/opacity yang dianimasikan agar tetap 60fps

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION.base, ease: EASE } },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1, transition: { duration: DURATION.base, ease: EASE } },
};

export const slideLeft: Variants = {
  hidden: { opacity: 0, x: 32 },
  visible: { opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE } },
};

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -32 },
  visible: { opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE } },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER, delayChildren: 0.1 } },
};
