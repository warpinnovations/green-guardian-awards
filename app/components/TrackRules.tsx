import type { Track } from "@/app/constants/awards";

export function EligibilityList({ track }: { track: Track }) {
   return (
      <>
         {track.eligibility.length > 0 && (
            <ul className="list-disc pl-5 space-y-2">
               {track.eligibility.map((item) => (
                  <li key={item}>{item}</li>
               ))}
            </ul>
         )}
         {track.eligibilityPending && (
            <p className="mt-3 italic">{track.eligibilityPending}</p>
         )}
      </>
   );
}

export function RequirementList({ track }: { track: Track }) {
   return (
      <>
         {track.requirements.length > 0 && (
            <ul className="list-disc pl-5 space-y-2">
               {track.requirements.map((item) =>
                  typeof item === "string" ? (
                     <li key={item}>{item}</li>
                  ) : (
                     <li key={item.text}>
                        {item.text}
                        <ul className="mt-2 list-disc pl-5 space-y-1 marker:text-gold">
                           {item.items.map((sub) => (
                              <li key={sub}>{sub}</li>
                           ))}
                        </ul>
                     </li>
                  ),
               )}
            </ul>
         )}
         {track.requirementsPending && (
            <p className="mt-3 italic">{track.requirementsPending}</p>
         )}
      </>
   );
}
