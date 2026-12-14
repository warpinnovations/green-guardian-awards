// Single source of truth for the 2027 tracks, awards and rules.
// The website, the nomination forms, the API checks and the primer PDF
// (scripts/primer/build.mjs) all read from this file.
//
// Rules the committee has not confirmed are left out and announced through
// `eligibilityPending` / `requirementsPending`.

export const AWARDS_YEAR = 2027;

// Set to true when nominations open. While it is false the form shows a notice,
// the "Nominate" buttons are disabled and the submission APIs refuse requests.
export const SUBMISSIONS_OPEN: boolean = false;

export const SUBMISSIONS_OPENING = "January 2027";
export const SUBMISSIONS_CLOSED_NOTICE = `Submissions open in ${SUBMISSIONS_OPENING}`;

export const REGION = "Western Visayas";

export const SLOGAN = `Celebrating Sustainability and Ecological Innovation in ${REGION}`;

export const TAGLINE =
   "The Daily Guardian's biggest annual gathering of sustainability and environmental stewards in Western Visayas.";

export const PRIMER_FILE = "Green Guardian Awards Primer.pdf";

export type TrackId = "lgu" | "msme" | "large-corporation" | "individual" | "youth";

export type Award = {
   title: string;
   description: string;
   examples: string;
   isNew?: boolean;
};

export type Requirement = string | { text: string; items: string[] };

export type Track = {
   id: TrackId;
   /** Plural name used on cards and headings. */
   title: string;
   /** Singular name used on the form and in the confirmation email. */
   label: string;
   nominees: string;
   eligibility: string[];
   eligibilityPending?: string;
   requirements: Requirement[];
   requirementsPending?: string;
   awards: Award[];
};

const LGU_AWARDS: Award[] = [
   {
      title: "The LGU-Led Ecological Stewardship Award",
      description:
         "Recognizes an LGU-led initiative that effectively empowers and mobilizes its community as active partners in environmental protection. It honors projects designed and implemented by the LGU while fostering strong community engagement and co-ownership.",
      examples:
         "Sustained community clean-up drives, volunteer or community-based environmental monitoring groups, local ordinances supporting community stewardship, citizen-led river, coastal, or watershed protection programs, and community-managed mangrove or watershed restoration with measured results.",
   },
   {
      title: "The Circular Economy and Waste Management Excellence Award",
      description:
         "Honors an LGU program or project that demonstrates innovation and effectiveness in solid waste management, moving beyond basic collection toward waste reduction, reuse, recycling, and circular economy practices.",
      examples:
         "Waste segregation at source, reduction of single-use plastics, composting and food waste diversion, community-managed Material Recovery Facilities (MRFs), and high-diversion recycling programs with private sector or MSME partners for upcycling.",
   },
   {
      title: "The Green Infrastructure and Climate Action Award",
      description:
         "Recognizes LGUs that have implemented completed projects integrating climate-resilient and environmentally sustainable solutions into urban or rural planning, addressing climate risks while improving environmental quality and community well-being.",
      examples:
         "Tree planting and green buffers, parks and public green spaces for residents, protected bike lanes and pedestrian-friendly spaces, renewable energy in public facilities, rainwater harvesting systems and farm reservoirs, erosion control, and mangrove belts or other nature-based flood mitigation.",
   },
   {
      title: "The Green Tourism Award",
      isNew: true,
      description:
         "Recognizes an LGU that manages its tourist destinations and visitor activities in ways that protect the environment and create income for local communities. It honors sustained programs that keep visitor impact within what local ecosystems can handle, while giving residents a share in tourism's benefits.",
      examples:
         "Sustainable management at tourist sites, visitor guidelines and environmental fees reinvested in site upkeep, trained local guides and community-based tourism enterprises, visitor limits based on a site's carrying capacity, and destination management plans that combine ecosystem protection with community-run tourism.",
   },
];

