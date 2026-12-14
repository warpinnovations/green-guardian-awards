import CollapsibleText from "../CollapsibleText";
import TrackIcon from "../TrackIcon";
import { GOLD_BUTTON } from "../theme";
import { EligibilityList, RequirementList } from "../TrackRules";
import { SUBMISSIONS_OPEN, type Track } from "@/app/constants/awards";

interface NominationCardProps {
   track: Track;
   onClick: () => void;
   className?: string;
}

export function NominationCard({ track, onClick, className = "" }: NominationCardProps) {
   return (
      <div
         className={`rounded-[22px] border-t-4 border-gold bg-white/95 text-forest shadow-[0_18px_44px_rgba(10,39,36,0.10)] transition hover:shadow-[0_22px_50px_rgba(10,39,36,0.18)] ${className}`}
      >
         <div className="lg:p-7 p-4.5 flex flex-col h-full">
            <div className="flex justify-between items-center gap-4">
               <h3 className="text-xl font-semibold">{track.title}</h3>
               <TrackIcon trackId={track.id} className="w-14" />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink">{track.nominees}</p>
            <CollapsibleText title="Eligibility Criteria" className="mt-6 cursor-pointer">
               <EligibilityList track={track} />
            </CollapsibleText>
            <CollapsibleText title="Minimum Requirements" className="my-5">
               <RequirementList track={track} />
            </CollapsibleText>
            {SUBMISSIONS_OPEN ? (
               <button onClick={onClick} className={`${GOLD_BUTTON} mt-auto w-full px-4 py-3.5`}>
                  Nominate Now
               </button>
            ) : (
               <button
                  type="button"
                  disabled
                  className="mt-auto w-full cursor-not-allowed rounded-full border border-forest/15 bg-forest/5 px-4 py-3.5 font-bold text-ink/70"
               >
                  Not Yet Open
               </button>
            )}
         </div>
      </div>
   );
}
