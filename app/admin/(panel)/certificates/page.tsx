"use client";
// /admin/certificates - CRUD sertifikat + unggah PDF/gambar hasil.
import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Field,
  Input,
  StatusLine,
  UploadField,
} from "@/components/admin/ui";
import { api } from "@/lib/api-client";

type Certificate = {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  fileUrl: string | null;
  displayOrder: number;
};

type Draft = Omit<Certificate, "id">;

const blank: Draft = {
  title: "",
  issuer: "",
  issueDate: "",
  fileUrl: null,
  displayOrder: 1,
};

function toDateInput(iso: string): string {
  return iso.slice(0, 10);
}

export default function CertificatesPage() {
  const [list, setList] = useState<Certificate[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    setList(await api<Certificate[]>("/api/admin/certificates"));
  }

  useEffect(() => {
    (async () => {
      try {
        setList(await api<Certificate[]>("/api/admin/certificates"));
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

  function startEdit(c: Certificate) {
    const { id, ...rest } = c;
    setEditingId(id);
    setDraft({ ...rest, issueDate: toDateInput(rest.issueDate) });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setError(null);
    const payload = { ...draft, issueDate: new Date(draft.issueDate).toISOString() };
    try {
      if (editingId) {
        await api(`/api/admin/certificates/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setNotice("Sertifikat diperbarui.");
      } else {
        await api("/api/admin/certificates", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice("Sertifikat ditambahkan.");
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

  async function remove(c: Certificate) {
    if (!confirm(`Hapus sertifikat "${c.title}"?`)) return;
    try {
      await api(`/api/admin/certificates/${c.id}`, { method: "DELETE" });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Sertifikat</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Daftar sertifikasi; file PDF/gambar bisa langsung dibuka dari beranda.
          </p>
        </div>
        {!draft && <Button onClick={startNew}>Tambah sertifikat</Button>}
      </div>

      <StatusLine error={error} notice={notice} />

      {draft ? (
        <form onSubmit={save}>
          <Card className="mt-6 max-w-2xl space-y-4">
            <h2 className="text-sm font-semibold">
              {editingId ? "Sunting sertifikat" : "Sertifikat baru"}
            </h2>
            <Field label="Judul">
              <Input
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Penerbit">
                <Input
                  required
                  value={draft.issuer}
                  onChange={(e) => setDraft({ ...draft, issuer: e.target.value })}
                />
              </Field>
              <Field label="Tanggal terbit">
                <Input
                  type="date"
                  required
                  value={draft.issueDate}
                  onChange={(e) => setDraft({ ...draft, issueDate: e.target.value })}
                />
              </Field>
              <Field label="Urutan tampil">
                <Input
                  type="number"
                  min="0"
                  value={draft.displayOrder}
                  onChange={(e) => setDraft({ ...draft, displayOrder: Number(e.target.value) })}
                />
              </Field>
            </div>
            <UploadField
              label="File sertifikat (PDF/gambar)"
              value={draft.fileUrl}
              onChange={(url) => setDraft({ ...draft, fileUrl: url })}
              accept="image/*,application/pdf"
            />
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
        <Card className="mt-6 overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Penerbit</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">File</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{c.title}</td>
                  <td className="px-4 py-3 text-neutral-600">{c.issuer}</td>
                  <td className="px-4 py-3 font-data text-neutral-600">
                    {toDateInput(c.issueDate)}
                  </td>
                  <td className="px-4 py-3">
                    {c.fileUrl ? (
                      <a
                        href={c.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[var(--accent)] underline"
                      >
                        Buka
                      </a>
                    ) : (
                      <span className="text-neutral-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button variant="secondary" onClick={() => startEdit(c)}>
                        Sunting
                      </Button>
                      <Button variant="danger" onClick={() => remove(c)}>
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                    Belum ada sertifikat.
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
