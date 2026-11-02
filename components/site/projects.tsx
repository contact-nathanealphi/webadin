"use client";
// Daftar proyek + filter kategori + modal studi kasus.
import Image from "next/image";
import { useState } from "react";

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

      <ol className="mt-8">
        {visible.map((p) => (
          <li key={p.id} className="border-b-2 border-[var(--surface)] first:border-t-2">
            <button
              onClick={() => setOpen(p)}
              className="group flex w-full items-start gap-4 py-6 text-left transition-colors hover:bg-[var(--surface)]/60"
            >
              {p.thumbnailUrl && (
                <Image
                  src={p.thumbnailUrl}
                  alt=""
                  width={160}
                  height={112}
                  className="hidden h-24 w-36 shrink-0 rounded-md border-2 border-[var(--surface-strong)] bg-white object-contain sm:block"
                />
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl font-semibold text-[var(--ink)] md:text-2xl">
                  {p.title}
                </span>
                <span className="mt-1.5 block max-w-3xl text-[15px] leading-relaxed text-[var(--ink-soft)]">
                  {p.shortDescription}
                </span>
                <span className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-data text-xs text-[var(--ink-soft)]">
                  {p.tools.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </span>
              <span className="whitespace-nowrap border-2 border-[var(--surface-strong)] bg-[var(--surface)] px-2.5 py-1 font-data text-[11px] uppercase tracking-wide">
                {CATEGORY_LABEL[p.category]}
              </span>
            </button>
          </li>
        ))}
      </ol>

      {open && (
        <CaseSheet
          project={open}
          onClose={() => setOpen(null)}
        />
      )}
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
      className={`rounded-sm border-2 px-4 py-2 text-sm font-semibold transition-colors ${
        active
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
          : "border-[var(--surface-strong)] bg-white text-[var(--ink)] hover:border-[var(--ink)]"
      }`}
    >
      {children}
    </button>
  );
}

// Modal studi kasus: satu "lembar" dengan blok keterangan seperti title block gambar
function CaseSheet({ project, onClose }: { project: ProjectData; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-end bg-black/40 sm:place-items-center sm:p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
        className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-t-lg bg-white p-7 sm:rounded-lg sm:border-2 sm:border-[var(--ink)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[var(--ink-soft)]">
              {CATEGORY_LABEL[project.category]}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold leading-tight">
              {project.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="border-2 border-[var(--surface-strong)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold hover:border-[var(--ink)]"
          >
            Tutup
          </button>
        </div>

        {project.thumbnailUrl && (
          <Image
            src={project.thumbnailUrl}
            alt={`Dokumen gambar proyek: ${project.title}`}
            width={640}
            height={420}
            className="mt-5 max-h-64 w-full rounded-lg border-2 border-[var(--surface-strong)] bg-white object-contain"
          />
        )}

        <dl className="mt-6 space-y-5">
          {CASE_LABELS.map(([key, label]) => (
            <div key={key}>
              <dt className="font-data text-xs font-bold uppercase tracking-wide text-[var(--accent)]">
                {label}
              </dt>
              <dd className="mt-1 text-[15px] leading-relaxed">{project[key]}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 border-t-2 border-[var(--surface)] pt-4 font-data text-xs text-[var(--ink-soft)]">
          Peralatan: {project.tools.join(" / ")}
        </p>
      </div>
    </div>
  );
}
