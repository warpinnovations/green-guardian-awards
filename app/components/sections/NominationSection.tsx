"use client";

import { useRouter } from "next/navigation";
import { NominationCard } from "../cards/NominationCard";
import { GoldBackdrop, SectionHeading } from "../theme";
import { SUBMISSIONS_CLOSED_NOTICE, SUBMISSIONS_OPEN, TRACK_LIST } from "@/app/constants/awards";

export default function NominationSection() {
   const router = useRouter();

   const handleOnCardClick = (key: string) => {
      router.push(`/submission?nominee=${key}`);
   };

   return (
      <section id="nominate" className="relative min-h-screen overflow-hidden bg-white py-20 lg:py-24">
         <GoldBackdrop corners="both" />
         <div className="relative mx-auto flex flex-col items-center px-4 lg:max-w-6xl xl:px-0">
            <SectionHeading title="Nominate a Green Guardian" center />
            {!SUBMISSIONS_OPEN && (
               <p className="mt-6 rounded-full bg-forest px-6 py-2.5 text-center text-sm font-semibold text-gold-light">
                  {SUBMISSIONS_CLOSED_NOTICE}
               </p>
            )}
            {/* items-start: opening one card must not stretch its neighbours */}
            <div className="mt-12 flex w-full flex-wrap items-start justify-center gap-8">
               {TRACK_LIST.map((track) => (
                  <NominationCard
                     key={track.id}
                     track={track}
                     onClick={() => handleOnCardClick(track.id)}
                     className="w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.34rem)]"
                  />
               ))}
            </div>
         </div>
      </section>
   );
}