const BUSINESS_AWARDS: Award[] = [
   {
      title: "The Sustainable Operations Excellence Award",
      description:
         "Recognizes a business that has systematically integrated sustainability into its core operations, demonstrating measurable improvements in resource efficiency, responsible sourcing, and environmental management across its value chain.",
      examples:
         "Significant reductions in energy and water consumption, achieving zero-waste-to-landfill or near-zero waste operations, ethical and sustainable sourcing of raw materials, and transition to environmentally responsible or low-carbon supply chains.",
   },
   {
      title: "The Green Product/Service Innovation Award",
      description:
         "Honors a business whose primary product or service delivers a direct environmental benefit, offering practical and innovative solutions to environmental challenges through its core business model.",
      examples:
         "Development or production of biodegradable or eco-friendly packaging, organic, regenerative, or climate-smart agricultural products, sustainable tourism services that promote conservation and local livelihoods, and clean energy, energy-efficiency, or environmental technology solutions.",
   },
   {
      title: "The Community Engagement for Environmental Impact Award",
      description:
         "Recognizes a business that goes beyond traditional corporate social responsibility by actively partnering with communities to drive sustained environmental action, capacity-building, and shared environmental stewardship.",
      examples:
         "Training and supporting communities to establish environmental enterprises (such as waste-to-craft or recycling livelihoods), long-term environmental education programs in public schools, and adoption, rehabilitation, and stewardship of public spaces.",
   },
];

export const SUSTAINABILITY_HERO: Award = {
   title: "Sustainability Hero of the Year",
   description:
      "Recognizes an individual in Western Visayas whose personal initiative protects the environment and inspires others in the community to act.",
   examples:
      "Teachers and volunteers leading clean-ups or environmental education, farmers and fisherfolk leaders adopting sustainable practices, neighborhood organizers mobilizing neighbors as co-owners of a solution, waste workers and eco-entrepreneurs, and inventors of local green solutions.",
};

export const SPROUTING_GUARDIANS: Award = {
   title: "Sprouting Guardians of the Year",
   description:
      "Recognizes a youth council or organization that took the initiative to protect the environment in its community or on its campus.",
   examples:
      "Campus clean-ups and waste segregation, school or barangay gardens, tree and mangrove planting, SK-led programs on waste, water, or renewable energy, youth-run composting or recycling projects, and youth innovation projects with local partners.",
};

export const MAJOR_AWARDS: Award[] = [SUSTAINABILITY_HERO, SPROUTING_GUARDIANS];

// The prior-award rule (LGUs and businesses) stays until the committee confirms
// whether to drop it.
const businessEligibility = (yearsInOperation: string): string[] => [
   "Must be a legally registered business operating within Western Visayas (Region 6).",
   "Business size (micro, small, medium or large) follows DTI definitions.",
   `Must have been in operation for at least ${yearsInOperation}.`,
   "Must be compliant with relevant environmental laws and regulations, with no major unresolved violations.",
   "The nominated initiative must not have received recognition from any regional, national, or international award-giving body.",
];

const BUSINESS_REQUIREMENTS: Requirement[] = [
   "Completed nomination form signed by an authorized company representative.",
   "Business profile, including nature of business, years of operation, and scale (MSME or large enterprise).",
   "Description of the sustainability initiative, including objectives, implementation approach, and duration.",
   {
      text: "Supporting documents, such as:",
      items: [
         "Sustainability or CSR reports",
         "Internal policies, certifications, or audit summaries (if available)",
         "Photos, videos, or media features of the initiative",
      ],
   },
   "Proof of impact, where applicable (for example, resource savings, waste reduction data, or number of communities engaged).",
   "Community or partner endorsements, if the initiative involves external stakeholders.",
   "Designated contact person for validation, interviews, or site visits.",
];

