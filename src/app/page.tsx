import BriefPreview from "@/src/components/landing/BriefPreview";
import FinalCta from "@/src/components/landing/FinalCta";
import LandingHero from "@/src/components/landing/LandingHero";
import MorningPain from "@/src/components/landing/MorningPain";
import TrustSection from "@/src/components/landing/TrustSection";
import WhoItsFor from "@/src/components/landing/WhoItsFor";

export default function LandingPage() {
  return (
    <main className="bg-white">
      <LandingHero />
      <MorningPain />
      <BriefPreview />
      <TrustSection />
      <WhoItsFor />
      <FinalCta />
    </main>
  );
}
