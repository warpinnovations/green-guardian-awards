import TrackRulesPage from "@/app/components/TrackRulesPage";
import { TRACKS } from "@/app/constants/awards";

export default function BusinessCategory() {
   return (
      <TrackRulesPage
         subtitle="For MSMEs and Large Corporations"
         tracks={[TRACKS.msme, TRACKS["large-corporation"]]}
      />
   );
}
