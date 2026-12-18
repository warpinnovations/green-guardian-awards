// Builds public/files/Green Guardian Awards Primer.pdf from the shared award
// data, so the PDF and the website say the same thing.
//
//   node scripts/primer/build.mjs
//
// Needs Node 22.18 or later (it imports a .ts file) and Google Chrome. Set
// CHROME_PATH if Chrome is not in the default macOS location.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
   AWARDS_YEAR,
   JUDGING_CRITERIA,
   MAJOR_AWARDS,
   PRIMER_FILE,
   SUBMISSIONS_OPENING,
   TRACKS,
   TRACK_LIST,
} from "../../app/constants/awards.ts";

const here = dirname(fileURLToPath(import.meta.url));
const output = join(here, "../../public/files", PRIMER_FILE);
const chrome =
   process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
const pending = (note) => (note ? `<p class="pending">${esc(note)}</p>` : "");

const box = (title, ...rows) =>
   `<table class="box"><tr><th>${title}</th></tr>${rows.map((r) => `<tr><td>${r}</td></tr>`).join("")}</table>`;

const awardRow = (award) =>
   `<p class="name">${esc(award.title)}${award.isNew ? " (new)" : ""}</p>
    <p>${esc(award.description)}</p>
    ${award.examples ? `<p class="examples">Examples: ${esc(award.examples)}</p>` : ""}`;

// Short boxes move to the next page whole, so a heading is never left behind.
const keep = (table) => table.replace('class="box"', 'class="box keep"');

const eligibility = (lines, note) =>
   keep(box("Eligibility Criteria and Guidelines", (lines.length ? list(lines.map(esc)) : "") + pending(note)));

const requirements = (track) =>
   keep(box(
      "Minimum Requirements",
      (track.requirements.length
         ? list(
              track.requirements.map((item) =>
                 typeof item === "string" ? esc(item) : esc(item.text) + list(item.items.map(esc)),
              ),
           )
         : "") + pending(track.requirementsPending),
   ));

// The two business tracks share every rule except the years in operation.
function businessLines() {
   const msme = TRACKS.msme.eligibility;
   const large = TRACKS["large-corporation"].eligibility;
   if (msme.length !== large.length) {
      return [...msme.map((l) => `MSMEs: ${l}`), ...large.map((l) => `Large corporations: ${l}`)];
   }
   return msme.flatMap((line, i) =>
      line === large[i] ? [line] : [`MSMEs: ${line}`, `Large corporations: ${large[i]}`],
   );
}

const section = (title, ...parts) => `<h2>${title}</h2>${parts.join("")}`;

const relatedAward = (track) =>
   `<p>Related major award: <b>${esc(track.awards[0].title)}</b>.</p>`;

