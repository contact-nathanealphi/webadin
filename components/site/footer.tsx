"use client";
// Footer bergaya title block lembar gambar kerja: kotak-kotak Nama, Disiplin,
// Tahun, Skala, No. Lembar. Bidang plum gelap.

import { useLanguage } from "@/components/site/language-provider";

export default function Footer({
  nama,
  totalSheets = 4,
}: {
  nama: string;
  totalSheets?: number;
}) {
  const { t } = useLanguage();
  const sheetLabel = `${String(totalSheets).padStart(2, "0")}/${String(totalSheets).padStart(2, "0")}`;
  const cells: Array<[string, string]> = [
    [t.footer.name, nama],
    [t.footer.discipline, t.footer.disciplineVal],
    [t.footer.year, String(new Date().getFullYear())],
    [t.footer.scale, "1:1"],
    [t.footer.sheet, sheetLabel],
  ];

  return (
    <footer className="blueprint-grid border-t-2 border-[var(--ink)] text-white" style={{ background: "var(--ink)" }}>
      <div className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <div className="grid grid-cols-2 border-2 border-[var(--surface-strong)]/40 sm:grid-cols-5">
          {cells.map(([label, value], i) => (
            <div
              key={label}
              className={`px-4 py-3 transition-colors hover:bg-white/[0.04] ${
                i !== cells.length - 1 ? "sm:border-r" : ""
              } ${i % 2 === 0 ? "border-r" : ""} border-b border-[var(--surface-strong)]/30 last:border-b-0 sm:border-b-0`}
            >
              <p className="font-data text-[10px] uppercase tracking-[0.2em] text-[var(--surface-strong)]/60">
                {label}
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-[var(--surface-strong)]">{value}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 font-data text-xs uppercase tracking-wide text-[var(--surface-strong)]/50">
          {t.footer.copyright} &copy; {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
