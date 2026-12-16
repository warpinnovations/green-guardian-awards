// Shared pieces of the green, white and gold theme.
// Backdrops and leaf rings are absolutely positioned: give the parent
// `relative overflow-hidden` and keep the content after them `relative`.
import Image from "next/image";

export const GOLD_BUTTON =
   "cursor-pointer rounded-full bg-linear-to-r from-gold via-gold-light to-gold font-bold text-forest transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(212,175,55,0.35)]";

export const CARD = "rounded-[22px] border-t-4 border-gold bg-white/95 shadow-[0_18px_44px_rgba(10,39,36,0.10)]";

export function GoldRule() {
   return (
      <div
         aria-hidden="true"
         className="h-2 bg-[linear-gradient(90deg,#a8842a,#f1d77a_30%,#d4af37_55%,#f1d77a_80%,#a8842a)]"
      />
   );
}

// The cover art's glows, drawn by the browser so they stay smooth at any height.
const COVER_GRADIENT = [
   "radial-gradient(100% 45% at 100% 0%, rgba(63,190,100,0.85), rgba(25,130,72,0.45) 40%, transparent 75%)",
   "radial-gradient(70% 35% at 0% 0%, rgba(70,92,60,0.7), transparent 70%)",
   "radial-gradient(75% 45% at 0% 68%, rgba(18,98,60,0.75), transparent 70%)",
   "radial-gradient(80% 35% at 100% 100%, rgba(52,80,56,0.75), transparent 70%)",
].join(", ");

/** The dark green gradient from the cover art. */
export function CoverBackdrop({ priority = false, className = "" }: { priority?: boolean; className?: string }) {
   return (
      <>
         {/* Tall screens stretch the image until its grain turns into blocks, so phones and tablets get CSS. */}
         <div aria-hidden="true" style={{ backgroundImage: COVER_GRADIENT }} className="absolute inset-0 bg-forest lg:hidden" />
         <Image
            src="/theme/cover-bg.jpg"
            alt=""
            fill
            loading="eager"
            fetchPriority={priority ? "high" : "auto"}
            sizes="(min-width: 1024px) 100vw, 1px"
            className={`hidden object-cover lg:block ${className}`}
         />
      </>
   );
}

// One patch of glitter at a fixed size, so tall sections do not blow it up.
function Glitter({ className, eager = false }: { className: string; eager?: boolean }) {
   return (
      <div aria-hidden="true" className={`absolute inset-x-0 h-[min(100%,960px)] ${className}`}>
         <Image
            src="/HeroSectionBg.png"
            alt=""
            fill
            sizes="100vw"
            loading={eager ? "eager" : "lazy"}
            className="object-cover object-right opacity-60"
         />
      </div>
   );
}

/** White with gold glitter. `both` adds glitter to opposite corners of a tall section. */
export function GoldBackdrop({ corners = "right", eager = false }: { corners?: "right" | "both"; eager?: boolean }) {
   if (corners === "both") {
      return (
         <>
            <Glitter className="top-0 -scale-x-100 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />
            <Glitter className="bottom-0 [mask-image:linear-gradient(to_top,black_55%,transparent)]" />
            <div aria-hidden="true" className="absolute inset-0 bg-white/60" />
         </>
      );
   }

   return (
      <>
         <Glitter eager={eager} className="top-0 [mask-image:linear-gradient(to_bottom,black_75%,transparent)]" />
         <div
            aria-hidden="true"
            className="absolute inset-0 bg-white/85 md:bg-transparent md:bg-linear-to-r md:from-white/95 md:via-white/80 md:to-white/20"
         />
      </>
   );
}

export function LeafRing({ className = "" }: { className?: string }) {
   return (
      <Image
         src="/theme/leaf-ring.png"
         alt=""
         width={1076}
         height={1075}
         sizes="(min-width: 768px) 880px, 520px"
         loading="eager"
         className={`pointer-events-none absolute max-w-none brightness-0 invert ${className}`}
      />
   );
}

export function SectionHeading({
   title,
   eyebrow,
   tone = "light",
   center = false,
}: {
   title: string;
   eyebrow?: string;
   tone?: "light" | "dark";
   center?: boolean;
}) {
   const dark = tone === "dark";

   return (
      <div className={center ? "text-center" : ""}>
         {eyebrow && (
            <p
               className={`mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.26em] ${
                  dark ? "text-gold-light" : "text-gold-ink"
               }`}
            >
               <span aria-hidden="true" className="h-0.5 w-11 bg-gold" />
               {eyebrow}
            </p>
         )}
         <h2 className={`font-alviona text-4xl leading-tight md:text-[52px] ${dark ? "text-cream" : "text-forest"}`}>
            {title}
         </h2>
         {center && <span aria-hidden="true" className="mx-auto mt-4 block h-0.5 w-16 bg-gold" />}
      </div>
   );
}

/** Title band for inner pages. Its top padding clears the fixed header. */
export function PageBanner({ eyebrow, title }: { eyebrow: string; title: string }) {
   const ring = "top-1/2 w-[520px] -translate-y-1/2 opacity-[0.12]";

   return (
      <div className="relative overflow-hidden bg-forest px-5 pt-28 pb-10 text-center sm:pt-36 sm:pb-12">
         <CoverBackdrop priority className="object-top" />
         <LeafRing className={`${ring} -left-[400px]`} />
         <LeafRing className={`${ring} -right-[400px] rotate-180`} />
         <div className="relative mx-auto max-w-4xl">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-light">{eyebrow}</p>
            <h1 className="font-alviona mt-3 text-3xl leading-tight text-cream sm:text-5xl">{title}</h1>
         </div>
      </div>
   );
}
