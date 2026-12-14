// Per-track form fields. The submission page and both bid-entry API routes read
// this, so what the form asks for and what the server accepts stay in step.

import type { TrackId } from "./awards";

export type UploadKey =
   | "authorization_form_document"
   | "business_permit_document"
   | "dti_sec_document"
   | "key_visual"
   | "bid_document"
   | "project_documentation"
   | "endorsement_document"
   | "guardian_consent_document";

export type FileKind = "pdf" | "image" | "pdfOrImage";

export const FILE_KINDS: Record<FileKind, { accept: string; mime: string[]; helper: string }> = {
   pdf: { accept: ".pdf", mime: ["application/pdf"], helper: "PDF" },
   image: { accept: ".jpg,.png", mime: ["image/png", "image/jpeg"], helper: "JPG or PNG" },
   pdfOrImage: {
      accept: ".pdf,.jpg,.jpeg,.png",
      mime: ["application/pdf", "image/png", "image/jpeg"],
      helper: "PDF, JPG, or PNG",
   },
};

export const MAX_FILE_SIZE_MB = 5;

export type UploadField = {
   key: UploadKey;
   label: string;
   kind: FileKind;
   required: boolean;
   hint?: string;
};

export type NominationForm = {
   orgNameLabel: string;
   fullNameLabel: string;
   positionLabel: string;
   classifications: { value: string; label: string }[];
   /** Stored in `company_description`. Omit to hide the field. */
   profileLabel?: string;
   descriptionLabel: string;
   descriptionHint?: string;
   /** Uploads in the nominator section, above the bid submission. */
   nominatorUploads: UploadField[];
   /** Uploads in the bid submission section, before supporting documents. */
   bidUploads: UploadField[];
   /** Ask whether any submitted photo or video shows someone under 18. */
   asksAboutMinors: boolean;
   /** No self-nomination: the nominator confirms that the nominee consents. */
   thirdPartyOnly?: boolean;
};

const option = (value: string, label = value) => ({ value, label });

const KEY_VISUAL: UploadField = { key: "key_visual", label: "Key Visual", kind: "image", required: true };
const BID_DOCUMENT: UploadField = { key: "bid_document", label: "Bid Document", kind: "pdf", required: true };
const NOMINATION_FORM: UploadField = { key: "bid_document", label: "Signed Nomination Form", kind: "pdf", required: true };
const PROJECT_DOCUMENTATION: UploadField = { key: "project_documentation", label: "Project Documentation", kind: "pdf", required: true };

const GUARDIAN_CONSENT: UploadField = {
   key: "guardian_consent_document",
   label: "Parental or Guardian Consent",
   kind: "pdfOrImage",
   required: false,
   hint: "Required if any photo or video shows a participant under 18.",
};

const BUSINESS_FIELDS = {
   orgNameLabel: "Name of Company/Corporation",
   fullNameLabel: "Full Name of Authorized Representative",
   positionLabel: "Position/Designation",
   profileLabel: "Company Description",
   descriptionLabel: "Brief Project Description",
   nominatorUploads: [
      { key: "business_permit_document", label: "Business Permit", kind: "pdfOrImage", required: true },
      { key: "dti_sec_document", label: "SEC/DTI Permit", kind: "pdfOrImage", required: true },
   ] as UploadField[],
   bidUploads: [KEY_VISUAL, BID_DOCUMENT, PROJECT_DOCUMENTATION],
   asksAboutMinors: false,
};

