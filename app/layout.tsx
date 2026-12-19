import type { Metadata, Viewport } from "next";
import { Caveat, IBM_Plex_Mono, Newsreader, Schibsted_Grotesk } from "next/font/google";
import { Providers } from "@/components/ui/Providers";
import "./globals.css";

// Type system: an editorial newspaper grotesque for UI and headlines, a reading
// serif for accents, IBM Plex Mono for technical labels, Caveat for annotations.
const grotesk = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-grotesk", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-mono", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-newsreader", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });

export const metadata: Metadata = {
  title: { default: "HumanFirewall: Learn to think before you click", template: "%s · HumanFirewall" },
  description:
    "An open-access cybersecurity education and cognitive science initiative. Practice real-world digital judgment in a safe simulator, understand your decisions, and learn with personalized lessons.",
};

export const viewport: Viewport = { themeColor: "#0b0d10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${plexMono.variable} ${newsreader.variable} ${caveat.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
