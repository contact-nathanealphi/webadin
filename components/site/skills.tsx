"use client";
// Keahlian gaya "bar pengukuran" gambar teknik: tick marks ala penggaris,
// terisi scaleX selaras dengan angka persen & jarum jangka sorong (vernier caliper) saat masuk viewport.

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  BarChart3,
  Building2,
  Calculator,
  HardHat,
  Hexagon,
  Map,
  Ruler,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { EASE, VIEWPORT } from "@/lib/motion";
import { useLanguage } from "@/components/site/language-provider";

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

function iconFor(cat: string): LucideIcon {
  for (const [re, icon] of CATEGORY_ICON) if (re.test(cat)) return icon;
  return Ruler;
}

function tierFor(level: number): string {
  if (level >= 85) return "Mahir";
  if (level >= 75) return "Terampil";
  if (level >= 65) return "Menengah";
  return "Dasar";
}

function countProjectsForSkill(skillName: string, projectTools: string[][]): number {
  if (!projectTools.length) return 0;
  const normalized = skillName.toLowerCase().trim();
  const tokens = normalized
    .split(/[/,&()\s]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !["dan", "the", "for"].includes(t));

  let count = 0;
  for (const tools of projectTools) {
    const joined = tools.join(" ").toLowerCase();
    if (joined.includes(normalized) || tokens.some((t) => joined.includes(t))) {
      count += 1;
    }
  }
  return count;
}

function SkillRow({
  skill: s,
  projectCount,
  reduce,
}: {
  skill: SkillData;
  projectCount: number;
  reduce: boolean;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, amount: "some" });
  const mv = useMotionValue(reduce ? s.level : 0);
  const pctText = useTransform(mv, (v) => `${Math.min(100, Math.max(0, Math.round(v)))}%`);
  const scaleX = useTransform(mv, (v) => Math.min(1, Math.max(0, v / 100)));
  const needleLeft = useTransform(mv, (v) => `${Math.min(100, Math.max(0, v))}%`);
  const tier = tierFor(s.level);
  const { t, tDyn } = useLanguage();
  const tierLabel =
    s.level >= 85
      ? t.skills.tiers.expert
      : s.level >= 75
        ? t.skills.tiers.proficient
        : s.level >= 65
          ? t.skills.tiers.intermediate
          : t.skills.tiers.basic;
  const tooltipText =
    projectCount > 0
      ? `${tierLabel} — ${t.skills.usedInPrefix} ${projectCount} ${t.skills.usedInSuffix}`
      : `${tierLabel} — ${t.skills.masteryPrefix} ${s.level}%`;
  void tier;

  useEffect(() => {
    if (reduce) {
      mv.set(s.level);
      return;
    }
    if (!inView) return;
    const controls = animate(mv, s.level, {
      type: "spring",
      stiffness: 68,
      damping: 14,
      mass: 0.9,
    });
    return () => controls.stop();
  }, [inView, mv, s.level, reduce]);

  return (
    <motion.li
      ref={ref}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
      className="group/skill relative"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-medium text-[var(--ink)] transition-colors duration-200 group-hover/skill:text-[var(--accent-pressed)]">
          {tDyn(s.name)}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="group/tier relative inline-flex">
            <button
              type="button"
              aria-label={tooltipText}
              className="cursor-help border border-transparent bg-[var(--surface)] px-1.5 py-0.5 font-data text-[10px] uppercase tracking-wider text-[var(--accent-pressed)] transition-colors hover:border-[var(--accent)]/40 focus-visible:border-[var(--accent)] focus-visible:outline-none"
            >
              {tierLabel}
              {projectCount > 0 ? ` · ${projectCount}P` : ""}
            </button>
            <span
              role="tooltip"
              className="pointer-events-none invisible absolute bottom-full right-0 z-40 mb-1.5 whitespace-nowrap border border-[var(--accent)]/40 bg-[var(--ink)] px-2.5 py-1 font-data text-[10px] tracking-wide text-white opacity-0 shadow-md transition-all duration-150 group-hover/tier:visible group-hover/tier:translate-y-0 group-hover/tier:opacity-100 group-focus-within/tier:visible group-focus-within/tier:translate-y-0 group-focus-within/tier:opacity-100 translate-y-1 motion-reduce:transition-none"
            >
              {tooltipText}
            </span>
          </span>
          <motion.span className="w-9 text-right font-data text-xs text-[var(--ink-soft)] transition-colors duration-200 group-hover/skill:text-[var(--ink)]">
            {pctText}
          </motion.span>
        </span>
      </div>
      {/* Bar pengukuran + jarum caliper vernier yang meluncur selaras dengan angka */}
      <div className="hatch-subtle relative mt-2.5 h-2.5 min-h-[6px] w-full border border-[var(--ink)]/20 bg-white">
        <div className="relative h-full w-full overflow-hidden">
          <motion.div
            style={{ scaleX }}
            className="h-full w-full origin-left bg-[var(--accent)] transition-colors duration-200 group-hover/skill:bg-[var(--accent-pressed)]"
          />
          {/* Tick marks overlay */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, transparent 0, transparent calc(25% - 1px), rgba(255,255,255,0.55) calc(25% - 1px), rgba(255,255,255,0.55) 25%)",
            }}
          />
        </div>
        <motion.span
          aria-hidden
          style={{ left: needleLeft }}
          className="pointer-events-none absolute -top-1.5 z-30 flex -translate-x-1/2 flex-col items-center"
        >
          <span className="h-0 w-0 border-x-[3.5px] border-t-[4.5px] border-x-transparent border-t-[var(--accent)] transition-colors duration-200 group-hover/skill:border-t-[var(--accent-pressed)] motion-reduce:transition-none" />
          <span className="h-3.5 w-[1.5px] origin-top bg-[var(--ink)]/80 transition-transform duration-200 group-hover/skill:scale-y-[1.18] motion-reduce:transform-none motion-reduce:transition-none" />
        </motion.span>
      </div>
      {/* Skala angka mikro penggaris baja */}
      <div
        aria-hidden
        className="mt-1 flex justify-between font-data text-[9px] tracking-wider text-[var(--ink-soft)]/65 transition-colors duration-200 group-hover/skill:text-[var(--ink)] motion-reduce:transition-none"
      >
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>
    </motion.li>
  );
}

