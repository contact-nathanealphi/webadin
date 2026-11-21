import Sidebar from "@/components/admin/sidebar";

export const metadata = {
  title: "Admin Panel - Portfolio Sajida",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-neutral-50">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-6 max-md:pt-20 sm:px-6 md:py-8 lg:px-10">{children}</main>
    </div>
  );
}
