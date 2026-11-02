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
                  {/* bar pengukuran: track + tick tiap 25% + isi scaleX */}
                  <div className="relative mt-2 h-2.5 border border-[var(--surface-strong)] bg-[var(--surface)]">
                    <motion.div
                      className="h-full origin-left bg-[var(--accent)]"
                      initial={reduce ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: s.level / 100 }}
                      viewport={VIEWPORT}
                      transition={{ duration: 1.1, ease: EASE }}
                      style={{ width: `${s.level}%` }}
                    />
                    {[25, 50, 75].map((t) => (
                      <span
                        key={t}
                        aria-hidden
                        className="absolute top-0 h-full w-px bg-[var(--ground)]/70"
                        style={{ left: `${t}%` }}
                      />
                    ))}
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
