"use client";
// /admin/projects - kelola proyek: daftar, tambah, sunting, terbitkan, hapus.
import { useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  Field,
  Input,
  StatusLine,
  Textarea,
} from "@/components/admin/ui";
import { api, uploadFile } from "@/lib/api-client";

type Project = {
  id: string;
  title: string;
  category: "STRUKTUR" | "JALAN_TRANSPORTASI" | "MANAJEMEN_KONSTRUKSI";
  shortDescription: string;
  thumbnailUrl: string | null;
  galleryUrls: string[];
  problem: string;
  approach: string;
  challenge: string;
  result: string;
  tools: string[];
  displayOrder: number;
  isPublished: boolean;
};

type Draft = Omit<Project, "id">;

const blank: Draft = {
  title: "",
  category: "STRUKTUR",
  shortDescription: "",
  thumbnailUrl: null,
  galleryUrls: [],
  problem: "",
  approach: "",
  challenge: "",
  result: "",
  tools: [],
  displayOrder: 0,
  isPublished: true,
};

const categoryLabel: Record<Project["category"], string> = {
  STRUKTUR: "Struktur",
  JALAN_TRANSPORTASI: "Jalan & Transportasi",
  MANAJEMEN_KONSTRUKSI: "Manajemen Konstruksi",
};

