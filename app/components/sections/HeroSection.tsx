"use client";

import Image from "next/image";
import DGLogo from "../../../public/logos/dg-logo-black.png";
import { GOLD_BUTTON, HeroBackdrop } from "../theme";
import {
   PRIMER_FILE,
   SLOGAN,
   SUBMISSIONS_CLOSED_NOTICE,
   SUBMISSIONS_OPEN,
   TAGLINE,
} from "@/app/constants/awards";

export default function HeroSection() {
   const scrollToId = (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
   };

   return (
      <section className="relative flex min-h-[clamp(760px,100svh,900px)] flex-col items-center overflow-hidden text-center text-white">
         <HeroBackdrop />

         <div className="relative flex w-full max-w-[900px] flex-1 flex-col items-center justify-center px-6 pt-11 pb-6 motion-safe:animate-fade-up">
            <Image
               src={DGLogo}
               alt="Daily Guardian"
               loading="eager"
               className="mb-8 h-auto w-[190px] invert md:mb-11 md:w-[250px]"
            />

            <h1>
               <Image
                  src="/logos/gga-logo-2027.webp"
                  alt="Green Guardian Awards 2027"
                  width={1800}
                  height={512}
                  sizes="(min-width: 768px) 720px, 320px"
                  loading="eager"
                  className="h-auto w-[320px] md:w-[720px]"
               />
            </h1>

            <p className="mt-9 text-lg font-medium leading-normal md:text-[23px]">{SLOGAN}</p>
            <p className="mt-2.5 max-w-[620px] text-sm leading-7 text-white/70">{TAGLINE}</p>

            {!SUBMISSIONS_OPEN && (
               <p className="mt-6 rounded-full border border-gold/60 bg-forest/60 px-5 py-2 text-sm font-semibold text-gold-light">
                  {SUBMISSIONS_CLOSED_NOTICE}
               </p>
            )}

            <div className={`${SUBMISSIONS_OPEN ? "mt-8" : "mt-5"} flex w-full flex-col gap-4 sm:w-auto sm:flex-row`}>
               <button type="button" onClick={() => scrollToId("nominate")} className={`${GOLD_BUTTON} px-9 py-4`}>
                  Join the Awards
               </button>
               <a
                  href={`/api/download/${encodeURIComponent(PRIMER_FILE)}`}
                  className="rounded-full border-2 border-white/75 px-9 py-3.5 font-bold transition hover:-translate-y-0.5 hover:bg-white/10"
               >
                  Download Primer
               </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
               <p className="w-full text-[11px] uppercase tracking-[0.22em] text-white/60 sm:w-auto">
                  Co-presented by
               </p>
               <Image src="/logos/jci-logo.png" alt="JCI Philippines" width={112} height={56} className="h-11 w-auto" />
               <Image
                  src="/logos/regatta-one-north-star-white.png"
                  alt="Regatta: One North Star"
                  width={134}
                  height={56}
                  className="h-14 w-auto"
               />
            </div>
         </div>

         <p className="relative px-6 pb-6 text-[13px] leading-6 text-white/80 [text-shadow:0_1px_8px_rgba(0,0,0,0.85)]">
            Need help? Contact committee:{" "}
            <br className="sm:hidden" />
            <a href="mailto:dailyguardianmarketing@gmail.com" className="break-all font-semibold hover:underline">
               dailyguardianmarketing@gmail.com
            </a>
            <span className="hidden sm:inline"> | </span>
            <br className="sm:hidden" />
            <a href="tel:+639171371799" className="whitespace-nowrap font-semibold hover:underline">
               +63 917 137 1799
            </a>
            {" | "}
            <a href="tel:+639171123139" className="whitespace-nowrap font-semibold hover:underline">
               +63 917 112 3139
            </a>
         </p>
      </section>
   );
}
