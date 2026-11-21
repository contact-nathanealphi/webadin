// Skema validasi Zod untuk semua input API & form
import { z } from "zod";

export const categoryEnum = z.enum([
  "STRUKTUR",
  "JALAN_TRANSPORTASI",
  "MANAJEMEN_KONSTRUKSI",
]);

export const loginSchema = z.object({
  // Nama pengguna login admin: bebas (nickname/identifier), tidak harus format email
  email: z.string().min(3, "Nama pengguna minimal 3 karakter").max(120),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const profileSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(120),
  tagline: z.string().min(1).max(200),
  bio: z.string().min(1),
  photoUrl: z.string().url().or(z.string().startsWith("/")).nullable().optional(),
  email: z.string().email("Email tidak valid"),
  phone: z.string().min(6).max(20),
  linkedinUrl: z.string().url().nullable().optional(),
  cvFileUrl: z.string().url().or(z.string().startsWith("/")).nullable().optional(),
  cvFileUrlEn: z.string().url().or(z.string().startsWith("/")).nullable().optional(),
  ipk: z.number().min(0).max(4).nullable().optional(),
  whatsappUrl: z.string().url().nullable().optional(),
});

export const projectCreateSchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").max(160),
  category: categoryEnum,
  shortDescription: z.string().min(1).max(400),
  thumbnailUrl: z.string().url().or(z.string().startsWith("/")).nullable().optional(),
  galleryUrls: z.array(z.string().url().or(z.string().startsWith("/"))).max(20).default([]),
  problem: z.string().min(1, "Isi bagian masalah"),
  approach: z.string().min(1, "Isi bagian pendekatan"),
  challenge: z.string().min(1, "Isi bagian kendala"),
  result: z.string().min(1, "Isi bagian hasil"),
  tools: z.array(z.string().min(1)).max(20).default([]),
  displayOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

// Semua field opsional untuk PATCH/PUT sebagian
export const projectUpdateSchema = projectCreateSchema.partial();

export const skillSchema = z.object({
  name: z.string().min(1, "Nama skill wajib diisi").max(80),
  level: z.number().int().min(0).max(100),
  category: z.string().max(80).nullable().optional(),
  displayOrder: z.number().int().min(0).default(0),
});

export const skillUpdateSchema = skillSchema.partial();

export const testimonialSchema = z.object({
  quote: z.string().min(1, "Isi kutipan testimoni").max(1000),
  authorName: z.string().min(1).max(120),
  authorRole: z.string().min(1).max(120),
  authorInstitution: z.string().min(1).max(160),
  authorPhotoUrl: z.string().url().or(z.string().startsWith("/")).nullable().optional(),
  displayOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const testimonialUpdateSchema = testimonialSchema.partial();

export const certificateSchema = z.object({
  title: z.string().min(1, "Judul sertifikat wajib diisi").max(240),
  issuer: z.string().min(1).max(160),
  issueDate: z.coerce.date({ error: "Tanggal tidak valid" }),
  fileUrl: z.string().url().or(z.string().startsWith("/")).nullable().optional(),
  displayOrder: z.number().int().min(0).default(0),
});

export const certificateUpdateSchema = certificateSchema.partial();

export const contactSchema = z.object({
  senderName: z.string().min(1, "Nama wajib diisi").max(120),
  senderEmail: z.string().email("Email tidak valid"),
  message: z.string().min(10, "Pesan minimal 10 karakter").max(5000),
});

export const reorderSchema = z.object({
  ids: z.array(z.string().min(1)).min(1),
});
