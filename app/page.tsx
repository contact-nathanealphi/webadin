import Image from "next/image";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/site/navbar";
import Hero from "@/components/site/hero";
import Projects from "@/components/site/projects";
import Skills, { type SkillData } from "@/components/site/skills";
import Certificates from "@/components/site/certificates";
import ContactPanel from "@/components/site/contact-panel";
import Footer from "@/components/site/footer";
import BackToTop from "@/components/site/back-to-top";
import ElevationRuler from "@/components/site/elevation-ruler";
import CadCursor from "@/components/site/cad-cursor";
import SectionHeading from "@/components/site/section-heading";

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

  return (
    <div className="min-h-screen">
      <Navbar nama={nama} waUrl={waUrl} />

      <main>
        <Hero
          profile={profile ?? {}}
          projectCount={projects.length}
          certCount={certificates.length}
        />

        <Section id="proyek" num="01" title="Proyek" note={projects.length ? `${projects.length} studi kasus` : undefined}>
          {projects.length ? (
            <Projects
              waUrl={waUrl}
              items={projects.map((p) => ({
                ...p,
                // Gambar dokumentasi hanya bila ada thumbnail; proyek lain tanpa gambar.
                images: p.thumbnailUrl ? [{ src: p.thumbnailUrl }] : undefined,
              }))}
            />
          ) : (
            <p className="text-[var(--ink-soft)]">Belum ada proyek yang dipublikasikan.</p>
          )}
        </Section>

        <Section id="keahlian" num="02" title="Keahlian" tone="tinted" note={skills.length ? "tingkat penguasaan" : undefined}>
          {skills.length ? (
            <Skills items={skills as SkillData[]} />
          ) : (
            <p className="text-[var(--ink-soft)]">Belum ada data keahlian.</p>
          )}
        </Section>

        {testimonials.length > 0 && (
          <Section id="testimoni" num="03" title="Kata Mereka">
            <div className="grid gap-4 md:grid-cols-2">
              {testimonials.map((t) => (
                <figure
                  key={t.id}
                  className="card-hover border-2 border-[var(--surface-strong)] bg-white p-6"
                >
                  <blockquote className="text-[15px] leading-relaxed">{t.quote}</blockquote>
                  <figcaption className="mt-4 flex items-center gap-3">
                    {t.authorPhotoUrl && (
                      <Image
                        src={t.authorPhotoUrl}
                        alt=""
                        width={40}
                        height={40}
                        unoptimized={/^https?:\/\//i.test(t.authorPhotoUrl)}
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
          num={testimonials.length > 0 ? "04" : "03"}
          title="Sertifikat"
          tone={testimonials.length > 0 ? "tinted" : "plain"}
          note={certificates.length ? `${certificates.length} dokumen terverifikasi` : undefined}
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
          <ContactPanel waUrl={waUrl} phone={phone} email={email} cvUrl={profile?.cvFileUrl ?? null} />
        </Section>
      </main>

      <Footer nama={nama} totalSheets={testimonials.length > 0 ? 5 : 4} />
      <ElevationRuler hasTestimonials={testimonials.length > 0} />
      <BackToTop />
      <CadCursor />
    </div>
  );
}

function Section({
  id,
  num,
  title,
  note,
  tone = "plain",
  children,
}: {
  id: string;
  num: string;
  title: string;
  note?: string;
  tone?: "plain" | "tinted";
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-28 px-5 py-16 md:px-8 md:py-20 ${tone === "tinted" ? "bg-[var(--surface)]" : ""}`}
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading num={num} title={title} note={note} />
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
