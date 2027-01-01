import type { Metadata } from "next";
import { AdminNavbar } from "@/components/admin/AdminNavbar";

// Keeps the admin pages out of search results (REQ-ADMIN-018).
export const metadata: Metadata = {
  robots: { index: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-gray-50/50">
      <AdminNavbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </div>
    </div>
  );
}
