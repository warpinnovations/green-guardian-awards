import { GoldRule } from "@/app/components/theme";
import BrandPurposeSection from "@/app/components/sections/BrandPurposeSection";
import CategoriesSection from "@/app//components/sections/Categories";
import FAQSection from "@/app/components/sections/FAQSection";
import FooterSection from "@/app/components/sections/FooterSection";
import HeroSection from "@/app/components/sections/HeroSection";
import NominationSection from "@/app/components/sections/NominationSection";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-forest font-(family-name:--font-poppins)">
      {/* <Header /> */}
      <HeroSection />
      <GoldRule />
      <BrandPurposeSection />
      <GoldRule />
      <CategoriesSection />
      <GoldRule />
      <NominationSection />
      <GoldRule />
      <FAQSection />
      <FooterSection  />
    </main>
  );
}
