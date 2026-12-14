import Link from "next/link";
import Header from "@/app/components/Header";
import FooterSection from "@/app/components/sections/FooterSection";
import { CARD, GOLD_BUTTON, GoldBackdrop, GoldRule, PageBanner } from "@/app/components/theme";
import {
   AWARDS_YEAR,
   PRIMER_FILE,
   SUBMISSIONS_CLOSED_NOTICE,
   SUBMISSIONS_OPENING,
} from "@/app/constants/awards";

/** Shown in place of the nomination form until submissions open. */
export default function SubmissionsClosed() {
   return (
      <div className="relative flex min-h-screen flex-col bg-white text-forest font-(family-name:--font-poppins)">
         <Header variant="minimal" />
         <PageBanner eyebrow="Nomination Form" title={SUBMISSIONS_CLOSED_NOTICE} />
         <GoldRule />

         <main className="relative flex flex-1 items-center overflow-hidden px-4 py-14 sm:py-20">
            <GoldBackdrop eager />
            <div className={`${CARD} relative mx-auto w-full max-w-xl px-6 py-10 text-center sm:px-10`}>
               <p className="leading-relaxed text-ink">
                  Nominations for the {AWARDS_YEAR} Green Guardian Awards open in {SUBMISSIONS_OPENING}. In the meantime,
                  the primer explains the categories and what to prepare.
               </p>
               <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
                  <a href={`/api/download/${encodeURIComponent(PRIMER_FILE)}`} className={`${GOLD_BUTTON} px-8 py-3.5`}>
                     Download Primer
                  </a>
                  <Link
                     href="/"
                     className="rounded-full border-2 border-forest/25 px-8 py-3 font-bold transition hover:border-gold"
                  >
                     Back to Home
                  </Link>
               </div>
            </div>
         </main>

         <FooterSection />
      </div>
   );
}
