"use client";
// Daftar proyek: grid kartu bergaya lembar gambar (nomor PRJ-xx, thumbnail,
// badge kategori, tag tools) + filter tab + modal studi kasus.
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { EASE, staggerContainer, fadeUp } from "@/lib/motion";

export type ProjectData = {
  id: string;
  title: string;
  category: "STRUKTUR" | "JALAN_TRANSPORTASI" | "MANAJEMEN_KONSTRUKSI";
  shortDescription: string;
  thumbnailUrl: string | null;
  problem: string;
  approach: string;
  challenge: string;
  result: string;
  tools: string[];
};

const CATEGORY_LABEL: Record<ProjectData["category"], string> = {
  STRUKTUR: "Struktur",
  JALAN_TRANSPORTASI: "Jalan & Transportasi",
  MANAJEMEN_KONSTRUKSI: "Manajemen Konstruksi",
};

const CASE_LABELS: Array<["problem" | "approach" | "challenge" | "result", string]> = [
  ["problem", "Soal lapangan"],
  ["approach" as const, "Pendekatan"],
  ["challenge", "Kendala"],
  ["result", "Hasil"],
];

export default function Projects({ items }: { items: ProjectData[] }) {
  const [filter, setFilter] = useState<"all" | ProjectData["category"]>("all");
  const [open, setOpen] = useState<ProjectData | null>(null);
  const reduce = useReducedMotion();

  const visible = filter === "all" ? items : items.filter((p) => p.category === filter);
  const categories = [...new Set(items.map((p) => p.category))];

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
          Semua ({items.length})
        </FilterChip>
        {categories.map((c) => (
          <FilterChip key={c} active={filter === c} onClick={() => setFilter(c)}>
            {CATEGORY_LABEL[c]} ({items.filter((p) => p.category === c).length})
          </FilterChip>
        ))}
      </div>

      <motion.ul
        layout={!reduce}
        variants={staggerContainer}
        initial={reduce ? false : "hidden"}
        animate={reduce ? "visible" : undefined}
        whileInView={reduce ? undefined : "visible"}
        viewport={{ once: true, amount: 0.15 }}
        className="mt-8 grid gap-4 sm:grid-cols-2"
      >
        <AnimatePresence mode="popLayout">
          {visible.map((p, i) => (
            <motion.li
              key={p.id}
              layout={!reduce}
              variants={fadeUp}
              initial={reduce ? false : "hidden"}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
              whileHover={reduce ? undefined : { y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              className="group relative flex flex-col border-2 border-[var(--surface-strong)] bg-white"
            >
              <button onClick={() => setOpen(p)} className="flex h-full flex-col text-left">
                {/* Nomor lembar ala gambar kerja */}
                <span className="absolute right-3 top-3 z-10 border border-[var(--surface-strong)] bg-white/90 px-1.5 py-0.5 font-data text-[10px] tracking-wide text-[var(--ink-soft)]">
                  PRJ-{String(i + 1).padStart(2, "0")}
                </span>

                <span className="relative block overflow-hidden border-b-2 border-[var(--surface-strong)] bg-[var(--surface)]">
                  {p.thumbnailUrl ? (
                    <Image
                      src={p.thumbnailUrl}
                      alt={`Dokumen gambar proyek: ${p.title}`}
                      width={640}
                      height={360}
                      className="aspect-[16/9] w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <span className="hatch-pink block aspect-[16/9] w-full" aria-hidden />
                  )}
                  {/* overlay navy tipis saat hover */}
                  <span
                    aria-hidden
                    className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{ background: "linear-gradient(180deg, transparent 55%, rgba(20,33,61,0.35) 100%)" }}
                  />
                </span>

                <span className="flex flex-1 flex-col p-5">
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-display text-lg font-bold leading-snug text-[var(--ink)]">
                      {p.title}
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="mt-1 shrink-0 text-[var(--accent)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                  <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--ink-soft)]">
                    {p.shortDescription}
                  </span>
                  <span className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="border-2 border-[var(--accent)]/40 px-2 py-0.5 font-data text-[10px] uppercase tracking-wide text-[var(--accent-pressed)]">
                      {CATEGORY_LABEL[p.category]}
                    </span>
                    {p.tools.slice(0, 3).map((t) => (
                      <span key={t} className="border border-[var(--surface-strong)] px-1.5 py-0.5 font-data text-[10px] text-[var(--ink-soft)]">
                        {t}
                      </span>
                    ))}
                    {p.tools.length > 3 && (
                      <span className="font-data text-[10px] text-[var(--ink-soft)]">
                        +{p.tools.length - 3}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <AnimatePresence>
        {open && <CaseSheet project={open} onClose={() => setOpen(null)} reduce={!!reduce} />}
      </AnimatePresence>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`relative border-2 px-4 py-2 text-sm font-semibold transition-colors ${
        active
          ? "border-[var(--accent)] text-[var(--on-accent)]"
          : "border-[var(--surface-strong)] bg-white text-[var(--ink)] hover:border-[var(--accent)]"
      }`}
    >
      {active && (
        <motion.span
          layoutId="filter-active-bg"
          className="absolute inset-0 bg-[var(--accent)]"
          transition={{ duration: 0.3, ease: EASE }}
        />
      )}
      <span className="relative">{children}</span>
    </button>
  );
}

// Modal studi kasus: satu "lembar" dengan blok keterangan seperti title block gambar
function CaseSheet({
  project,
  onClose,
  reduce,
}: {
  project: ProjectData;
  onClose: () => void;
  reduce: boolean;
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-end bg-[var(--ink)]/45 backdrop-blur-sm sm:place-items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-t-lg bg-white p-7 sm:rounded-none sm:border-2 sm:border-[var(--ink)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-data text-xs uppercase tracking-wide text-[var(--accent-pressed)]">
              {CATEGORY_LABEL[project.category]}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold leading-tight">{project.title}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="border-2 border-[var(--surface-strong)] p-1.5 text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <X size={16} />
          </button>
        </div>

        {project.thumbnailUrl && (
          <Image
            src={project.thumbnailUrl}
            alt={`Dokumen gambar proyek: ${project.title}`}
            width={640}
            height={420}
            className="mt-5 max-h-64 w-full border-2 border-[var(--surface-strong)] bg-[var(--surface)] object-contain"
          />
        )}

        <dl className="mt-6 space-y-5">
          {CASE_LABELS.map(([key, label]) => (
            <div key={key}>
              <dt className="font-data text-xs font-bold uppercase tracking-wide text-[var(--accent-pressed)]">
                {label}
              </dt>
              <dd className="mt-1 text-[15px] leading-relaxed">{project[key]}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 border-t-2 border-[var(--surface)] pt-4 font-data text-xs text-[var(--ink-soft)]">
          Peralatan: {project.tools.join(" / ")}
        </p>
      </motion.div>
    </motion.div>
  );
}