const body = `
<h1>GREEN GUARDIAN AWARDS ${AWARDS_YEAR}</h1>
<p>The Green Guardian Awards (GGA) is the Daily Guardian's biggest annual gathering of sustainability and
environmental stewards in Western Visayas. It is an environmental stewardship program that celebrates Local
Government Units (LGUs), businesses, individuals, and youth organizations driving climate resilience and
sustainability across the region.</p>
<p>The Awards serve as a platform to showcase best practices, inspire innovative solutions, and promote a
collaborative approach to sustainable development, highlighting initiatives where communities are central and
active partners.</p>
<p><b>Nominations open in ${SUBMISSIONS_OPENING}.</b></p>

<h3>PRIMARY GOAL AND OBJECTIVES</h3>
<p>To recognize, celebrate, and scale local sustainability initiatives by connecting LGUs, businesses, and
communities in shared environmental stewardship.</p>
${list([
   "To establish a benchmark for excellence in sustainable practices.",
   "To showcase innovative and replicable environmental projects.",
   "To strengthen the partnership between LGUs, businesses, and communities in environmental protection.",
   "To raise public awareness and inspire wider adoption of eco-friendly habits and policies.",
])}

<h3>CATEGORIES OF AWARDS</h3>
<table class="box categories">
   <tr><th>Category</th><th>Who can be nominated</th></tr>
   ${TRACK_LIST.map((t, i) => `<tr><td>${i + 1}. ${esc(t.title)}</td><td>${esc(t.nominees)}</td></tr>`).join("")}
</table>

${box("MAJOR AWARDS", ...MAJOR_AWARDS.map(awardRow))}

<h3>JUDGING CRITERIA</h3>
${box(
   "Entries will be evaluated based on the following framework:",
   ...JUDGING_CRITERIA.map((c) => `<b>${esc(c.name)} (${c.weight}%):</b> ${esc(c.looksFor)}`),
)}

${section(
   "CATEGORY 1: LOCAL GOVERNMENT UNITS",
   eligibility(TRACKS.lgu.eligibility, TRACKS.lgu.eligibilityPending),
   requirements(TRACKS.lgu),
   box("SPECIAL AWARDS", ...TRACKS.lgu.awards.map(awardRow)),
)}

${section(
   "CATEGORIES 2 AND 3: MSMEs &amp; LARGE CORPORATIONS",
   "<p>MSMEs and Large Corporations compete for the same three awards, but each group is judged separately, with one winner per award in each group.</p>",
   eligibility(businessLines()),
   requirements(TRACKS.msme),
   box("SPECIAL AWARDS", ...TRACKS.msme.awards.map(awardRow)),
)}

${["individual", "youth"]
   .map((id, i) => {
      const track = TRACKS[id];
      return section(
         `CATEGORY ${i + 4}: ${esc(track.title.toUpperCase())}`,
         `<p><b>Who can be nominated:</b> ${esc(track.nominees)}</p>`,
         eligibility(track.eligibility, track.eligibilityPending),
         requirements(track),
         relatedAward(track),
      );
   })
   .join("")}
`;

const banner = readFileSync(join(here, "banner.png")).toString("base64");

// The banner sits in a table header so Chrome repeats it on every page.
const html = `<!doctype html><html><head><meta charset="utf-8"><title>Green Guardian Awards ${AWARDS_YEAR} Primer</title>
<style>
   @page { size: 8.5in 14in; margin: 6pt 0 36pt; }
   * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
   body { margin: 0; font: 10.5pt/1.45 Tahoma, Verdana, sans-serif; color: #111; }
   table.page { width: 100%; border-collapse: collapse; }
   table.page > thead > tr > td { padding: 0 0 18pt; }
   table.page > tbody > tr > td { padding: 0 72pt; }
   thead img { display: block; width: 100%; }
   h1 { font-size: 14pt; margin: 0 0 12pt; }
   h2 { font-size: 13.5pt; color: #274e13; text-decoration: underline; margin: 18pt 0 12pt; break-after: avoid; }
   h3 { font-size: 11pt; text-decoration: underline; margin: 18pt 0 8pt; break-after: avoid; }
   p { margin: 0 0 8pt; orphans: 3; widows: 3; }
   ul { margin: 4pt 0; padding-left: 20pt; }
   table.box { width: 100%; border-collapse: collapse; margin: 0 0 12pt; }
   table.box th, table.box td { border: 1px solid #000; padding: 5pt 7pt; text-align: left; vertical-align: top; }
   table.box th { background: #d9ead3; }
   table.box tr { break-inside: avoid; }
   table.keep { break-inside: avoid; }
   table.categories td:first-child { width: 36%; font-weight: bold; }
   td p:last-child { margin-bottom: 0; }
   .name { font-weight: bold; margin-bottom: 2pt; }
   .examples { font-size: 9.5pt; }
   .pending { font-style: italic; margin-top: 6pt; }
</style></head><body>
<table class="page">
   <thead><tr><td><img src="data:image/png;base64,${banner}" alt="Green Guardian Awards, Daily Guardian"></td></tr></thead>
   <tbody><tr><td>${body}</td></tr></tbody>
</table>
</body></html>`;

const work = mkdtempSync(join(tmpdir(), "gga-primer-"));
try {
   const page = join(work, "primer.html");
   writeFileSync(page, html);
   execFileSync(
      chrome,
      [
         "--headless",
         "--disable-gpu",
         "--no-pdf-header-footer",
         `--user-data-dir=${join(work, "profile")}`,
         `--print-to-pdf=${output}`,
         pathToFileURL(page).href,
      ],
      { stdio: "ignore", timeout: 60_000 },
   );
   console.log(`Wrote ${output}`);
} finally {
   rmSync(work, { recursive: true, force: true });
}
