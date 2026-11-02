// Seed database dengan data nyata Sajida Patma Adinda (dijalankan: npm run db:seed)
// Kredensial admin dibaca dari .env: ADMIN_EMAIL & ADMIN_PASSWORD.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ganti-password-ini";
  if (adminPassword === "ganti-password-ini") {
    console.warn("[seed] WARNING: ADMIN_PASSWORD masih memakai nilai contoh .env.example");
  }

  // 1. Akun admin tunggal. Hash selalu disegarkan dari .env agar
  // "ubah ADMIN_PASSWORD lalu seed ulang" benar-benar mengganti password login.
  const adminHash = await bcrypt.hash(adminPassword, 12);
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminHash },
    create: { email: adminEmail, passwordHash: adminHash },
  });

  // 2. Profil (singleton)
  const profileData = {
    name: "Sajida Patma Adinda",
    tagline: "Perencana Struktur, Drafter & Pengawas Lapangan",
    bio: "Setiap proyek yang baik dimulai dari perencanaan yang matang dan pengawasan yang konsisten. Saya Sajida, lulusan Teknik Sipil Universitas Mataram (IPK 3,65): teliti di gambar, disiplin di lapangan, rapi di laporan. Terbiasa memegang beberapa proyek paralel dan menjaga mutu tetap terkendali. Terbuka untuk posisi penuh waktu maupun kolaborasi proyek, mari berdiskusi.",
    photoUrl: "/materi/img/foto-sajida.jpg",
    email: "sajidafatmaadinda@gmail.com",
    phone: "081546015799",
    linkedinUrl: null,
    cvFileUrl: "/materi/cv-sajida.pdf",
    ipk: 3.65,
    whatsappUrl: "https://wa.me/6281546015799",
  };
  const existingProfile = await prisma.profile.findFirst();
  if (existingProfile) {
    await prisma.profile.update({ where: { id: existingProfile.id }, data: profileData });
  } else {
    await prisma.profile.create({ data: profileData });
  }

  // 3. Proyek (studi kasus, disusun dari CV + gambar kerja yang diberikan)
  const projects = [
    {
      title: "Drafter & Insinyur Struktur Proyek Villa 2 Lantai",
      category: "STRUKTUR" as const,
      thumbnailUrl: "/materi/img/layout-villa.png",
      shortDescription:
        "Gambar kerja arsitektur, struktur, dan MEP serta laporan perhitungan struktur untuk villa di Lombok, PT Samudra Banyu Biru Pratama.",
      problem:
        "Perlu menyusun dokumen gambar kerja lengkap (arsitektur, struktur, MEP) dan dasar perhitungan struktur untuk villa dua lantai, dari layout denah hingga potongan melintang dengan level lantai, plafon, dan atap yang konsisten.",
      approach:
        "Menyusun layout denah dan potongan pada skala kerja, menetapkan level struktur (beam top, ceiling, rooftop) per lantai, lalu membuat laporan analisis dan perhitungan struktur sebagai dasar keputusan desain.",
      challenge:
        "Menjaga konsistensi elevasi antar-disiplin (arsitektur vs struktur vs MEP) dan memastikan gambar perencanaan diposisikan sebagai acuan, dengan kewajiban shop drawing dari kontraktor sesuai kondisi lapangan.",
      result:
        "Set gambar kerja (layout, potongan, detail level) dan laporan perhitungan struktur tersusun untuk PT Samudra Banyu Biru Pratama; dokumen menjadi acuan pelaksanaan di lapangan.",
      tools: ["AutoCAD", "SAP2000", "ETABS"],
      displayOrder: 1,
      isPublished: true,
    },
    {
      title: "Pengawasan Lapangan 4 Proyek Konstruksi Paralel",
      category: "MANAJEMEN_KONSTRUKSI" as const,
      shortDescription:
        "Pengawasan mutu, pelaporan progres, revisi RAB (CCO), dan gambar CCO untuk empat proyek yang berjalan bersamaan.",
      problem:
        "Empat proyek konstruksi berjalan paralel dengan kebutuhan laporan harian-mingguan-bulanan yang akurat dan terkendali secara waktu.",
      approach:
        "Mengawasi pelaksanaan terhadap gambar kerja, spesifikasi, dan jadwal; menyusun dokumentasi progres; membuat revisi RAB dan gambar untuk perubahan pekerjaan (CCO); menginput data ke sistem web pelaporan.",
      challenge:
        "Menjaga akurasi dan konsistensi data antar-proyek saat perubahan pekerjaan (CCO) masuk bersamaan pada beberapa lokasi.",
      result:
        "Seluruh laporan proyek terdokumentasi, revisi RAB dan gambar CCO tersusun, dan progres terpantau melalui sistem web.",
      tools: ["Microsoft Excel", "AutoCAD", "Sistem Web Pelaporan"],
      displayOrder: 2,
      isPublished: true,
    },
    {
      title: "PKM-RE: Beton Ramah Lingkungan dari Limbah Kaca dan Tongkol Jagung",
      category: "STRUKTUR" as const,
      shortDescription:
        "Riset substitusi sebagian agregat halus dan semen dengan limbah kaca serta tongkol jagung; pendanaan nasional dan lolos ke PIMNAS ke-37.",
      problem:
        "Perlu alternatif material beton yang mengurangi pemakaian semen dan agregat alami sekaligus memanfaatkan limbah kaca dan tongkol jagung.",
      approach:
        "Sebagai anggota tim, terlibat dalam pengumpulan data, analisis hasil uji, dan penyusunan laporan penelitian PKM-Riset Eksakta bersama tim Universitas Mataram.",
      challenge:
        "Menyamakan variasi hasil uji campuran dan menjaga konsistensi data riset di tengah jadwal perkuliahan dan kegiatan tim.",
      result:
        "Proposal memperoleh pendanaan nasional Kemdikbudristek dan tim mewakili Universitas Mataram pada PIMNAS ke-37 Tahun 2024 di Universitas Airlangga.",
      tools: ["Laboratorium Beton", "Microsoft Excel", "Analisis Data"],
      displayOrder: 3,
      isPublished: true,
    },
    {
      title: "Magang Manajemen Konstruksi - Hotel Prime Plaza (PT Rekajasa Cipta Mahakarya)",
      category: "MANAJEMEN_KONSTRUKSI" as const,
      shortDescription:
        "Membantu site engineer memantau pekerjaan struktur dan mendokumentasikan progres proyek hotel.",
      problem:
        "Proyek hotel berskala besar membutuhkan pemantauan pekerjaan struktur dan dokumentasi progres yang tertib setiap hari.",
      approach:
        "Turut memantau pekerjaan struktur di lapangan bersama site engineer, mendokumentasikan progres, dan mempelajari penerapan manajemen konstruksi serta pengendalian mutu.",
      challenge:
        "Beradaptasi dengan ritme kerja proyek nyata: koordinasi antar-pekerjaan dan ketepatan dokumentasi lapangan.",
      result:
        "Penerapan manajemen konstruksi dan pengendalian mutu di lapangan teramati dan terdokumentasi selama magang (2025).",
      tools: ["Ms Project", "Microsoft Excel", "Dokumentasi Lapangan"],
      displayOrder: 4,
      isPublished: true,
    },
    {
      title: "Magang Bina Marga - Perencanaan Jalan (Dinas PUPR Lombok Tengah)",
      category: "JALAN_TRANSPORTASI" as const,
      shortDescription:
        "Mendampingi engineer dalam perencanaan dan dokumentasi infrastruktur jalan kabupaten.",
      problem:
        "Dokumentasi dan perencanaan infrastruktur jalan membutuhkan ketertiban data pada tiap segmen penanganan.",
      approach:
        "Membantu engineer pada proses desain, pelaksanaan, dan pemeliharaan jalan serta perapian dokumentasi proyek.",
      challenge:
        "Memahami alur kerja instansi (perencanaan - pelaksanaan - pemeliharaan) dalam satu periode magang singkat.",
      result:
        "Dokumentasi infrastruktur jalan tersusun; pengalaman dasar perencanaan jalan dari sisi pemerintah daerah diperoleh (magang perdana 2021).",
      tools: ["AutoCAD", "Microsoft Excel", "Dokumentasi Teknis"],
      displayOrder: 5,
      isPublished: true,
    },
    {
      title: "Asisten Laboratorium Pemetaan & SIG - Universitas Mataram",
      category: "JALAN_TRANSPORTASI" as const,
      shortDescription:
        "Mengoperasikan peralatan praktikum SIG, membimbing praktikum mahasiswa, dan memeriksa analisis data keruangan.",
      problem:
        "Praktikum pemetaan dan SIG membutuhkan pendampingan teknis yang konsisten untuk peralatan dan analisis data.",
      approach:
        "Menyiapkan dan mengoperasikan peralatan praktikum, membimbing mahasiswa S1 selama praktikum, memeriksa tugas, dan membantu penyusunan laporan.",
      challenge:
        "Menjelaskan workflow SIG (dari akuisisi hingga analisis data) agar mudah dipahami praktikan dengan tingkat kemampuan beragam.",
      result:
        "Praktikum berjalan tertib dan laporan analisis data mahasiswa terbantu selama periode 2023-2025.",
      tools: ["ArcGIS / QGIS", "Peralatan Survey", "Analisis Spasial"],
      displayOrder: 6,
      isPublished: true,
    },
  ];

  const projectCount = await prisma.project.count();
  if (projectCount === 0) {
    await prisma.project.createMany({ data: projects });
  } else {
    console.info("[seed] tabel project sudah terisi, seed proyek dilewati");
  }

  // 4. Skill (level persen bisa disesuaikan lewat admin)
  const skills = [
    { name: "AutoCAD", level: 90, category: "Gambar & Dokumentasi", displayOrder: 1 },
    { name: "ETABS", level: 80, category: "Analisis Struktur", displayOrder: 2 },
    { name: "SAP2000", level: 80, category: "Analisis Struktur", displayOrder: 3 },
    { name: "Microsoft Excel (RAB, Kurva S, WBS)", level: 85, category: "Manajemen Konstruksi", displayOrder: 4 },
    { name: "Revit", level: 70, category: "Gambar & Dokumentasi", displayOrder: 5 },
    { name: "SketchUp", level: 75, category: "Gambar & Dokumentasi", displayOrder: 6 },
    { name: "HEC-RAS (Hidrologi)", level: 70, category: "Analisis & Desain", displayOrder: 7 },
    { name: "Tekla", level: 60, category: "Gambar & Dokumentasi", displayOrder: 8 },
    { name: "Ms Project", level: 70, category: "Manajemen Konstruksi", displayOrder: 9 },
    { name: "ArcGIS / QGIS", level: 75, category: "Pemetaan & SIG", displayOrder: 10 },
  ];
  const skillCount = await prisma.skill.count();
  if (skillCount === 0) await prisma.skill.createMany({ data: skills });

  // 5. Sertifikat (gambar hasil konversi PDF, sumber PDF tetap di public/materi)
  const certificates = [
    {
      title: "Peserta PKM-Riset Eksakta pada PIMNAS ke-37 Tahun 2024",
      issuer: "Balai Pengembangan Talenta Indonesia - Pusat Prestasi Nasional, Kemdikbudristek",
      issueDate: new Date("2024-10-18"),
      fileUrl: "/materi/img/sertifikat-pimnas-2024.png",
      displayOrder: 1,
    },
    {
      title:
        "Pendanaan PKM-RE: Inovasi Beton Ramah Lingkungan (Limbah Kaca & Tongkol Jagung)",
      issuer: "Direktorat Pembelajaran dan Kemahasiswaan, Kemdikbudristek",
      issueDate: new Date("2024-08-19"),
      fileUrl: "/materi/img/sertifikat-pkmre-pendanaan.png",
      displayOrder: 2,
    },
    {
      title: "Silver Winner Unram Awards 2024 - Mahasiswa Berprestasi",
      issuer: "Rektor Universitas Mataram (Unram Awards 2024)",
      issueDate: new Date("2024-11-01"),
      fileUrl: "/materi/img/sertifikat-unram-awards-2024.jpg",
      displayOrder: 3,
    },
    {
      title: "Peserta Praktikum Pemetaan dan Sistem Informasi Geografis",
      issuer: "Jurusan Teknik Sipil Fakultas Teknik Universitas Mataram",
      issueDate: new Date("2023-11-02"),
      fileUrl: "/materi/img/sertifikat-psig-2023.png",
      rotate: -90,
      displayOrder: 4,
    },
    {
      title: "Asisten Praktikum Pemetaan dan Sistem Informasi Geografis",
      issuer: "Jurusan Teknik Sipil Fakultas Teknik Universitas Mataram",
      issueDate: new Date("2024-12-30"),
      fileUrl: "/materi/img/sertifikat-psig-2024.png",
      rotate: -90,
      displayOrder: 5,
    },
    {
      title: "Asisten Praktikum Pemetaan dan GIS",
      issuer: "Jurusan Teknik Sipil Fakultas Teknik Universitas Mataram",
      issueDate: new Date("2025-11-18"),
      fileUrl: "/materi/img/sertifikat-psig-2025.png",
      rotate: -90,
      displayOrder: 6,
    },
  ];
  const certCount = await prisma.certificate.count();
  if (certCount === 0) await prisma.certificate.createMany({ data: certificates });

  // 6. Testimoni: hanya satu baris contoh BERLABEL, wajib diganti kutipan asli
  const testiCount = await prisma.testimonial.count();
  if (testiCount === 0) {
    await prisma.testimonial.create({
      data: {
        quote:
          "[DRAF - GANTI DENGAN KUTIPAN ASLI] Contoh tempat testimoni dari pembimbing lapangan atau dosen. Jangan dipublikasikan sebelum diganti dengan kutipan nyata.",
        authorName: "Nama Pemberi Testimoni",
        authorRole: "Jabatan (mis. Pembimbing Kerja Praktik)",
        authorInstitution: "Instansi",
        displayOrder: 1,
        isPublished: false,
      },
    });
  }

  // 7. Pesan kontak contoh agar halaman messages bisa langsung dites
  const msgCount = await prisma.contactMessage.count();
  if (msgCount === 0) {
    await prisma.contactMessage.createMany({
      data: [
        {
          senderName: "Contoh Rekruter",
          senderEmail: "contoh@perusahaan.com",
          message: "Halo, kami melihat portofolio Anda dan ingin mengajak diskusi proyek struktur. (pesan contoh - silakan hapus)",
          isRead: false,
        },
      ],
    });
  }

  console.log("[seed] selesai:", {
    admin: adminEmail,
    projects: await prisma.project.count(),
    skills: await prisma.skill.count(),
    certificates: await prisma.certificate.count(),
    messages: await prisma.contactMessage.count(),
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
