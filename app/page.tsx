import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/site/navbar";
import Hero from "@/components/site/hero";
import Projects from "@/components/site/projects";
import Skills, { type SkillData } from "@/components/site/skills";
import Certificates from "@/components/site/certificates";
import ContactPanel from "@/components/site/contact-panel";
import TestimonialsCarousel from "@/components/site/testimonials-carousel";
import Footer from "@/components/site/footer";
import BackToTop from "@/components/site/back-to-top";
import ElevationRuler from "@/components/site/elevation-ruler";
import CadCursor from "@/components/site/cad-cursor";
import SectionHeading, { type SectionKey } from "@/components/site/section-heading";
import { LanguageProvider } from "@/components/site/language-provider";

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
  const email = profile?.email ?? "sajidafatmaadinda@gmail.com";
  const phone = profile?.phone ?? "0815-4601-5799";

  // Kumpulkan seluruh teks dinamis dari DB agar otomatis ikut terjemah saat user klik EN.
  const dynamicTexts: string[] = [
    profile?.tagline ?? "Perencana Struktur, Drafter & Pengawas Lapangan",
    profile?.bio ??
      "Setiap proyek yang baik dimulai dari perencanaan yang matang dan pengawasan yang konsisten. Saya Sajida, lulusan Teknik Sipil Universitas Mataram (IPK 3,65): teliti di gambar, disiplin di lapangan, rapi di laporan. Terbiasa memegang beberapa proyek paralel dan menjaga mutu tetap terkendali. Terbuka untuk posisi penuh waktu maupun kolaborasi proyek, mari berdiskusi.",
    ...projects.flatMap((p) => [p.title, p.shortDescription, p.problem, p.approach, p.challenge, p.result]),
    ...skills.flatMap((s) => [s.category ?? "Lainnya", s.name]),
    ...testimonials.flatMap((t) => [t.quote, t.authorRole, t.authorInstitution]),
    ...certificates.flatMap((c) => [c.title, c.issuer]),
  ];

  return (
    <LanguageProvider dynamicTexts={dynamicTexts}>
      <div className="min-h-screen">
        <Navbar nama={nama} waUrl={waUrl} />

        <main>
          <Hero
            profile={profile ?? {}}
            projectCount={projects.length}
            certCount={certificates.length}
          />

          <Section
            id="proyek"
            num="01"
            title="Proyek"
            note={projects.length ? `${projects.length} studi kasus` : undefined}
            noteCount={projects.length || undefined}
          >
          {projects.length ? (
            <Projects
              waUrl={waUrl}
              items={projects.map((p) => {
                const allImgs = [p.thumbnailUrl, ...(p.galleryUrls ?? [])].filter(
                  (u): u is string => Boolean(u),
                );
                const uniqueImgs = [...new Set(allImgs)];
                return {
                  ...p,
                  images: uniqueImgs.length > 0 ? uniqueImgs.map((src) => ({ src })) : undefined,
                };
              })}
            />
          ) : (
            <p className="text-[var(--ink-soft)]">Belum ada proyek yang dipublikasikan.</p>
          )}
        </Section>

        <Section id="keahlian" num="02" title="Keahlian" tone="tinted" note={skills.length ? "tingkat penguasaan" : undefined}>
          {skills.length ? (
            <Skills items={skills as SkillData[]} projectTools={projects.map((p) => p.tools)} />
          ) : (
            <p className="text-[var(--ink-soft)]">Belum ada data keahlian.</p>
          )}
        </Section>

        {testimonials.length > 0 && (
          <Section id="testimoni" num="03" title="Kata Mereka">
            <TestimonialsCarousel items={testimonials} />
          </Section>
        )}

        <Section
          id="sertifikat"
          num={testimonials.length > 0 ? "04" : "03"}
          title="Sertifikat"
          tone={testimonials.length > 0 ? "tinted" : "plain"}
          note={certificates.length ? `${certificates.length} dokumen terverifikasi` : undefined}
          noteCount={certificates.length || undefined}
        >
          {certificates.length ? (
            <Certificates
              items={certificates.map((c) => ({
                id: c.id,
                title: c.title,
                issuer: c.issuer,
                issueDate: c.issueDate,
                fileUrl: c.fileUrl,
                rotate: c.rotate,
              }))}
            />
          ) : (
            <p className="text-[var(--ink-soft)]">Belum ada sertifikat.</p>
          )}
        </Section>

        {/* Panel kontak: heading kontras tinggi di atas kertas, panel gelap menonjol di atas footer */}
        <Section
          id="kontak"
          num={testimonials.length > 0 ? "05" : "04"}
          title="Hubungi Saya"
          note="respon cepat"
          tone={testimonials.length > 0 ? "plain" : "tinted"}
        >
          <ContactPanel
            waUrl={waUrl}
            phone={phone}
            email={email}
            cvUrl={profile?.cvFileUrl ?? null}
            cvUrlEn={profile?.cvFileUrlEn ?? null}
          />
        </Section>
      </main>

      <Footer nama={nama} totalSheets={testimonials.length > 0 ? 5 : 4} />
      <ElevationRuler hasTestimonials={testimonials.length > 0} />
      <BackToTop />
      <CadCursor />
      </div>
    </LanguageProvider>
  );
}

function Section({
  id,
  num,
  title,
  note,
  noteCount,
  tone = "plain",
  children,
}: {
  id: SectionKey;
  num: string;
  title: string;
  note?: string;
  noteCount?: number;
  tone?: "plain" | "tinted";
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-28 py-16 pl-5 pr-14 sm:px-5 md:py-20 md:pl-8 md:pr-20 lg:pr-24 2xl:pr-8 ${tone === "tinted" ? "bg-[var(--surface)]" : ""}`}
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading num={num} title={title} note={note} sectionKey={id} noteCount={noteCount} />
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
