import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { ColdOpen } from "@/components/landing/ColdOpen";
import { Manifesto } from "@/components/landing/Manifesto";
import { Psychology } from "@/components/landing/Psychology";
import { MathOfTrust } from "@/components/landing/MathOfTrust";
import { Platform } from "@/components/landing/Platform";
import { Community } from "@/components/landing/Community";
import { FinalCta } from "@/components/landing/FinalCta";

export default function HomePage() {
  return (
    <>
      <SiteNav overlay />
      <main id="main">
        <ColdOpen />
        <Manifesto />
        <Psychology />
        <MathOfTrust />
        <Platform />
        <Community />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
