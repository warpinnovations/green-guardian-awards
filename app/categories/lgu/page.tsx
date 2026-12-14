import TrackRulesPage from "@/app/components/TrackRulesPage";
import { TRACKS } from "@/app/constants/awards";

export default function LGUCategory() {
   return <TrackRulesPage subtitle="For Local Government Units" tracks={[TRACKS.lgu]} />;
}
