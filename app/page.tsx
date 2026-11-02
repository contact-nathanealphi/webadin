import Image from "next/image";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import Projects, { type ProjectData } from "@/components/site/projects";
import Skills, { type SkillData } from "@/components/site/skills";
import ContactForm from "@/components/site/contact-form";

// Halaman ini membaca database saat request, jadi tidak boleh di-prerender
export const instant = false;

export default async function Home() {
  // Database diakses saat request, bukan saat build
  await connection();

  const [profile, projects, skills, testimonials, certificates] = await Promise.all([
    prisma.profile.findFirst(),
    prisma.project.findMany({
      where: { isPublished: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.skill.findMany({ orderBy: [{ displayOrder: "asc" }, { level: "desc" }] }),
    prisma.testimonial.findMany({
      where: { isPublished: true },
      orderBy: { displayOrder: "asc" },
    }),
    prisma.certificate.findMany({ orderBy: [{ displayOrder: "asc" }, { issueDate: "desc" }] }),
  ]);

  const nama = profile?.name ?? "Sajida Patma Adinda";
  const waUrl = profile?.whatsappUrl ?? "https://wa.me/6281546015799";
  const emailUrl = `mailto:${profile?.email ?? "sajidafatmaadinda@gmail.com"}`;

  return (
    <div className="min-h-screen">
      <Header nama={nama} waUrl={waUrl} />

      <main>
        <Hero profile={profile} projectCount={projects.length} certCount={certificates.length} />

        <Section id="proyek" title="Proyek" note={projects.length ? `${projects.length} studi kasus` : undefined}>
          {projects.length ? (
            <Projects items={projects as ProjectData[]} />
          ) : (
            <p className="text-[var(--ink-soft)]">Belum ada proyek yang dipublikasikan.</p>
          )}
        </Section>

        <Section id="keahlian" title="Keahlian" note={skills.length ? "tingkat penguasaan" : undefined}>
          {skills.length ? (
            <Skills items={skills as SkillData[]} />
          ) : (
            <p className="text-[var(--ink-soft)]">Belum ada data keahlian.</p>
          )}
        </Section>

        {testimonials.length > 0 && (
          <Section id="testimoni" title="Kata Mereka">
            <div className="grid gap-4 md:grid-cols-2">
              {testimonials.map((t) => (
                <figure
                  key={t.id}
                  className="rounded-xl border-2 border-[var(--surface-strong)] bg-white p-6"
                >
                  <blockquote className="text-[15px] leading-relaxed">{t.quote}</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    {t.authorPhotoUrl && (
                      <Image
                        src={t.authorPhotoUrl}
                        alt=""
                        width={40}
                        height={40}
                        className="rounded-full object-cover"
                      />
                    )}
                    <span className="text-sm">
                      <span className="block font-bold">{t.authorName}</span>
                      <span className="text-[var(--ink-soft)]">
                        {t.authorRole} - {t.authorInstitution}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Section>
        )}

        <Section
          id="sertifikat"
          title="Sertifikat"
          note={certificates.length ? `${certificates.length} dokumen terverifikasi` : undefined}
        >
          {certificates.length ? (
            <ul className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((c) => (
                <li key={c.id} className="overflow-hidden rounded-xl border-2 border-[var(--surface-strong)] bg-white">
                  {c.fileUrl && /\.(png|jpe?g|webp|gif)$/i.test(c.fileUrl) ? (
                    <a href={c.fileUrl} target="_blank" rel="noopener noreferrer" className="block bg-[var(--surface)]">
                      {/* img biasa: rasio tiap sertifikat berbeda (portrait/landscape),
                          next/image dengan width/height tetap akan memicu layout shift */}
                      {/* eslint-disable-next-line @next/next/no-img-element -- dimensi file bervariasi, tidak bisa pakai width/height terkunci */}
                      <img
                        src={c.fileUrl}
                        alt={`Gambar sertifikat ${c.title}`}
                        loading="lazy"
                        className="h-auto w-full transition-transform duration-300 ease-out hover:scale-[1.02] motion-reduce:transition-none motion-reduce:hover:scale-100"
                      />
                    </a>
                  ) : (
                    c.fileUrl && (
                      <a
                        href={c.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block bg-[var(--surface)] px-5 py-8 text-center text-sm font-bold"
                      >
                        Buka dokumen
                      </a>
                    )
                  )}
                  <div className="flex items-baseline justify-between gap-3 px-5 py-4">
                    <span>
                      <span className="block text-[15px] font-semibold leading-snug">{c.title}</span>
                      <span className="mt-0.5 block text-sm text-[var(--ink-soft)]">{c.issuer}</span>
                    </span>
                    <span className="shrink-0 font-data text-xs text-[var(--ink-soft)]">
                      {new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" }).format(
                        c.issueDate,
                      )}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[var(--ink-soft)]">Belum ada sertifikat.</p>
          )}
        </Section>

        <Section id="kontak" title="Hubungi Saya">
          <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
            <ContactForm />
            <aside className="space-y-4">
              <h3 className="text-sm font-bold">Langsung terhubung</h3>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg bg-[var(--accent)] px-5 py-3.5 text-center text-[15px] font-bold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-pressed)]"
              >
                Chat via WhatsApp
              </a>
              <a
                href={emailUrl}
                className="block rounded-lg border-2 border-[var(--surface-strong)] px-5 py-3.5 text-center text-[15px] font-bold transition-colors hover:bg-[var(--surface)]"
              >
                {profile?.email ?? "sajidafatmaadinda@gmail.com"}
              </a>
              {profile?.phone && (
                <p className="font-data text-xs text-[var(--ink-soft)]">Telp: {profile.phone}</p>
              )}
              {profile?.cvFileUrl && (
                <a
                  href={profile.cvFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-sm font-bold underline underline-offset-4 hover:text-[var(--accent)]"
                >
                  Unduh CV (PDF)
                </a>
              )}
            </aside>
          </div>
        </Section>
      </main>

      <Footer nama={nama} />
    </div>
  );
}

function Header({ nama, waUrl }: { nama: string; waUrl: string }) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-[var(--surface-strong)] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3.5 md:px-8">
        <a href="#" className="font-display text-lg font-bold tracking-tight">
          {nama}
        </a>
        <nav className="order-last -mx-1 flex w-full gap-1 overflow-x-auto pb-1 text-sm font-semibold sm:order-none sm:mx-0 sm:w-auto sm:gap-6" aria-label="Navigasi bagian">
          <a href="#proyek" className="whitespace-nowrap px-2 py-1 text-[var(--ink-soft)] hover:text-[var(--ink)] sm:px-0">Proyek</a>
          <a href="#keahlian" className="whitespace-nowrap px-2 py-1 text-[var(--ink-soft)] hover:text-[var(--ink)] sm:px-0">Keahlian</a>
          <a href="#sertifikat" className="whitespace-nowrap px-2 py-1 text-[var(--ink-soft)] hover:text-[var(--ink)] sm:px-0">Sertifikat</a>
          <a href="#kontak" className="whitespace-nowrap px-2 py-1 text-[var(--ink-soft)] hover:text-[var(--ink)] sm:px-0">Kontak</a>
        </nav>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-pressed)]"
        >
          WhatsApp
        </a>
      </div>
    </header>
  );
}

function Hero({
  profile,
  projectCount,
  certCount,
}: {
  profile: Awaited<ReturnType<typeof prisma.profile.findFirst>>;
  projectCount: number;
  certCount: number;
}) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-4 pt-14 md:px-8 md:pt-20">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_auto]">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
            {profile?.name ?? "Sajida Patma Adinda"}
          </h1>
          <p className="mt-4 text-lg font-semibold text-[var(--ink-soft)] md:text-xl">
            {profile?.tagline ?? "Mahasiswa Teknik Sipil - struktur, gambar kerja, dan manajemen konstruksi"}
          </p>
          {profile?.bio && (
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed">{profile.bio}</p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#proyek"
              className="rounded-md bg-[var(--accent)] px-5 py-3 text-[15px] font-bold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-pressed)]"
            >
              Lihat proyek
            </a>
            {profile?.cvFileUrl ? (
              <a
                href={profile.cvFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border-2 border-[var(--ink)] px-5 py-3 text-[15px] font-bold transition-colors hover:bg-[var(--surface)]"
              >
                Unduh CV
              </a>
            ) : (
              <a
                href="#kontak"
                className="rounded-md border-2 border-[var(--ink)] px-5 py-3 text-[15px] font-bold transition-colors hover:bg-[var(--surface)]"
              >
                Hubungi saya
              </a>
            )}
          </div>
        </div>

        {/* Blok data bergaya title block gambar kerja */}
        <dl className="grid w-full max-w-xs grid-cols-2 gap-px overflow-hidden rounded-xl border-2 border-[var(--ink)] bg-[var(--ink)] font-data">
          <DataCell label="IPK" value={profile?.ipk != null ? profile.ipk.toFixed(2) : "-"} />
          <DataCell label="Proyek" value={String(projectCount)} />
          <DataCell label="Sertifikat" value={String(certCount)} />
          <DataCell label="Bidang" value="Sipil" />
        </dl>
      </div>
    </section>
  );
}

function DataCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white px-5 py-4">
      <dt className="text-xs uppercase tracking-wide text-[var(--ink-soft)]">{label}</dt>
      <dd className="mt-1 text-2xl font-bold">{value}</dd>
    </div>
  );
}

function Section({
  id,
  title,
  note,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-28 px-5 py-16 md:px-8 md:py-20">
      <div className="mb-8 flex items-baseline justify-between gap-6 border-b-2 border-[var(--ink)] pb-3">
        <h2 className="font-display text-2xl font-bold md:text-3xl">{title}</h2>
        {note && <span className="font-data text-xs text-[var(--ink-soft)]">{note}</span>}
      </div>
      {children}
    </section>
  );
}

function Footer({ nama }: { nama: string }) {
  return (
    <footer className="border-t-2 border-[var(--surface-strong)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-[var(--ink-soft)] md:px-8">
        <span>&copy; {new Date().getFullYear()} {nama}</span>
        <a href="/admin" className="font-semibold hover:text-[var(--ink)]">
          Masuk admin
        </a>
      </div>
    </footer>
  );
}
