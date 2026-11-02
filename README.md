# Webadin - Portofolio Sajida Patma Adinda

Backend + CMS admin panel + frontend publik untuk website portofolio mahasiswa Teknik Sipil.

**Stack:** Next.js 16 (App Router) - Prisma + PostgreSQL - JWT cookie (1 admin) - Tailwind CSS v4 - Zod - Resend (notifikasi email) - upload lokal/Supabase Storage.

## Struktur penting

| Lokasi | Isi |
|---|---|
| `prisma/schema.prisma` | 7 model: Profile, Project, Skill, Testimonial, Certificate, ContactMessage, AdminUser |
| `prisma/seed.ts` | Seed data nyata (profil, 6 proyek, 10 keahlian, 5 sertifikat) |
| `app/api/` | Route publik (`/api/profile`, `/api/projects`, dst.) + admin (`/api/admin/*`) + auth |
| `app/admin/` | Panel admin: login, dashboard, profile, projects, skills, testimonials, certificates, messages |
| `app/page.tsx` | Frontend publik (tema putih + pink cerah) |
| `proxy.ts` | Proteksi `/admin/*` dan `/api/admin/*` (redirect/401 jika belum login) |
| `lib/` | prisma client, session JWT, validasi Zod, upload, email, helper HTTP |
| `public/materi/` | PDF sertifikat, CV, dan gambar villa |

## Setup

1. **Install dependency**

   ```bash
   npm install
   ```

2. **Konfigurasi environment**

   ```bash
   cp .env.example .env
   ```

   Wajib diisi:
   - `DATABASE_URL` - connection string PostgreSQL (Supabase/Neon/self-hosted)
   - `JWT_SECRET` - string acak panjang, mis. `openssl rand -hex 32`
   - `ADMIN_EMAIL` dan `ADMIN_PASSWORD` - kredensial login admin (dipakai seed)

   Opsional (tanpa ini aplikasi tetap jalan):
   - `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` - notifikasi email form kontak (tanpa key, pesan tetap masuk ke database)
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` - upload ke Supabase Storage (tanpa ini file tersimpan di `public/uploads/`)

3. **Buat tabel database + isi data awal**

   ```bash
   npm run db:push    # alternatif: npm run db:migrate
   npm run db:seed
   ```

4. **Jalankan dev server**

   ```bash
   npm run dev
   ```

   - Frontend publik: http://localhost:3000
   - Admin panel: http://localhost:3000/admin (login pakai `ADMIN_EMAIL` / `ADMIN_PASSWORD`)
   - Prisma Studio: `npm run db:studio`

## Catatan

- Semua response API memakai format `{ success, data, error }`.
- Upload dibatasi image (jpg/png/webp/gif) dan PDF, maksimal 5 MB.
- Testimoni dari seed berstatus draft (tidak tampil) - ganti dengan testimoni asli lewat admin.
- Sertifikat ditampilkan sebagai gambar PNG hasil konversi dari PDF (`public/materi/img/`); sumber PDF asli tetap tersimpan di `public/materi/`.
