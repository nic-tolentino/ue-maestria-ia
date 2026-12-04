import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin · Moderation Dashboard · UE Master's in AI",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