type RadarAxis = {
  key: string;
  label: string;
  level: number;
  skill?: SkillData;
  isAux?: boolean;
};

function CategoryRadarChart({
  skills,
  projectTools,
  reduce,
}: {
  skills: SkillData[];
  projectTools: string[][];
  reduce: boolean;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const { t, tDyn } = useLanguage();

  // Bangun minimal 4 sumbu polar agar kategori dengan 1–2 keahlian tetap berbentuk radar utuh
  let axes: RadarAxis[];
  if (skills.length >= 3) {
    axes = skills.map((s) => ({
      key: s.id,
      label: tDyn(s.name),
      level: s.level,
      skill: s,
    }));
  } else if (skills.length === 2) {
    const [s0, s1] = skills;
    const avg = Math.round((s0.level + s1.level) / 2);
    const peak = Math.max(s0.level, s1.level);
    axes = [
      { key: s0.id, label: tDyn(s0.name), level: s0.level, skill: s0 },
      { key: "aux-avg", label: `AVG ${avg}%`, level: avg, isAux: true },
      { key: s1.id, label: tDyn(s1.name), level: s1.level, skill: s1 },
      { key: "aux-max", label: `MAX ${peak}%`, level: peak, isAux: true },
    ];
  } else {
    const [s0] = skills;
    if (!s0) return null;
    axes = [
      { key: s0.id, label: tDyn(s0.name), level: s0.level, skill: s0 },
      { key: "aux-r", label: `${s0.level}%`, level: s0.level, isAux: true },
      { key: "aux-b", label: "STD", level: s0.level, isAux: true },
      { key: "aux-l", label: `${s0.level}%`, level: s0.level, isAux: true },
    ];
  }

  const cx = 160;
  const cy = 125;
  const maxR = 66;
  const labelR = 84;
  const n = axes.length;

  const pointAt = (idx: number, ratio: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
      lx: cx + Math.cos(angle) * labelR,
      ly: cy + Math.sin(angle) * labelR,
      cos: Math.cos(angle),
    };
  };

  const ringPolygons = [0.25, 0.5, 0.75, 1].map((ratio) =>
    axes
      .map((_, i) => {
        const pt = pointAt(i, ratio);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(" "),
  );

  const dataPoints = axes.map((ax, i) => pointAt(i, Math.min(100, Math.max(0, ax.level)) / 100));
  const dataPolygon = dataPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");

  const activeSkill = skills.find((s) => s.id === activeId) ?? null;
  const activeCount = activeSkill ? countProjectsForSkill(activeSkill.name, projectTools) : 0;
  const activeTier = activeSkill
    ? activeSkill.level >= 85
      ? t.skills.tiers.expert
      : activeSkill.level >= 75
        ? t.skills.tiers.proficient
        : activeSkill.level >= 65
          ? t.skills.tiers.intermediate
          : t.skills.tiers.basic
    : "";

  return (
    <div className="px-4 py-4">
      <svg
        viewBox="0 0 320 250"
        className="mx-auto w-full max-w-[320px] select-none overflow-visible"
        role="img"
        aria-label={t.skills.viewRadar}
      >
        {/* Lingkaran batas kompas CAD tipis di luar kisi */}
        <circle
          cx={cx}
          cy={cy}
          r={maxR}
          fill="none"
          stroke="rgba(229,72,127,0.2)"
          strokeDasharray="3 3"
          strokeWidth={0.9}
        />
        {/* Poligon kisi konsentris 25/50/75/100% */}
        {ringPolygons.map((pts, idx) => (
          <polygon
            key={idx}
            points={pts}
            fill="none"
            stroke="rgba(42,15,31,0.12)"
            strokeWidth={idx === 3 ? 1.2 : 0.8}
          />
        ))}
        {/* Garis sumbu jari-jari */}
        {axes.map((ax, i) => {
          const outer = pointAt(i, 1);
          return (
            <line
              key={`axis-${ax.key}`}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(42,15,31,0.10)"
              strokeWidth={0.9}
            />
          );
        })}
        {/* Area data penguasaan */}
        <motion.polygon
          points={dataPolygon}
          fill="rgba(229,72,127,0.18)"
          stroke="var(--accent)"
          strokeWidth={2}
          initial={reduce ? false : { scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.48, ease: EASE }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
        {/* Titik simpul interaktif & label */}
        {axes.map((ax, i) => {
          const pt = dataPoints[i];
          const outer = pointAt(i, 1);
          const anchor =
            Math.abs(outer.cos) < 0.25 ? "middle" : outer.cos > 0 ? "start" : "end";
          const shortLabel = ax.label.length > 15 ? `${ax.label.slice(0, 14)}…` : ax.label;

          if (ax.isAux || !ax.skill) {
            return (
              <g key={ax.key} aria-hidden>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={2.5}
                  fill="#ffffff"
                  stroke="var(--accent)"
                  strokeWidth={1.2}
                />
                <text
                  x={outer.lx}
                  y={outer.ly + 3}
                  textAnchor={anchor}
                  className="fill-[var(--ink-soft)] font-data text-[8px]"
                >
                  {shortLabel}
                </text>
              </g>
            );
          }

          const skillId = ax.skill.id;
          const isActive = activeId === skillId;
          return (
            <g
              key={ax.key}
              onMouseEnter={() => setActiveId(skillId)}
              onMouseLeave={() => setActiveId(null)}
              onClick={() => setActiveId(isActive ? null : skillId)}
              className="cursor-pointer"
            >
              <circle cx={pt.x} cy={pt.y} r={12} fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 5 : 3.5}
                fill={isActive ? "var(--accent-pressed)" : "var(--accent)"}
                stroke="#ffffff"
                strokeWidth={1.5}
              />
              <text
                x={outer.lx}
                y={outer.ly + 3}
                textAnchor={anchor}
                className="fill-[var(--ink)] font-data text-[9px] font-medium"
              >
                {shortLabel}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Pill pemilih cepat untuk akses keyboard/sentuh + readout CAD */}
      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
        {skills.map((s) => {
          const isActive = activeId === s.id;
          return (
            <button
              key={`pill-${s.id}`}
              type="button"
              onMouseEnter={() => setActiveId(s.id)}
              onFocus={() => setActiveId(s.id)}
              onClick={() => setActiveId(isActive ? null : s.id)}
              className={`border px-2 py-0.5 font-data text-[10px] transition-colors ${
                isActive
                  ? "border-[var(--accent)] bg-[var(--accent)] font-semibold text-white"
                  : "border-[var(--surface-strong)] bg-[var(--surface)]/70 text-[var(--ink-soft)] hover:border-[var(--accent)]/60 hover:text-[var(--ink)]"
              }`}
            >
              {tDyn(s.name)} · {s.level}%
            </button>
          );
        })}
      </div>
      <p
        aria-live="polite"
        className="mt-3 border-t border-[var(--ink)]/10 pt-2 text-center font-data text-[10px] tracking-wide text-[var(--ink-soft)]"
      >
        {activeSkill
          ? `${tDyn(activeSkill.name)} · ${activeTier} · ${activeSkill.level}%${
              activeCount > 0
                ? ` (${t.skills.usedInPrefix} ${activeCount} ${t.skills.usedInSuffix})`
                : ""
            }`
          : t.skills.radarHint}
      </p>
    </div>
  );
}

export default function Skills({
  items,
  projectTools = [],
}: {
  items: SkillData[];
  projectTools?: string[][];
}) {
  const reduce = useReducedMotion();
  const [view, setView] = useState<"bar" | "radar">("bar");
  const { t, tDyn } = useLanguage();

  const grouped = items.reduce<Record<string, SkillData[]>>((acc, s) => {
    const key = s.category ?? "Lainnya";
    (acc[key] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div>
      {/* K1: Toggle tampilan Bar Penggaris <-> Radar SVG */}
      <div className="mb-5 flex justify-end">
        <div
          role="group"
          aria-label="Mode tampilan keahlian"
          className="inline-flex border-2 border-[var(--surface-strong)] bg-white p-0.5 font-data text-[11px]"
        >
          <button
            type="button"
            aria-pressed={view === "bar"}
            onClick={() => setView("bar")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold transition-colors ${
              view === "bar"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            <BarChart3 size={13} aria-hidden />
            <span>{t.skills.viewBar}</span>
          </button>
          <button
            type="button"
            aria-pressed={view === "radar"}
            onClick={() => setView("radar")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold transition-colors ${
              view === "radar"
                ? "bg-[var(--accent)] text-white"
                : "text-[var(--ink-soft)] hover:text-[var(--ink)]"
            }`}
          >
            <Hexagon size={13} aria-hidden />
            <span>{t.skills.viewRadar}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(grouped).map(([cat, skills], catIdx) => {
          const Icon = iconFor(cat);
          return (
            <motion.section
              key={cat}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: reduce ? 0 : 0.36, ease: EASE }}
              className="card-hover datum-dots relative border-2 border-[var(--surface-strong)] bg-white hover:border-[var(--accent)]/60"
            >
              {/* Sudut siku teknik pada panel schedule */}
              <span aria-hidden className="pointer-events-none absolute left-1 top-1 h-2.5 w-2.5 border-l-2 border-t-2 border-[var(--accent)]/55" />
              <span aria-hidden className="pointer-events-none absolute right-1 top-1 h-2.5 w-2.5 border-r-2 border-t-2 border-[var(--accent)]/55" />
              <span aria-hidden className="pointer-events-none absolute bottom-1 left-1 h-2.5 w-2.5 border-b-2 border-l-2 border-[var(--accent)]/55" />
              <span aria-hidden className="pointer-events-none absolute bottom-1 right-1 h-2.5 w-2.5 border-b-2 border-r-2 border-[var(--accent)]/55" />

              {/* Header ala tabel gambar: kode SPEC + label mono + ikon berbingkai */}
              <header className="flex items-center justify-between gap-3 border-b-2 border-[var(--ink)] bg-[var(--surface)]/85 px-4 py-2.5">
                <span className="flex items-center gap-2">
                  <span className="border border-[var(--ink)]/20 bg-white px-1.5 py-0.5 font-data text-[9px] font-semibold tracking-[0.14em] text-[var(--ink-soft)]">
                    SPEC-{String(catIdx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-data text-xs font-bold uppercase tracking-[0.15em] text-[var(--ink)]">
                    {tDyn(cat)}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-data text-[9px] uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                    {skills.length} {t.skills.itemUnit}
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center border border-[var(--accent)]/35 bg-white">
                    <Icon size={13} className="text-[var(--accent)]" aria-hidden />
                  </span>
                </span>
              </header>
              {view === "bar" ? (
                <ul className="space-y-4 px-4 py-4">
                  {skills.map((s) => (
                    <SkillRow
                      key={s.id}
                      skill={s}
                      projectCount={countProjectsForSkill(s.name, projectTools)}
                      reduce={!!reduce}
                    />
                  ))}
                </ul>
              ) : (
                <CategoryRadarChart
                  skills={skills}
                  projectTools={projectTools}
                  reduce={!!reduce}
                />
              )}
            </motion.section>
          );
        })}
      </div>
    </div>
  );
}
