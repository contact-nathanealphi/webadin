// Tipe dan label bersama untuk modul Proyek (dipakai projects.tsx & project-modal.tsx).
// Diletakkan di sini agar project-modal tidak mengimpor balik dari projects.tsx.

export type ProjectImage = { src: string; caption?: string };

export type ProjectData = {
  id: string;
  title: string;
  category: "STRUKTUR" | "JALAN_TRANSPORTASI" | "MANAJEMEN_KONSTRUKSI";
  shortDescription: string;
  thumbnailUrl: string | null;
  images?: ProjectImage[];
  problem: string;
  approach: string;
  challenge: string;
  result: string;
  tools: string[];
};

export const CATEGORY_LABEL: Record<ProjectData["category"], string> = {
  STRUKTUR: "Struktur",
  JALAN_TRANSPORTASI: "Jalan & Transportasi",
  MANAJEMEN_KONSTRUKSI: "Manajemen Konstruksi",
};

export const CASE_LABELS: Array<["problem" | "approach" | "challenge" | "result", string]> = [
  ["problem", "Soal lapangan"],
  ["approach", "Pendekatan"],
  ["challenge", "Kendala"],
  ["result", "Hasil"],
];
