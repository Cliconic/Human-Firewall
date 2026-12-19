import type { Metadata } from "next";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { DashboardApp } from "@/components/dashboard/DashboardApp";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your local learning profile: skills practiced, discrimination metrics, calibration and personalized recommendations.",
};

export default function DashboardPage() {
  return (
    <>
      <SiteNav />
      <main id="main" className="mx-auto min-h-[70vh] max-w-7xl px-4 sm:px-6">
        <DashboardApp />
      </main>
      <SiteFooter />
    </>
  );
}
