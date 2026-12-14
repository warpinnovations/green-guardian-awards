"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp } from "lucide-react";
import TrackIcon from "../TrackIcon";
import { CoverBackdrop, LeafRing, SectionHeading } from "../theme";
import { MAJOR_AWARDS, TRACKS, type Award, type TrackId } from "@/app/constants/awards";

const SPECIAL_AWARD_TRACKS: TrackId[] = ["lgu", "msme", "large-corporation"];
const MAJOR_AWARD_TRACKS: TrackId[] = ["individual", "youth"];

function AwardItem({
   award,
   isOpen,
   onToggle,
}: {
   award: Award;
   isOpen: boolean;
   onToggle: () => void;
}) {
   return (
      <div className="w-full">
         <button
            type="button"
            onClick={onToggle}
            aria-expanded={isOpen}
            className="cursor-pointer w-full rounded-2xl border border-gold/45 bg-forest/55 px-5 py-3.5 text-left text-base text-white transition hover:border-gold hover:bg-forest/75 flex items-center justify-between gap-2"
         >
            <span className="flex items-center gap-3 font-semibold">
               <Image alt="" src="/logos/asset-white.png" width={12} height={20} className="w-3 h-5 object-contain" />
               <span>
                  {award.title}
                  {award.isNew && (
                     <span className="ml-2 rounded-full bg-gold-light px-2 py-0.5 text-[10px] uppercase tracking-wide text-forest align-middle">
                        New
                     </span>
                  )}
               </span>
            </span>
            {isOpen ? (
               <ChevronUp className="w-5 h-5 shrink-0" />
            ) : (
               <ChevronDown className="w-5 h-5 shrink-0" />
            )}
         </button>

         <div
            className={`grid transition-all duration-300 ease-in-out ${
               isOpen ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"
            }`}
         >
            <div className="overflow-hidden">
               <div className="rounded-2xl border border-gold/25 bg-forest/70 p-5 text-sm leading-relaxed text-white/90 shadow-lg backdrop-blur-sm">
                  <p>{award.description}</p>
                  <p className="mt-4">
                     <strong className="text-gold-light">Examples:</strong> {award.examples}
                  </p>
               </div>
            </div>
         </div>
      </div>
   );
}

export default function CategoriesSection() {
   const [openId, setOpenId] = useState<string | null>(null);

   const item = (key: string, award: Award) => (
      <AwardItem
         key={key}
         award={award}
         isOpen={openId === key}
         onToggle={() => setOpenId((prev) => (prev === key ? null : key))}
      />
   );

   const heading = (trackId: TrackId) => (
      <div className="flex items-center justify-center gap-4">
         <TrackIcon trackId={trackId} className="w-12 lg:w-14" />
         <h3 className="font-semibold text-xl text-cream">{TRACKS[trackId].title}</h3>
      </div>
   );

   return (
      <section id="top" className="relative min-h-screen overflow-hidden py-20 lg:py-24">
         <CoverBackdrop />
         <LeafRing className="-top-40 -right-[420px] w-[820px] opacity-10" />
         <div className="relative mx-auto w-full px-4 lg:max-w-7xl">
            <SectionHeading title="Award Categories" tone="dark" center />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-10 items-start">
               {SPECIAL_AWARD_TRACKS.map((trackId) => (
                  <div key={trackId} className="flex flex-col gap-4">
                     {heading(trackId)}
                     <div className="flex flex-col gap-3 mt-4">
                        {TRACKS[trackId].awards.map((award) => item(`${trackId}-${award.title}`, award))}
                     </div>
                  </div>
               ))}
            </div>

            <div className="mt-16">
               <SectionHeading title="Major Awards" tone="dark" center />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-8 max-w-4xl mx-auto items-start">
               {MAJOR_AWARDS.map((award, i) => (
                  <div key={award.title} className="flex flex-col gap-4">
                     {heading(MAJOR_AWARD_TRACKS[i])}
                     {item(award.title, award)}
                  </div>
               ))}
            </div>
         </div>
      </section>
   );
}
