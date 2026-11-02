"use client";
// /admin/testimonials - CRUD testimoni + foto penulis.
import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Field,
  Input,
  StatusLine,
  Textarea,
  UploadField,
} from "@/components/admin/ui";
import { api } from "@/lib/api-client";

type Testimonial = {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string;
  authorInstitution: string;
  authorPhotoUrl: string | null;
  displayOrder: number;
  isPublished: boolean;
};

type Draft = Omit<Testimonial, "id">;

const blank: Draft = {
  quote: "",
  authorName: "",
  authorRole: "",
  authorInstitution: "",
  authorPhotoUrl: null,
  displayOrder: 1,
  isPublished: true,
};

export default function TestimonialsPage() {
  const [list, setList] = useState<Testimonial[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    setList(await api<Testimonial[]>("/api/admin/testimonials"));
  }

  useEffect(() => {
    (async () => {
      try {
        setList(await api<Testimonial[]>("/api/admin/testimonials"));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat data");
      }
    })();
  }, []);

  function startNew() {
    setEditingId(null);
    setDraft({ ...blank, displayOrder: list.length + 1 });
    setError(null);
    setNotice(null);
  }

  function startEdit(t: Testimonial) {
    const { id, ...rest } = t;
    setEditingId(id);
    setDraft(rest);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError(null);
    try {
      if (editingId) {
        await api(`/api/admin/testimonials/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(draft),
        });
        setNotice("Testimoni diperbarui.");
      } else {
        await api("/api/admin/testimonials", {
          method: "POST",
          body: JSON.stringify(draft),
        });
        setNotice("Testimoni ditambahkan.");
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

  async function remove(t: Testimonial) {
    if (!confirm(`Hapus testimoni dari ${t.authorName}?`)) return;
    try {
      await api(`/api/admin/testimonials/${t.id}`, { method: "DELETE" });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Testimoni</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Hanya testimoni terbit yang tampil di beranda. Gunakan kutipan asli.
          </p>
        </div>
        {!draft && <Button onClick={startNew}>Tambah testimoni</Button>}
      </div>

      {draft ? (
        <form onSubmit={save}>
          <Card className="mt-6 max-w-2xl space-y-4">
            <h2 className="text-sm font-semibold">
              {editingId ? "Sunting testimoni" : "Testimoni baru"}
            </h2>
            <Field label="Kutipan">
              <Textarea
                required
                rows={3}
                value={draft.quote}
                onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Nama penulis">
                <Input
                  required
                  value={draft.authorName}
                  onChange={(e) => setDraft({ ...draft, authorName: e.target.value })}
                />
              </Field>
              <Field label="Jabatan">
                <Input
                  required
                  value={draft.authorRole}
                  onChange={(e) => setDraft({ ...draft, authorRole: e.target.value })}
                />
              </Field>
              <Field label="Instansi">
                <Input
                  required
                  value={draft.authorInstitution}
                  onChange={(e) => setDraft({ ...draft, authorInstitution: e.target.value })}
                />
              </Field>
            </div>
            <UploadField
              label="Foto penulis (opsional)"
              value={draft.authorPhotoUrl}
              onChange={(url) => setDraft({ ...draft, authorPhotoUrl: url })}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.isPublished}
                onChange={(e) => setDraft({ ...draft, isPublished: e.target.checked })}
              />
              Tampilkan di beranda
            </label>
            <StatusLine error={error} notice={notice} />
            <div className="flex gap-2">
              <Button type="submit" busy={busy}>
                Simpan
              </Button>
              <Button type="button" variant="secondary" onClick={() => setDraft(null)}>
                Batal
              </Button>
            </div>
          </Card>
        </form>
      ) : (
        <div className="mt-6 space-y-4">
          {list.map((t) => (
            <Card key={t.id}>
              <div className="flex items-start gap-4">
                {t.authorPhotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={t.authorPhotoUrl}
                    alt={t.authorName}
                    className="h-11 w-11 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-strong)] text-sm font-bold">
                    {t.authorName.slice(0, 1)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-relaxed">&quot;{t.quote}&quot;</p>
                  <p className="mt-2 text-xs text-neutral-500">
                    {t.authorName} — {t.authorRole}, {t.authorInstitution}
                    {!t.isPublished && " (draf, tidak tampil)"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button variant="secondary" onClick={() => startEdit(t)}>
                    Sunting
                  </Button>
                  <Button variant="danger" onClick={() => remove(t)}>
                    Hapus
                  </Button>
                </div>
              </div>
            </Card>
          ))}
          {list.length === 0 && !error && (
            <p className="text-sm text-neutral-500">Belum ada testimoni.</p>
          )}
        </div>
      )}
    </div>
  );
}
