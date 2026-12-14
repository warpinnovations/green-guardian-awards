import Image from "next/image";
import { GoldBackdrop, SectionHeading } from "../theme";

const PURPOSE = [
   {
      heading: "Why It Exists",
      items: [
         "Bridge Public & Private Sectors",
         "Cultivate a Culture of Stewardship",
         "Tell Impactful Local Stories",
      ],
   },
   {
      heading: "Who Benefits",
      items: ["LGUs", "Private Sector & MSMEs", "Western Visayas Communities"],
   },
];

export default function BrandPurposeSection() {
   return (
      <section className="relative overflow-hidden bg-white py-16 text-forest md:pt-[88px] md:pb-[110px]">
         <GoldBackdrop />
         <div className="relative mx-auto max-w-6xl px-5 md:px-8">
            <div className="mb-14 grid items-center gap-10 md:grid-cols-[1.4fr_0.6fr] md:gap-14">
               <div>
                  <SectionHeading eyebrow="About the Awards" title="Who the Awards Recognize" />
                  <div className="mt-6 space-y-4 leading-[1.85] text-ink [&_b]:text-forest">
                     <p>
                        The Green Guardian Awards recognizes <b>Local Government Units (LGUs)</b>,{" "}
                        <b>micro, small, and medium enterprises (MSMEs) and large corporations</b>,{" "}
                        <b>individuals</b>, and <b>youth organizations</b> across Western Visayas (Aklan, Antique,
                        Capiz, Guimaras, Iloilo, and Iloilo City) that champion sustainability, ecological innovation,
                        and community-driven environmental action.
                     </p>
                     <p>
                        Through this program, the Awards aim to foster a strong culture of environmental stewardship by
                        honoring exemplary initiatives, showcasing best practices, and inspiring wider adoption of
                        sustainable solutions throughout Western Visayas.
                     </p>
                  </div>
               </div>
               <Image
                  src="/logos/trophy.png"
                  alt="Green Guardian Awards trophy"
                  width={1306}
                  height={2142}
                  sizes="(min-width: 768px) 270px, 196px"
                  className="mx-auto h-80 w-auto drop-shadow-[0_14px_16px_rgba(10,39,36,0.18)] md:h-[440px]"
               />
            </div>

            <div className="grid gap-7 md:grid-cols-2">
               {PURPOSE.map((block) => (
                  <div
                     key={block.heading}
                     className="rounded-[22px] border-t-4 border-gold bg-white/95 px-8 pt-8 pb-3 shadow-[0_18px_44px_rgba(10,39,36,0.10)]"
                  >
                     <h3 className="font-alviona mb-3 text-[34px] leading-tight">{block.heading}</h3>
                     <ul className="divide-y divide-gold/35">
                        {block.items.map((item) => (
                           <li key={item} className="flex items-center gap-4 py-4 font-semibold">
                              <span aria-hidden="true" className="size-[13px] shrink-0 rounded-tl-full rounded-br-full bg-gold" />
                              {item}
                           </li>
                        ))}
                     </ul>
                  </div>
               ))}
            </div>
         </div>
      </section>
   );
}
