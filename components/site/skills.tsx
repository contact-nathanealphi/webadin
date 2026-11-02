"use client";
// Keahlian gaya "bar pengukuran" gambar teknik: tick marks ala penggaris,
// terisi scaleX saat masuk viewport, persentase font mono, ikon per kategori.

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Building2, Calculator, HardHat, Map, Ruler, Wrench, type LucideIcon } from "lucide-react";
import { EASE, VIEWPORT } from "@/lib/motion";

export type SkillData = { id: string; name: string; level: number; category: string | null };

// Tebakan ikon wajar dari nama kategori (data bisa diedit dari admin)
const CATEGORY_ICON: Array<[RegExp, LucideIcon]> = [
  [/struktur|beton|gempa|design/i, Building2],
  [/sig|pemetaan|gis|survey/i, Map],
  [/lapangan|proyek|konstruksi|pengawasan|mk/i, HardHat],
  [/hitung|rab|estimasi|kalkul/i, Calculator],
  [/gambar|cad|drafter|autocad|archicad/i, Ruler],
  [/software|aplikasi|komputer|otodesk/i, Wrench],
];

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

function iconFor(cat: string): LucideIcon {
  for (const [re, icon] of CATEGORY_ICON) if (re.test(cat)) return icon;
  return Ruler;
}

export default function Skills({ items }: { items: SkillData[] }) {
  const reduce = useReducedMotion();

  const grouped = items.reduce<Record<string, SkillData[]>>((acc, s) => {
    const key = s.category ?? "Lainnya";
    (acc[key] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Object.entries(grouped).map(([cat, skills]) => {
        const Icon = iconFor(cat);
        return (
          <motion.section
            key={cat}
            variants={container}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT}
            className="border-2 border-[var(--surface-strong)] bg-white"
          >
            {/* header ala tabel gambar: garis tebal + label mono + ikon */}
            <header className="flex items-center justify-between gap-3 border-b-2 border-[var(--ink)] px-4 py-2.5">
              <span className="font-data text-xs font-bold uppercase tracking-[0.15em] text-[var(--ink)]">
                {cat}
              </span>
              <Icon size={16} className="text-[var(--accent)]" aria-hidden />
            </header>
            <ul className="space-y-4 px-4 py-4">
              {skills.map((s) => (
                <motion.li key={s.id} variants={item}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[15px] font-medium">{s.name}</span>
                    <span className="font-data text-xs text-[var(--ink-soft)]">{s.level}%</span>
                  </div>
                  {/* bar pengukuran: track penuh + isi scaleX (SATU metode saja).
                      Fill dibuat width:100% lalu scaleX 0 -> level/100 dengan origin
                      kiri, sehingga lebar visual akhir PERSIS = level%. Tidak lagi
                      menggabung width:% + scaleX:% (penyebab 70% tampil ~49%). */}
                  <div className="relative mt-2 h-2.5 min-h-[6px] w-full overflow-hidden border border-[var(--surface-strong)] bg-[var(--surface)]">
                    <motion.div
                      className="h-full w-full origin-left bg-[var(--accent)]"
                      initial={reduce ? false : { scaleX: 0 }}
                      animate={reduce ? { scaleX: s.level / 100 } : undefined}
                      whileInView={reduce ? undefined : { scaleX: s.level / 100 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 1.1, ease: EASE }}
                    />
                    {/* tick marks overlay: tidak memotong lebar fill, tidak menerima event */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 z-20"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(90deg, transparent 0, transparent calc(25% - 1px), rgba(255,255,255,0.55) calc(25% - 1px), rgba(255,255,255,0.55) 25%)",
                      }}
                    />
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        );
      })}
    </div>
  );
}