export const TRACKS: Record<TrackId, Track> = {
   lgu: {
      id: "lgu",
      title: "Local Government Units",
      label: "Local Government Unit",
      nominees:
         "Municipalities and component cities in Western Visayas, and Iloilo City (the highly urbanized city) with its barangays.",
      eligibility: [
         "Only municipalities, component cities, the highly urbanized city (Iloilo City), and barangays of Iloilo City within Western Visayas (Region 6) are eligible to participate.",
         "Must have at least one implemented environmental or sustainability initiative aligned with the award category being applied for.",
         "The project or program must have been implemented for a minimum of three (3) years prior to nomination.",
         "The initiative must be currently active or institutionalized, not a one-time or discontinued activity.",
         "The nominated initiative must not have received recognition or awards from any regional, national, or international award-giving body.",
         "Only one initiative per award category can be submitted.",
         "A single initiative cannot be submitted in multiple categories.",
      ],
      requirements: [
         "Completed nomination form endorsed by the Local Chief Executive or authorized representative.",
         "Project description outlining objectives, implementation strategy, timeline, and outcomes.",
         {
            text: "Proof of implementation, such as:",
            items: [
               "Ordinances, executive orders, or resolutions (if applicable)",
               "Program reports or monitoring data",
               "Photographs or videos of on-ground activities",
               "Evidence of community involvement (MOUs, participation records)",
               "Testimonials or certifications from beneficiaries",
            ],
         },
         "Contact details of a focal person for validation and possible site inspection.",
      ],
      awards: LGU_AWARDS,
   },
   msme: {
      id: "msme",
      title: "Micro, Small, and Medium Enterprises",
      label: "MSME",
      nominees: "Legally registered MSMEs operating in Region 6.",
      eligibility: businessEligibility(
         "two (2) years (micro and small enterprises) or five (5) years (medium enterprises)",
      ),
      requirements: BUSINESS_REQUIREMENTS,
      awards: BUSINESS_AWARDS,
   },
   "large-corporation": {
      id: "large-corporation",
      title: "Large Corporations",
      label: "Large Corporation",
      nominees: "Legally registered large corporations operating in Region 6.",
      eligibility: businessEligibility("five (5) years"),
      requirements: BUSINESS_REQUIREMENTS,
      awards: BUSINESS_AWARDS,
   },
   individual: {
      id: "individual",
      title: "Individuals",
      label: "Individual",
      nominees:
         "Farmers and fisherfolk, community leaders and volunteers, educators and researchers, and residents of Western Visayas.",
      eligibility: [
         "Must be a resident of Western Visayas (Region 6).",
         "Must lead the nominated initiative.",
      ],
      eligibilityPending:
         "Further eligibility guidelines, including how long the initiative must have run, are to be announced.",
      requirements: [
         "Nomination form completed by a third-party nominator, with the nominee's consent. Self-nominations are not accepted.",
      ],
      requirementsPending: "Other minimum requirements are to be announced.",
      awards: [SUSTAINABILITY_HERO],
   },
   youth: {
      id: "youth",
      title: "Youth Organizations",
      label: "Youth Organization",
      nominees:
         "Sangguniang Kabataan (SK) councils and federations, school and campus-based youth organizations, community-based youth groups and volunteer networks, youth-led associations, and church, civic, and NGO youth groups.",
      eligibility: [
         "Must be a youth council or youth organization based in Western Visayas (Aklan, Antique, Capiz, Guimaras, Iloilo, or Iloilo City). This includes SK councils and federations, school-based youth organizations, and community or LGU-accredited youth groups.",
         "Must be youth-led, with the initiative planned and carried out by members aged 15 to 30.",
         "Must have been active for at least one (1) year.",
         "Must be in good standing with its school, LGU, or governing body, with no unresolved administrative, financial, or environmental issues.",
      ],
      eligibilityPending: "The minimum running period for the nominated initiative is to be announced.",
      requirements: [
         "Nomination form, completed and signed by an authorized representative (SK Chairperson, organization president, or adviser).",
         "Organization profile, including the type of organization, location, years active, number of members, and officer details.",
         "Description of the environmental initiative, covering objectives, activities, implementation approach, duration, and the role of youth members, including how the initiative will continue after the current officers' or project's term.",
         {
            text: "Supporting documents, such as:",
            items: [
               "Proof of official status (SK certification, school or LGU accreditation, or registration papers)",
               "Project proposals, resolutions, or accomplishment reports",
               "Photos, videos, or media features of the initiative",
            ],
         },
         "Proof of impact, where applicable (for example, kilograms of waste diverted, trees or mangroves planted and survival rate, number of participants or households reached, or policies adopted).",
         "Endorsement from a school head, adviser, barangay or LGU official, or partner organization if the initiative involved outside stakeholders.",
         "Parental or guardian consent for participants under 18 whose photos or videos are submitted.",
         "Designated contact person for validation, interviews, or site visits.",
      ],
      awards: [SPROUTING_GUARDIANS],
   },
};

export const TRACK_LIST: Track[] = Object.values(TRACKS);

export function isTrackId(value: unknown): value is TrackId {
   return typeof value === "string" && Object.hasOwn(TRACKS, value);
}

export const JUDGING_CRITERIA = [
   {
      name: "Impact",
      weight: 40,
      looksFor:
         "Measurable results. Quantifiable data on waste reduction, energy saved, carbon emissions avoided, number of people engaged, etc.",
   },
   {
      name: "Sustainability and Replicability",
      weight: 25,
      looksFor:
         "The long-term viability of the project without constant external funding and its potential to be successfully implemented in other localities or industries.",
   },
   {
      name: "Community Engagement and Inclusivity",
      weight: 20,
      looksFor:
         "The depth and authenticity of community involvement in the project's planning, implementation, and maintenance.",
   },
   {
      name: "Innovation and Creativity",
      weight: 15,
      looksFor:
         "The uniqueness of the solution, use of new technology, or a creative approach to a long-standing environmental problem.",
   },
];
