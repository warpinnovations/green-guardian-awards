"use client";

import { AWARDS_YEAR } from "@/app/constants/awards";
import { GoldRule } from "../theme";

export default function FooterSection() {
  return (
     <footer className="relative w-full bg-forest text-white">
        <GoldRule />
        <div className="mx-auto max-w-7xl px-4 py-8 text-center space-y-3">
           {/* Legal */}
           <p className="text-sm text-white/80">
              &copy; {AWARDS_YEAR} Green Guardian Awards. All
              rights reserved.
           </p>

           {/* Credentials */}
           <p className="text-[13px] text-white/80 leading-relaxed">
              Powered by{" "}
              <span className="font-semibold text-white/90">Prometheus WARP</span>
              .
              <br />
              Organized and administered by{" "}
              <span className="font-medium text-gold-light">
                 Daily Guardian
              </span>
              , a renascent Iloilo-based publishing firm and media organization.
           </p>
           <p className="text-[13px] text-white/90">For inquiries, please contact us at <a href="mailto:dailyguardianmarketing@gmail.com" className="text-gold-light">dailyguardianmarketing@gmail.com</a>.</p>
        </div>
     </footer>
  );
}