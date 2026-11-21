"use client";
// /admin/profile - sunting profil singleton + unggah foto dan CV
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

type Profile = {
  name: string;
  tagline: string;
  bio: string;
  photoUrl: string | null;
  email: string;
  phone: string;
  linkedinUrl: string | null;
  cvFileUrl: string | null;
  cvFileUrlEn: string | null;
  ipk: number | null;
  whatsappUrl: string | null;
};

const empty: Profile = {
  name: "",
  tagline: "",
  bio: "",
  photoUrl: null,
  email: "",
  phone: "",
  linkedinUrl: null,
  cvFileUrl: null,
  cvFileUrlEn: null,
  ipk: null,
  whatsappUrl: null,
};

export default function ProfilePage() {
  const [form, setForm] = useState<Profile>(empty);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await api<Profile>("/api/admin/profile");
        if (data) setForm({ ...empty, ...data });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat profil");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  function set<K extends keyof Profile>(key: K, value: Profile[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await api("/api/admin/profile", {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          ipk: form.ipk === null ? null : Number(form.ipk),
        }),
      });
      setNotice("Tersimpan.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-sm text-neutral-500">Memuat profil...</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-bold">Profil</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Data ini tampil di beranda: nama, tagline, kontak, dan CV.
      </p>

      <form onSubmit={onSave}>
        <Card className="mt-6 space-y-4">
          <Field label="Nama lengkap">
            <Input required value={form.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Tagline">
            <Input required value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
          </Field>
          <Field label="Bio / Ringkasan">
            <Textarea required rows={6} value={form.bio} onChange={(e) => set("bio", e.target.value)} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email">
              <Input
                type="email"
                required
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>
            <Field label="Nomor telepon / WhatsApp" hint="Dipakai untuk tautan wa.me, format: 08xxxxxxxxxx">
              <Input required value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </Field>
            <Field label="URL WhatsApp">
              <Input
                value={form.whatsappUrl ?? ""}
                onChange={(e) => set("whatsappUrl", e.target.value || null)}
                placeholder="https://wa.me/62..."
              />
            </Field>
            <Field label="URL LinkedIn (opsional)">
              <Input
                value={form.linkedinUrl ?? ""}
                onChange={(e) => set("linkedinUrl", e.target.value || null)}
              />
            </Field>
            <Field label="IPK (opsional, 0 - 4)">
              <Input
                type="number"
                step="0.01"
                min="0"
                max="4"
                value={form.ipk ?? ""}
                onChange={(e) => set("ipk", e.target.value === "" ? null : Number(e.target.value))}
              />
            </Field>
          </div>

          <UploadField
            label="Foto profil"
            value={form.photoUrl}
            onChange={(url) => set("photoUrl", url)}
            accept="image/*"
          />
          <UploadField
            label="File CV — Bahasa Indonesia (PDF)"
            value={form.cvFileUrl}
            onChange={(url) => set("cvFileUrl", url)}
            accept="application/pdf"
          />
          <UploadField
            label="File CV — English (PDF, opsional)"
            value={form.cvFileUrlEn}
            onChange={(url) => set("cvFileUrlEn", url)}
            accept="application/pdf"
          />
          <p className="text-xs text-neutral-500">
            Otomatis dipakai saat pengunjung memilih bahasa EN. Jika kosong, tombol Unduh CV tetap memakai file CV Bahasa Indonesia.
          </p>

          <StatusLine error={error} notice={notice} />

          <Button type="submit" busy={busy}>
            Simpan profil
          </Button>
        </Card>
      </form>
    </div>
  );
}