export const NOMINATION_FORMS: Record<TrackId, NominationForm> = {
   lgu: {
      orgNameLabel: "Name of Local Government Unit",
      fullNameLabel: "Full Name of Authorized Representative",
      positionLabel: "Position/Designation",
      classifications: [
         option("Component City"),
         option("Municipality"),
         option("Highly Urbanized City"),
         option("Barangay (Iloilo City)"),
      ],
      descriptionLabel: "Brief Project Description",
      nominatorUploads: [
         { key: "authorization_form_document", label: "Authorization Form for Representative", kind: "pdf", required: true },
      ],
      bidUploads: [KEY_VISUAL, BID_DOCUMENT, PROJECT_DOCUMENTATION],
      asksAboutMinors: false,
   },
   msme: {
      ...BUSINESS_FIELDS,
      classifications: [
         option("Micro", "Micro (Assets <= 3,000,000; 1-9 employees)"),
         option("Small", "Small (Assets 3,000,000 - 15,000,000; 10-99 employees)"),
         option("Medium", "Medium (Assets 15,000,000 - 100,000,000; 100-199 employees)"),
      ],
   },
   "large-corporation": {
      ...BUSINESS_FIELDS,
      classifications: [option("Large", "Large (Assets > 100,000,000; 200+ employees)")],
   },
   individual: {
      orgNameLabel: "Name of Nominee",
      fullNameLabel: "Full Name of Nominator (not the nominee)",
      positionLabel: "Relationship to Nominee",
      classifications: [
         option("Farmer or Fisherfolk"),
         option("Community Leader or Volunteer"),
         option("Educator or Researcher"),
         option("Resident"),
      ],
      profileLabel: "Nominee Profile",
      descriptionLabel: "Initiative Description",
      descriptionHint: "Include objectives, activities, and duration.",
      nominatorUploads: [],
      bidUploads: [
         KEY_VISUAL,
         { ...NOMINATION_FORM, hint: "Completed by the third-party nominator, with the nominee's consent." },
         PROJECT_DOCUMENTATION,
         {
            key: "endorsement_document",
            label: "Endorsement",
            kind: "pdfOrImage",
            required: false,
            hint: "From a community leader, LGU official, school head, or partner organization.",
         },
         GUARDIAN_CONSENT,
      ],
      asksAboutMinors: true,
      thirdPartyOnly: true,
   },
   youth: {
      orgNameLabel: "Name of Youth Council or Organization",
      fullNameLabel: "Full Name of Authorized Representative (SK Chairperson, President, or Adviser)",
      positionLabel: "Position/Designation",
      classifications: [
         option("SK Council or Federation"),
         option("School or Campus-based Organization"),
         option("Community-based Youth Group or Volunteer Network"),
         option("Youth-led Association"),
         option("Church, Civic, or NGO Youth Group"),
      ],
      profileLabel: "Organization Profile (type, location, years active, number of members, and officers)",
      descriptionLabel: "Initiative Description",
      descriptionHint:
         "Include objectives, activities, implementation approach, duration, the role of youth members, and how the initiative will continue after the current officers' or project's term.",
      nominatorUploads: [
         {
            key: "authorization_form_document",
            label: "Proof of Official Status",
            kind: "pdf",
            required: true,
            hint: "SK certification, school or LGU accreditation, or registration papers.",
         },
      ],
      bidUploads: [
         KEY_VISUAL,
         NOMINATION_FORM,
         PROJECT_DOCUMENTATION,
         {
            key: "endorsement_document",
            label: "Endorsement",
            kind: "pdfOrImage",
            required: false,
            hint: "Required if the initiative involved outside stakeholders.",
         },
         GUARDIAN_CONSENT,
      ],
      asksAboutMinors: true,
   },
};

export function uploadFields(trackId: TrackId): UploadField[] {
   const form = NOMINATION_FORMS[trackId];
   return [...form.nominatorUploads, ...form.bidUploads];
}

export function isUploadRequired(field: UploadField, includesMinors: boolean) {
   return field.required || (field.key === "guardian_consent_document" && includesMinors);
}

// Downloadable templates in public/files, by award. Awards without an entry
// (Green Tourism, the two major awards) show no download button.
export const BID_TEMPLATES: Record<string, string> = {
   "The LGU-Led Ecological Stewardship Award":
      "LGU Bid Requirement Green Guardian Awards (The LGU-Led Ecological Stewardship Award).docx",
   "The Circular Economy and Waste Management Excellence Award":
      "LGU Bid Requirement Green Guardian Awards (The Circular Economy and Waste Management Excellence Award).docx",
   "The Green Infrastructure and Climate Action Award":
      "LGU Bid Requirement Green Guardian Awards (The Green Infrastructure and Climate Action Award).docx",
   "The Sustainable Operations Excellence Award":
      "MSMEs and Large Corp Bid Requirement Green Guardian Awards (The Sustainable Operations Excellence Award).docx",
   "The Green Product/Service Innovation Award":
      "MSMEs and Large Corp Bid Requirement Green Guardian Awards (The Green Product_Service Innovation Award).docx",
   "The Community Engagement for Environmental Impact Award":
      "MSMEs and Large Corp Bid Requirement Green Guardian Awards (The Community Engagement for Environmental Award).docx",
};

export const AUTHORIZATION_TEMPLATE = "Green Guardian - LGU - Authorization Letter.docx";
export const PROJECT_DOCUMENTATION_TEMPLATE = "Supporting Docs (Green Guardian Awards) .pptx";