export default function ProjectsPage() {
  const [list, setList] = useState<Project[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toolsText, setToolsText] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    setList(await api<Project[]>("/api/admin/projects"));
  }

  useEffect(() => {
    (async () => {
      try {
        setList(await api<Project[]>("/api/admin/projects"));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat data");
      }
    })();
  }, []);

  function startEdit(p: Project) {
    const { id, ...rest } = p;
    setEditingId(id);
    setDraft(rest);
    setToolsText(rest.tools.join(", "));
    setError(null);
    setNotice(null);
  }

  function startNew() {
    setEditingId(null);
    setDraft({ ...blank, displayOrder: list.length + 1 });
    setToolsText("");
    setError(null);
    setNotice(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError(null);
    const payload = {
      ...draft,
      tools: toolsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (editingId) {
        await api(`/api/admin/projects/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotice("Proyek diperbarui.");
      } else {
        await api("/api/admin/projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Proyek baru ditambahkan.");
      }
      await refresh();
      setDraft(null);
      setEditingId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    } finally {
      setBusy(false);
    }
  }

  async function remove(p: Project) {
    if (!confirm(`Hapus proyek "${p.title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await api(`/api/admin/projects/${p.id}`, { method: "DELETE" });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus");
    }
  }

  async function togglePublish(p: Project) {
    try {
      await api(`/api/admin/projects/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({ isPublished: !p.isPublished }),
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengubah status");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Proyek</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Studi kasus yang tampil di beranda, urut dari displayOrder terkecil.
          </p>
        </div>
        {!draft && <Button onClick={startNew}>Tambah proyek</Button>}
      </div>

      <StatusLine error={error} notice={notice} />

      {draft ? (
        <form onSubmit={save}>
          <Card className="mt-6 max-w-3xl space-y-4">
            <h2 className="text-sm font-semibold">
              {editingId ? "Sunting proyek" : "Proyek baru"}
            </h2>

            <Field label="Judul">
              <Input
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Kategori">
                <select
                  value={draft.category}
                  onChange={(e) =>
                    setDraft({ ...draft, category: e.target.value as Project["category"] })
                  }
                  className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm"
                >
                  {Object.entries(categoryLabel).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Urutan tampil">
                <Input
                  type="number"
                  min="0"
                  value={draft.displayOrder}
                  onChange={(e) => setDraft({ ...draft, displayOrder: Number(e.target.value) })}
                />
              </Field>
              <Field label="Status">
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={draft.isPublished}
                    onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
                  />
                  Tampilkan di beranda
                </label>
              </Field>
            </div>

            <Field label="Deskripsi singkat (untuk kartu)">
              <Textarea
                required
                rows={2}
                value={draft.shortDescription}
                onChange={(e) => setDraft({ ...draft, shortDescription: e.target.value })}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Masalah / konteks">
                <Textarea
                  required
                  value={draft.problem}
                  onChange={(e) => setDraft({ ...draft, problem: e.target.value })}
                />
              </Field>
              <Field label="Pendekatan">
                <Textarea
                  required
                  value={draft.approach}
                  onChange={(e) => setDraft({ ...draft, approach: e.target.value })}
                />
              </Field>
              <Field label="Kendala">
                <Textarea
                  required
                  value={draft.challenge}
                  onChange={(e) => setDraft({ ...draft, challenge: e.target.value })}
                />
              </Field>
              <Field label="Hasil">
                <Textarea
                  required
                  value={draft.result}
                  onChange={(e) => setDraft({ ...draft, result: e.target.value })}
                />
              </Field>
            </div>

            <Field label="Tools / software" hint="Pisahkan dengan koma, mis: ETABS, AutoCAD, SAP2000">
              <Input value={toolsText} onChange={(e) => setToolsText(e.target.value)} />
            </Field>

            <Field
              label="Galeri Foto Proyek"
              hint="Bisa unggah lebih dari 1 foto, pilih foto sampul utama, atau hapus foto lama."
            >
              <div className="space-y-3">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (files.length === 0) return;
                    setUploadingPhotos(true);
                    setError(null);
                    try {
                      const uploaded = await Promise.all(files.map((f) => uploadFile(f)));
                      const newUrls = uploaded.map((u) => u.url);
                      setDraft((prev) => {
                        if (!prev) return prev;
                        const existing = [prev.thumbnailUrl, ...(prev.galleryUrls ?? [])].filter(
                          (u): u is string => Boolean(u),
                        );
                        const merged = [...new Set([...existing, ...newUrls])];
                        return {
                          ...prev,
                          thumbnailUrl: merged[0] ?? null,
                          galleryUrls: merged.slice(1),
                        };
                      });
                    } catch (err) {
                      setError(err instanceof Error ? err.message : "Gagal mengunggah foto");
                    } finally {
                      setUploadingPhotos(false);
                      if (photoInputRef.current) photoInputRef.current.value = "";
                    }
                  }}
                />

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={uploadingPhotos}
                    onClick={() => photoInputRef.current?.click()}
                  >
                    {uploadingPhotos ? "Mengunggah..." : "+ Tambah Foto"}
                  </Button>
                </div>

                {(() => {
                  const allPhotos = [draft.thumbnailUrl, ...(draft.galleryUrls ?? [])].filter(
                    (u): u is string => Boolean(u),
                  );
                  const uniquePhotos = [...new Set(allPhotos)];
                  if (uniquePhotos.length === 0) {
                    return <p className="text-xs text-neutral-400">Belum ada foto proyek.</p>;
                  }
                  return (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {uniquePhotos.map((url, idx) => {
                        const isCover = url === draft.thumbnailUrl;
                        return (
                          <div
                            key={`${url}-${idx}`}
                            className="overflow-hidden rounded-md border border-neutral-200 bg-neutral-50"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={url} alt={`Foto ${idx + 1}`} className="aspect-[4/3] w-full object-cover" />
                            <div className="flex items-center justify-between gap-1 border-t border-neutral-200 bg-white px-2 py-1.5">
                              {isCover ? (
                                <span className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-pressed)]">
                                  Sampul
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const rest = uniquePhotos.filter((u) => u !== url);
                                    setDraft({ ...draft, thumbnailUrl: url, galleryUrls: rest });
                                  }}
                                  className="text-[11px] font-medium text-neutral-600 hover:text-[var(--accent)]"
                                >
                                  Jadikan sampul
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const remaining = uniquePhotos.filter((u) => u !== url);
                                  setDraft({
                                    ...draft,
                                    thumbnailUrl: remaining[0] ?? null,
                                    galleryUrls: remaining.slice(1),
                                  });
                                }}
                                className="text-[11px] font-medium text-red-600 hover:underline"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </Field>

            <div className="flex gap-2">
              <Button type="submit" busy={busy}>
                {editingId ? "Simpan perubahan" : "Tambah proyek"}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setDraft(null)}>
                Batal
              </Button>
            </div>
          </Card>
        </form>
      ) : (
        <Card className="mt-6 overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Urutan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 text-neutral-600">{categoryLabel[p.category]}</td>
                  <td className="px-4 py-3 font-data text-neutral-600">{p.displayOrder}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.isPublished
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {p.isPublished ? "Terbit" : "Draf"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button variant="secondary" onClick={() => startEdit(p)}>
                        Sunting
                      </Button>
                      <Button variant="secondary" onClick={() => togglePublish(p)}>
                        {p.isPublished ? "Sembunyikan" : "Terbitkan"}
                      </Button>
                      <Button variant="danger" onClick={() => remove(p)}>
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                    Belum ada proyek. Klik &quot;Tambah proyek&quot; untuk memulai.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
