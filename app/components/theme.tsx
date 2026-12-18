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

/**
 * The hero's backdrop: the cover gradient, a faint leaf pattern and the glass frame.
 * Desktop gets the whole frame as one image. Phones get a piece in two corners, so the
 * frame never sits behind the text, and the CSS gradient, because a stretched image goes blocky.
 */
export function HeroBackdrop() {
   // Each image loads at 1px where it is hidden, so phones skip the desktop files and the reverse.
   const desktop = "(min-width: 1024px) 100vw, 1px";
   const phone = "(min-width: 1024px) 1px, 420px";
   return (
      <>
         <Image src="/theme/hero-bg.jpg" alt="" fill loading="eager" fetchPriority="high" sizes={desktop} className="hidden object-cover lg:block" />
         <div aria-hidden="true" style={{ backgroundImage: COVER_GRADIENT }} className="absolute inset-0 bg-forest lg:hidden" />
         <Image src="/theme/hero-leaf-pattern.webp" alt="" fill loading="eager" sizes="100vw" className="object-cover opacity-10" />
         <Image src="/theme/hero-glass.webp" alt="" fill loading="eager" sizes={desktop} className="hidden object-cover lg:block" />
         <Image
            src="/theme/hero-glass-left.webp"
            alt=""
            width={800}
            height={900}
            loading="eager"
            sizes={phone}
            className="absolute left-0 -top-[4%] h-[50%] -translate-x-[45%] w-auto max-w-none opacity-90 [mask-image:linear-gradient(to_bottom,black_55%,transparent)] lg:hidden"
         />
         <Image
            src="/theme/hero-glass-right.webp"
            alt=""
            width={800}
            height={899}
            loading="eager"
            sizes={phone}
            className="absolute right-0 -bottom-[4%] h-[50%] translate-x-[45%] w-auto max-w-none opacity-90 [mask-image:linear-gradient(to_top,black_55%,transparent)] lg:hidden"
         />
      </>
   );
}

/** One green swirl hugging a corner of a white section. Most of it bleeds off the edge, clear of the content. */
export function Swirl({ side, edge, eager = false }: { side: "left" | "right"; edge: "top" | "bottom"; eager?: boolean }) {
   const sideClass =
      side === "left" ? "left-0 -translate-x-[18%]" : "right-0 translate-x-[18%]";
   const edgeClass = edge === "top" ? "top-0" : "bottom-0 -scale-y-100";

   return (
      <Image
         src={side === "left" ? "/theme/swirl-left.webp" : "/theme/swirl-right.webp"}
         alt=""
         aria-hidden="true"
         width={800}
         height={900}
         loading={eager ? "eager" : "lazy"}
         sizes="(min-width: 768px) 420px, 280px"
         className={`pointer-events-none absolute h-[min(36%,280px)] w-auto max-w-none opacity-60 [mask-image:linear-gradient(to_bottom,black_45%,transparent_80%)] md:h-[min(46%,420px)] md:opacity-90 ${sideClass} ${edgeClass}`}
      />
   );
}

/**
 * The green sections' backdrop: the hero's gradient, a faint leaf pattern and glass in the corners.
 * `banner` is for short title bands, where the glass sits on both sides.
 */
export function GreenBackdrop({ banner = false, priority = false }: { banner?: boolean; priority?: boolean }) {
   const desktop = "(min-width: 1024px) 100vw, 1px";
   const glassClass = banner
      ? "top-1/2 h-[230%] -translate-y-1/2 opacity-80 max-sm:h-[150%] max-sm:opacity-55"
      : "h-[min(24%,300px)] opacity-50 md:h-[min(38%,440px)] md:opacity-70 [mask-image:linear-gradient(to_bottom,black_50%,transparent)]";

   return (
      <>
         <Image
            src="/theme/hero-bg.jpg"
            alt=""
            fill
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            sizes={desktop}
            className="hidden object-cover lg:block"
         />
         <div aria-hidden="true" style={{ backgroundImage: COVER_GRADIENT }} className="absolute inset-0 bg-forest lg:hidden" />
         <Image
            src="/theme/hero-leaf-pattern.webp"
            alt=""
            fill
            loading={priority ? "eager" : "lazy"}
            sizes="100vw"
            className="object-cover opacity-[0.07]"
         />
         <Image
            src="/theme/hero-glass-left.webp"
            alt=""
            width={800}
            height={900}
            loading={priority ? "eager" : "lazy"}
            sizes="(min-width: 768px) 520px, 360px"
            className={`pointer-events-none absolute left-0 w-auto max-w-none ${banner ? "-translate-x-[15%] max-sm:-translate-x-[28%]" : "-translate-x-[15%] -top-[2%]"} ${glassClass}`}
         />
         <Image
            src="/theme/hero-glass-right.webp"
            alt=""
            width={800}
            height={899}
            loading={priority ? "eager" : "lazy"}
            sizes="(min-width: 768px) 520px, 360px"
            className={`pointer-events-none absolute right-0 w-auto max-w-none ${banner ? "translate-x-[15%] max-sm:translate-x-[28%]" : "translate-x-[15%] -bottom-[2%] [mask-image:linear-gradient(to_top,black_55%,transparent)]"} ${glassClass}`}
         />
      </>
   );
}

// The leaf line pattern in gold, at a fixed height so tall sections do not blow it up. Strongest on the right.
function GoldPattern({ edge, eager = false }: { edge: "top" | "bottom"; eager?: boolean }) {
   return (
      <div
         aria-hidden="true"
         className={`absolute inset-x-0 h-[min(100%,960px)] [mask-image:linear-gradient(to_bottom,black_70%,transparent)] ${
            edge === "top" ? "top-0" : "bottom-0 -scale-y-100"
         }`}
      >
         <Image
            src="/theme/hero-leaf-pattern.webp"
            alt=""
            fill
            sizes="100vw"
            loading={eager ? "eager" : "lazy"}
            className="object-cover object-right opacity-40 [filter:brightness(0.62)_saturate(2.2)_hue-rotate(-20deg)] [mask-image:linear-gradient(to_left,black_15%,transparent_75%)] md:opacity-55"
         />
      </div>
   );
}

/**
 * White with the gold leaf line pattern and a green swirl in two opposite corners (bottom-left, top-right).
 * `both` is for tall sections: the pattern repeats at the bottom.
 */
export function GoldBackdrop({ corners = "right", eager = false }: { corners?: "right" | "both"; eager?: boolean }) {
   return (
      <>
         <GoldPattern edge="top" eager={eager} />
         {corners === "both" && <GoldPattern edge="bottom" />}
         <Swirl side="left" edge="bottom" eager={eager} />
         <Swirl side="right" edge="top" eager={eager} />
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
   return (
      <div data-banner className="relative overflow-hidden bg-forest px-5 pt-28 pb-10 text-center sm:pt-36 sm:pb-12">
         <GreenBackdrop banner priority />
         <div className="relative mx-auto max-w-4xl">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-gold-light">{eyebrow}</p>
            <h1 className="font-alviona mt-3 text-3xl leading-tight text-cream sm:text-5xl">{title}</h1>
         </div>
      </div>
   );
}
