import Sidebar from "@/components/admin/sidebar";

export const metadata = {
  title: "Admin Panel - Portfolio Sajida",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-neutral-50">
      <Sidebar />
      <main className="flex-1 px-6 py-8 max-md:pt-20 lg:px-10">{children}</main>
    </div>
  );
}
