import Image from "next/image";
import { Building2, Sprout, UserRound } from "lucide-react";
import type { TrackId } from "@/app/constants/awards";

// LGUs and MSMEs have artwork in /public. The other tracks use an icon drawn
// to match it: dark green line art on a pale circle.
const ARTWORK: Partial<Record<TrackId, string>> = {
   lgu: "/lgu.png",
   msme: "/msme.png",
};

const ICONS = {
   "large-corporation": Building2,
   individual: UserRound,
   youth: Sprout,
} as const;

export default function TrackIcon({
   trackId,
   className = "",
}: {
   trackId: TrackId;
   className?: string;
}) {
   const artwork = ARTWORK[trackId];

   if (artwork) {
      return (
         <Image src={artwork} alt="" width={64} height={64} className={`shrink-0 object-contain ${className}`} />
      );
   }

   const Icon = ICONS[trackId as keyof typeof ICONS];

   return (
      <span
         aria-hidden="true"
         className={`inline-flex shrink-0 aspect-square items-center justify-center rounded-full bg-[#f5f8e3] text-[#0A2724] ${className}`}
      >
         <Icon className="w-1/2 h-1/2" strokeWidth={1.5} />
      </span>
   );
}
