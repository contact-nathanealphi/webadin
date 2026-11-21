import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree, IBM_Plex_Mono } from "next/font/google";
import MotionProvider from "@/components/site/motion-provider";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Sajida Patma Adinda - Portofolio Teknik Sipil",
  description:
    "Sarjana Teknik Sipil Universitas Mataram: pengawasan lapangan, drafter & perencana struktur, manajemen konstruksi.",
  openGraph: {
    title: "Sajida Patma Adinda - Portofolio Teknik Sipil",
    description:
      "Sarjana Teknik Sipil Universitas Mataram: pengawasan lapangan, drafter & perencana struktur, manajemen konstruksi.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${figtree.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
