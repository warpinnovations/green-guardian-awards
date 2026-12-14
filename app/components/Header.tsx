"use client";

import Image from "next/image";
import Link from "next/link";
import ColoredLogo from "@/public/logos/asset-colored.png";
import DGLogo from "@/public/logos/dg-logo-black.png";
import { PRIMER_FILE, SUBMISSIONS_OPEN } from "@/app/constants/awards";

interface HeaderProps {
   variant?: "full" | "minimal";
}

export default function Header({ variant = "full" }: HeaderProps) {
   return (
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0A2724] border-b-4 sm:border-b-8 border-[#D4AF37]">
         <div className="mx-auto max-w-7xl px-4">
            <div className="flex h-16 sm:h-20 items-center justify-between gap-2">

               {/* LEFT — DG LOGO */}
               <Link href="/" className="shrink-0 cursor-pointer">
                  <Image
                     src={DGLogo}
                     alt="Daily Guardian"
                     width={180}
                     height={100}
                     className="h-auto w-24 sm:w-36 lg:w-45 object-contain invert"
                  />
               </Link>

               {/* RIGHT — GREEN GUARDIAN */}
               <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <Image
                     src={ColoredLogo}
                     alt="Green Guardian Awards"
                     className="h-7 sm:h-8 lg:h-10 w-auto shrink-0 object-contain"
                     height={40}
                     priority
                  />
                  <p
                     className={`font-alviona text-[13px] sm:text-[15px] lg:text-xl font-semibold text-[#eefaf5] leading-tight ${
                        variant === "full" ? "hidden min-[360px]:block" : ""
                     }`}
                  >
                     Green Guardian Awards
                  </p>
               </Link>

               {/* CTA BUTTONS (only in full mode) */}
               {variant === "full" && (
                  <div className="flex shrink-0 items-center gap-3">
                     <a
                        href={`/api/download/${encodeURIComponent(PRIMER_FILE)}`}
                        className="hidden sm:inline-flex rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-50 hover:text-black transition"
                     >
                        Download Primer
                     </a>

                     <Link
                        href="/#nominate"
                        className="inline-flex whitespace-nowrap rounded-full bg-[#D4AF37] text-[#0A2724] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold hover:scale-105 transition-transform"
                     >
                        {SUBMISSIONS_OPEN ? "Enter now!" : "Nominations"}
                     </Link>
                  </div>
               )}
            </div>
         </div>
      </header>
   );
}