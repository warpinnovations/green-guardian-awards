import Header from "@/app/components/Header";
import FooterSection from "@/app/components/sections/FooterSection";
import { EligibilityList, RequirementList } from "@/app/components/TrackRules";
import { CARD, GoldBackdrop, GoldRule, PageBanner } from "@/app/components/theme";
import type { Track } from "@/app/constants/awards";

export default function TrackRulesPage({
   subtitle,
   tracks,
}: {
   subtitle: string;
   tracks: Track[];
}) {
   return (
      <div id="top" className="relative min-h-screen bg-white text-forest font-(family-name:--font-poppins)">
         <Header />
         <PageBanner eyebrow={subtitle} title="Eligibility & Requirements" />
         <GoldRule />

         <section className="relative overflow-hidden py-12 sm:py-16">
            <GoldBackdrop eager />
            <div className="relative mx-auto max-w-6xl px-4">
               {tracks.map((track) => (
                  <div key={track.id} className="mt-12 first:mt-0">
                     {tracks.length > 1 && <h2 className="font-alviona mb-5 text-3xl">{track.title}</h2>}
                     <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
                        {[
                           { heading: "Eligibility Criteria", list: <EligibilityList track={track} /> },
                           { heading: "Minimum Requirements", list: <RequirementList track={track} /> },
                        ].map((block) => (
                           <div key={block.heading} className={`${CARD} p-6 sm:p-8`}>
                              <h3 className="font-alviona mb-4 text-2xl leading-tight sm:text-3xl">{block.heading}</h3>
                              <div className="text-sm leading-relaxed text-ink">{block.list}</div>
                           </div>
                        ))}
                     </div>
                  </div>
               ))}
            </div>
         </section>

         <FooterSection />
      </div>
   );
}
