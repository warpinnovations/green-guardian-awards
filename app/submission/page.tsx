"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, FileDown, ImageUp } from "lucide-react";
import DragDropUpload from "@/app/components/DragDropUpload";
import DropdownMenu from "@/app/components/Dropdown";
import Header from "@/app/components/Header";
import { uploadWithToken, withRetry } from "@/app/utils/upload";
import FooterSection from "@/app/components/sections/FooterSection";
import { CARD, GOLD_BUTTON, GoldBackdrop, GoldRule, PageBanner } from "@/app/components/theme";
import SubmissionsClosed from "@/app/components/SubmissionsClosed";
import { SUBMISSIONS_OPEN, TRACKS, isTrackId, type TrackId } from "@/app/constants/awards";
import {
   AUTHORIZATION_TEMPLATE,
   BID_TEMPLATES,
   FILE_KINDS,
   MAX_FILE_SIZE_MB,
   NOMINATION_FORMS,
   PROJECT_DOCUMENTATION_TEMPLATE,
   isUploadRequired,
   uploadFields,
   type UploadField,
   type UploadKey,
} from "@/app/constants/nominationForms";

interface BidEntryProps {
   orgName: string;
   orgAddress: string;
   classification: string;
   fullName: string;
   position: string;
   email: string;
   contactNumber: string;
   website?: string;
   facebookPage?: string;
   companyDescription?: string;
   altContactPerson?: string;
   altContactNumber?: string;
   altEmail?: string;
   awardCategory: string;
   projectTitle: string;
   projectDescription: string;
   supportingDocument: File[] | null;
   videoLink?: string;
}

type Uploads = Partial<Record<UploadKey, File[]>>;

type FormErrorKey =
   | keyof BidEntryProps
   | UploadKey
   | "includesMinors"
   | "guardianConsentConfirmed"
   | "nomineeConsentConfirmed"
   | "termsAccepted"
   | "infoCertified"
   | "dataPrivacyConcerns";

// Tracks with a single award or classification have it selected already.
function initialEntry(trackId: TrackId): BidEntryProps {
   const { awards } = TRACKS[trackId];
   const { classifications } = NOMINATION_FORMS[trackId];

   return {
      orgName: "",
      orgAddress: "",
      classification: classifications.length === 1 ? classifications[0].value : "",
      fullName: "",
      position: "",
      email: "",
      contactNumber: "",
      website: "",
      facebookPage: "",
      companyDescription: "",
      altContactPerson: "",
      altContactNumber: "",
      altEmail: "",
      awardCategory: awards.length === 1 ? awards[0].title : "",
      projectTitle: "",
      projectDescription: "",
      supportingDocument: null,
      videoLink: "",
   };
}

const INPUT_BASE = "rounded-lg border bg-white p-2.5 text-forest focus:outline-none focus:ring-2";
const INPUT = `${INPUT_BASE} border-forest/20 focus:ring-gold`;
const INPUT_ERROR = `${INPUT_BASE} border-red-500 focus:ring-red-300`;

const downloadHref = (file: string) => `/api/download/${encodeURIComponent(file)}`;

type PageProps = {
   searchParams: Promise<{ nominee?: string }>;
};

export default function SubmissionPage(props: PageProps) {
   return SUBMISSIONS_OPEN ? <EntrySubmission {...props} /> : <SubmissionsClosed />;
}

function EntrySubmission({ searchParams }: PageProps) {
   const router = useRouter();
   const params = use(searchParams);
   const trackId: TrackId = isTrackId(params.nominee) ? params.nominee : "lgu";
   const track = TRACKS[trackId];
   const form = NOMINATION_FORMS[trackId];

   const [dataPrivacyConcerns, setDataPrivacyConcerns] = useState(false);
   const [termsAccepted, setTermsAccepted] = useState(false);
   const [infoCertified, setInfoCertified] = useState(false);
   const [guardianConsentConfirmed, setGuardianConsentConfirmed] = useState(false);
   const [nomineeConsentConfirmed, setNomineeConsentConfirmed] = useState(false);
   const [includesMinors, setIncludesMinors] = useState<boolean | null>(null);
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [submissionCompleted, setSubmissionCompleted] = useState(false);

   const [errors, setErrors] = useState<Partial<Record<FormErrorKey, string>>>({});
   const [submittedOnce, setSubmittedOnce] = useState(false);
   const headerOffsetPx = 110;

   const [entry, setEntry] = useState<BidEntryProps>(() => initialEntry(trackId));
   const [uploads, setUploads] = useState<Uploads>({});

   const isEmptyStr = (v: unknown) => typeof v !== "string" || !v.trim();

   // Errors are added in page order: the first one is scrolled into view.
   const validate = () => {
      const e: Partial<Record<FormErrorKey, string>> = {};

      const requireUpload = (field: UploadField) => {
         if (isUploadRequired(field, includesMinors === true) && !uploads[field.key]?.length) {
            e[field.key] = `Please upload: ${field.label}.`;
         }
      };

      // Text / selections
      if (isEmptyStr(entry.awardCategory)) e.awardCategory = "Please select an award category.";
      if (isEmptyStr(entry.orgName)) e.orgName = "Please enter the name.";
      if (isEmptyStr(entry.classification)) e.classification = "Please select a classification.";
      if (isEmptyStr(entry.orgAddress)) e.orgAddress = "Please enter the address.";
      if (isEmptyStr(entry.fullName)) e.fullName = "Please enter the full name.";
      if (isEmptyStr(entry.position)) e.position = "Please fill out this field.";
      if (isEmptyStr(entry.email)) e.email = "Please enter a valid email address.";
      if (isEmptyStr(entry.contactNumber)) e.contactNumber = "Please enter a contact number.";

      if (form.profileLabel && isEmptyStr(entry.companyDescription)) {
         e.companyDescription = "Please provide a short description.";
      }

      form.nominatorUploads.forEach(requireUpload);

      if (isEmptyStr(entry.projectTitle)) e.projectTitle = "Please enter the project title.";
      if (isEmptyStr(entry.projectDescription)) e.projectDescription = "Please enter the description.";

      // Files
      form.bidUploads.forEach((field) => {
         if (field.key === "guardian_consent_document" && includesMinors === null) {
            e.includesMinors = "Please answer this question.";
         }
         requireUpload(field);
      });
      if (!form.supportingDocsOptional && !entry.supportingDocument?.length) {
         e.supportingDocument = "Please upload at least one supporting document.";
      }

      // Consents
      if (form.thirdPartyOnly && !nomineeConsentConfirmed) {
         e.nomineeConsentConfirmed = "Please confirm the nominee's consent.";
      }
      if (!infoCertified) e.infoCertified = "Please check the certification box.";
      if (!termsAccepted) e.termsAccepted = "Please check the consent box.";
      if (!guardianConsentConfirmed) e.guardianConsentConfirmed = "Please check the guardian consent box.";
      if (!dataPrivacyConcerns) e.dataPrivacyConcerns = "Please complete the data privacy consent.";

      return e;
   };

   const scrollToField = (key: FormErrorKey) => {
      const el = document.getElementById(`field-${key}`);
      if (!el) return;

      const y = el.getBoundingClientRect().top + window.scrollY - headerOffsetPx;
      window.scrollTo({ top: y, behavior: "smooth" });

      // optional "flash"
      el.classList.add("ring-2", "ring-[#D4AF37]");
      setTimeout(() => {
         el.classList.remove("ring-2", "ring-[#D4AF37]");
      }, 900);
   };

   const fieldClass = (key: FormErrorKey) => {
      const show = submittedOnce && !!errors[key];
      return show ? INPUT_ERROR : INPUT;
   };

   const showError = (key: FormErrorKey) => submittedOnce && !!errors[key];

   // If user changes a field after submit attempt, clear that specific error
   const clearError = (key: FormErrorKey) => {
      setErrors((prev) => {
         const next = { ...prev };
         delete next[key];
         return next;
      });
   };

   const handleOnChange = (field: keyof BidEntryProps, value: string | File[]) => {
      setEntry((prev) => ({ ...prev, [field]: value }) as BidEntryProps);
      clearError(field);
   };

   const handleUpload = (key: UploadKey, files: File[]) => {
      setUploads((prev) => ({ ...prev, [key]: files }));
      clearError(key);
   };

   const resetEntryFields = () => {
      setEntry(initialEntry(trackId));
      setUploads({});
      setIncludesMinors(null);
      setErrors({});
      setSubmittedOnce(false);
   };

   const sendEmail = async ({
      email,
      fullName,
      orgName,
      track,
      awardCategory,
      referenceId,
   }: {
      email: string;
      fullName: string;
      orgName: string;
      track: string;
      awardCategory: string;
      referenceId: string;
   }) => {
      try {
         await fetch("/api/send-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, fullName, orgName, track, awardCategory, referenceId }),
         });
      } catch (error) {
         console.error("Failed to send acceptance email:", error);
      }
   };

   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmittedOnce(true);

      const v = validate();
      setErrors(v);

      // If there are errors: scroll to first one and stop (no uploads, no DB)
      const keys = Object.keys(v) as FormErrorKey[];
      if (keys.length > 0) {
         scrollToField(keys[0]);
         return;
      }

      setIsSubmitting(true);

      try {
         const chosen = uploadFields(trackId).flatMap(({ key }) => {
            const file = uploads[key]?.[0];
            return file ? [{ key, file }] : [];
         });
         const supporting = entry.supportingDocument || [];
         const manifest = (f: File) => ({ name: f.name, type: f.type, size: f.size });

         const initPayload = {
            track: trackId,
            includes_minors: includesMinors === true,
            files: Object.fromEntries(chosen.map(({ key, file }) => [key, manifest(file)])),
            supporting_docs: supporting.map(manifest),
         };

         const initRes = await fetch("/api/bid-entry/init-upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(initPayload),
         });

         const init = await initRes.json();
         if (!initRes.ok) {
            alert(`Upload init failed: ${init.error || "Unknown error"}`);
            return;
         }

         type UploadMeta = { bucket: string; path: string; token: string };
         const metas = (init.files || {}) as Partial<Record<UploadKey, UploadMeta>>;
         const tasks: Array<Promise<void>> = [];

         const enqueueUpload = (meta: UploadMeta | undefined, file: File | undefined) => {
            if (!meta || !file) return;
            tasks.push(
               withRetry(async () => {
                  await uploadWithToken(meta.bucket, meta.path, meta.token, file);
               }, 2),
            );
         };

         chosen.forEach(({ key, file }) => enqueueUpload(metas[key], file));

         const supportingMetas = (init.supporting_docs || []) as UploadMeta[];
         supportingMetas.forEach((meta, i) => enqueueUpload(meta, supporting[i]));

         await Promise.all(tasks);

         // Endorsement and guardian consent are stored with the supporting documents.
         const supportingPaths = [
            ...supportingMetas,
            metas.endorsement_document,
            metas.guardian_consent_document,
         ].flatMap((m) => (m?.path ? [m.path] : []));

         // --- submit DB record ---
         const submitRes = await fetch("/api/create-bid-entry", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
               track: trackId,
               includes_minors: includesMinors === true,
               guardian_consent_confirmed: guardianConsentConfirmed,
               nominee_consent_confirmed: nomineeConsentConfirmed,

               org_name: entry.orgName,
               org_address: entry.orgAddress,
               full_name: entry.fullName,
               position: entry.position,
               classification: entry.classification,
               email: entry.email,
               contact_number: entry.contactNumber,
               website: entry.website || null,
               facebook_page: entry.facebookPage || null,
               company_description: entry.companyDescription || null,
               alt_contact_person: entry.altContactPerson || null,
               alt_contact_number: entry.altContactNumber || null,
               alt_email: entry.altEmail || null,
               award_category: entry.awardCategory,
               project_title: entry.projectTitle,
               project_description: entry.projectDescription,
               video_link: entry.videoLink || null,

               authorization_form_doc_path: metas.authorization_form_document?.path ?? null,
               business_permit_path: metas.business_permit_document?.path ?? null,
               dti_sec_permit_path: metas.dti_sec_document?.path ?? null,

               key_visual_path: metas.key_visual?.path,
               bid_doc_path: metas.bid_document?.path,
               project_doc_path: metas.project_documentation?.path,
               supporting_doc_paths: supportingPaths,

               data_privacy_consent: dataPrivacyConcerns,
               terms_accepted: termsAccepted,
               info_certified: infoCertified,
            }),
         });

         const submitData = await submitRes.json();

         if (!submitRes.ok) {
            alert(`Submission failed: ${submitData.error || "Unknown error"}`);
            return;
         }

         // --- send email on success ---
         await sendEmail({
            email: submitData.email,
            fullName: submitData.full_name,
            orgName: submitData.org_name,
            track: track.label,
            awardCategory: submitData.award_category,
            referenceId: submitData.reference_id,
         })
            .then(() => {
               resetEntryFields();
               setTermsAccepted(false);
               setInfoCertified(false);
               setGuardianConsentConfirmed(false);
               setNomineeConsentConfirmed(false);
               setSubmissionCompleted(true);
            })
            .catch(() => {
               alert("Failed to send confirmation email. Please contact support.");
            });
      } catch (err: unknown) {
         const message = err instanceof Error ? err.message : "Submission failed.";
         alert(message);
      } finally {
         setIsSubmitting(false);
      }
   };

   const handleSuccess = () => {
      setSubmissionCompleted(true);
      router.push("/");
   };

   const downloadButton = (file: string | undefined, label: string) => (
      <a
         href={file ? downloadHref(file) : undefined}
         className={[
            "shrink-0 min-w-44 flex items-center gap-2 rounded-xl border border-gold/50 py-2 lg:px-3 px-2 text-sm font-semibold transition",
            file
               ? "bg-white hover:bg-cream cursor-pointer text-forest"
               : "bg-forest/5 text-ink/50 cursor-not-allowed pointer-events-none",
         ].join(" ")}
         aria-disabled={!file}
      >
         <FileDown size={18} className={file ? "text-gold-ink" : "text-ink/40"} />
         {label}
      </a>
   );

   const templateButton = (field: UploadField) => {
      if (field.key === "authorization_form_document" && trackId === "lgu") {
         return downloadButton(AUTHORIZATION_TEMPLATE, "Download Form");
      }
      if (field.key === "project_documentation") {
         return downloadButton(PROJECT_DOCUMENTATION_TEMPLATE, "Download Template");
      }
      if (field.key === "bid_document") {
         const template = BID_TEMPLATES[entry.awardCategory];
         if (template) return downloadButton(template, "Download Template");
         if (!entry.awardCategory) return downloadButton(undefined, "Select a category first");
      }
      return null;
   };

   const renderUpload = (field: UploadField) => {
      const kind = FILE_KINDS[field.kind];
      const isKeyVisual = field.key === "key_visual";
      const missingTemplate =
         field.key === "bid_document" && !!entry.awardCategory && !BID_TEMPLATES[entry.awardCategory];

      return (
         <div key={field.key} className="flex flex-col gap-2 mt-3">
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
               <label className="lg:text-base text-md text-forest font-semibold">
                  {isUploadRequired(field, includesMinors === true) ? "*" : ""}Upload {field.label}
               </label>
               {templateButton(field)}
            </div>

            <div id={`field-${field.key}`}>
               <DragDropUpload
                  name={field.key}
                  value={uploads[field.key] || null}
                  accept={kind.accept}
                  uploadIcon={isKeyVisual ? <ImageUp size={34} className="text-gold-ink" /> : undefined}
                  onChange={(files) => handleUpload(field.key, files)}
                  placeholder={`Upload ${field.label}`}
                  helperText={`(${isKeyVisual ? "recommended size: 1920 × 1080 px, " : ""}${kind.helper}, max ${MAX_FILE_SIZE_MB}MB)`}
                  className="mt-2"
               />
               {showError(field.key) && <p className="text-red-700 text-xs mt-2">{errors[field.key]}</p>}
            </div>

            {field.hint && <span className="text-ink text-[13px] italic">{field.hint}</span>}
            {missingTemplate && (
               <span className="text-ink text-[13px] italic">
                  A template for this award is not yet available.
               </span>
            )}
            {isKeyVisual && (
               <span className="text-ink max-w-3xl sm:text-justify text-[13px] italic">
                  (Please upload a single image or graphic that best represents your initiative. This may be a logo, main
                  photo, or poster used for the project. The key visual will be used in Green Guardian Awards materials
                  and presentations. Kindly provide a high-resolution file.)
               </span>
            )}
         </div>
      );
   };

   const minorsQuestion = (
      <fieldset key="includes-minors" id="field-includesMinors" className="flex flex-col gap-2 mt-4">
         <legend className="lg:text-base text-md text-forest font-semibold">
            *Do any of your photos or videos show participants under 18?
         </legend>
         <div className="flex gap-6 mt-2">
            {[
               { label: "Yes", value: true },
               { label: "No", value: false },
            ].map((choice) => (
               <label key={choice.label} className="flex items-center gap-2 cursor-pointer">
                  <input
                     type="radio"
                     name="includesMinors"
                     className="h-4 w-4 accent-forest"
                     checked={includesMinors === choice.value}
                     onChange={() => {
                        setIncludesMinors(choice.value);
                        clearError("includesMinors");
                        clearError("guardian_consent_document");
                     }}
                  />
                  {choice.label}
               </label>
            ))}
         </div>
         {showError("includesMinors") && <p className="text-red-700 text-xs">{errors.includesMinors}</p>}
      </fieldset>
   );

   return (
      <div className="relative min-h-screen bg-white text-forest font-(family-name:--font-poppins)">
         <Header variant="minimal" />

         {!dataPrivacyConcerns && (
            <div className="fixed inset-0 flex items-center justify-center z-50 bg-forest/85">
               <div className="flex flex-col w-full lg:min-w-1/2 lg:max-w-2xl max-w-[90%] max-h-[90dvh] overflow-y-auto bg-white rounded-[22px] border-t-8 border-gold shadow-2xl py-8 sm:py-16 lg:px-24 px-5 sm:px-8 gap-2 min-w-[90%]">
                  <h3 className="font-alviona lg:text-4xl text-2xl text-forest text-center mb-4">
                     Data Privacy Consent
                  </h3>
                  <p className="text-ink mb-6 text-center lg:text-[16px] text-sm">
                     By submitting this nomination, you authorize the <b>DAILY GUARDIAN </b>to collect and process the
                     information provided solely for purposes related to the administration, evaluation, and promotion of the
                     Awards.
                  </p>
                  <p className="text-ink mb-6 text-center lg:text-[16px] text-sm">
                     All data will be handled in accordance with the <b>Data Privacy Act of 2012 (RA 10173)</b> and accessed
                     only by authorized personnel and partner agencies for verification purposes. Information will not be
                     shared with third parties without consent, except as required by law.
                  </p>
                  <p className="text-ink mb-6 text-center lg:text-[16px] text-sm">
                     If a photo, video, or document you submit identifies anyone <b>under 18</b>, you must first obtain the
                     consent of their parent or guardian to its collection and use for these purposes.
                  </p>
                  <button
                     onClick={() => {
                        setDataPrivacyConcerns(true);
                        clearError("dataPrivacyConcerns");
                     }}
                     className={`${GOLD_BUTTON} w-full px-6 py-3 text-xs uppercase lg:px-10 lg:text-sm`}
                  >
                     I consent to the collection and processing of my data for Green Guardian Awards.
                  </button>
               </div>
            </div>
         )}

         <PageBanner eyebrow="Nomination Form" title={`${track.label} Entry Submission`} />
         <GoldRule />

         <form noValidate onSubmit={handleSubmit} className="relative overflow-hidden px-3 py-10 sm:px-5 sm:py-14">
            <GoldBackdrop eager />

            <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-6">

               {/* Global error banner */}
               {submittedOnce && Object.keys(errors).length > 0 && (
                  <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                     Please fill out the highlighted fields below.
                  </div>
               )}

               {/* Nominee details */}
               <div className={`${CARD} p-4 lg:p-8`}>
                  <div id="field-awardCategory" className="flex flex-col">
                     <label className="lg:text-base text-md text-forest font-semibold">*Award Category</label>
                     <DropdownMenu
                        placeholder="Select category"
                        value={entry.awardCategory}
                        onChange={(value) => handleOnChange("awardCategory", value)}
                        options={track.awards.map((a) => ({ value: a.title, label: a.title }))}
                        className="mb-2 mt-4"
                     />
                     {showError("awardCategory") && (
                        <p className="text-red-700 text-xs mb-2">{errors.awardCategory}</p>
                     )}
                  </div>

                  <h2 className="font-alviona mt-4 border-b border-gold/40 pb-3 text-2xl leading-tight lg:text-3xl">Nominator Information and Requirements</h2>

                  <div className="flex flex-col gap-2">
                     <div id="field-orgName" className="flex flex-col gap-2 mt-2">
                        <label className="lg:text-base text-md text-forest font-semibold">
                           *{form.orgNameLabel}
                        </label>
                        <input
                           type="text"
                           value={entry.orgName}
                           onChange={(e) => handleOnChange("orgName", e.target.value)}
                           className={fieldClass("orgName")}
                        />
                        {showError("orgName") && <p className="text-red-700 text-xs">{errors.orgName}</p>}
                     </div>

                     <div id="field-classification" className="flex flex-col gap-2">
                        <label className="lg:text-base text-md text-forest font-semibold">*Classification</label>
                        <DropdownMenu
                           placeholder="Select classification"
                           value={entry.classification}
                           onChange={(value) => handleOnChange("classification", value)}
                           options={form.classifications}
                        />
                        {showError("classification") && (
                           <p className="text-red-700 text-xs">{errors.classification}</p>
                        )}
                     </div>

                     <div id="field-orgAddress" className="flex flex-col gap-2">
                        <label className="lg:text-base text-md text-forest font-semibold">*Address</label>
                        <input
                           type="text"
                           value={entry.orgAddress}
                           onChange={(e) => handleOnChange("orgAddress", e.target.value)}
                           className={fieldClass("orgAddress")}
                           autoComplete="street-address"
                        />
                        {showError("orgAddress") && <p className="text-red-700 text-xs">{errors.orgAddress}</p>}
                     </div>

                     <div className="lg:grid grid-cols-2 gap-4 mt-2">
                        <div id="field-fullName" className="flex flex-col gap-2">
                           <label className="lg:text-base text-md text-forest font-semibold">
                              *{form.fullNameLabel}
                           </label>
                           <input
                              type="text"
                              value={entry.fullName}
                              autoComplete="name"
                              onChange={(e) => handleOnChange("fullName", e.target.value)}
                              className={fieldClass("fullName")}
                           />
                           {showError("fullName") && <p className="text-red-700 text-xs">{errors.fullName}</p>}
                        </div>

                        <div id="field-position" className="flex flex-col gap-2">
                           <label className="lg:text-base lg:mt-0 mt-2 text-md text-forest font-semibold">
                              *{form.positionLabel}
                           </label>
                           <input
                              type="text"
                              value={entry.position}
                              onChange={(e) => handleOnChange("position", e.target.value)}
                              className={fieldClass("position")}
                           />
                           {showError("position") && <p className="text-red-700 text-xs">{errors.position}</p>}
                        </div>
                     </div>

                     <div className="lg:grid grid-cols-2 gap-4 mt-2">
                        <div id="field-email" className="flex flex-col gap-2">
                           <label className="lg:text-base text-md text-forest font-semibold">*Email Address</label>
                           <input
                              type="email"
                              autoComplete="email"
                              value={entry.email}
                              onChange={(e) => handleOnChange("email", e.target.value)}
                              className={fieldClass("email")}
                           />
                           {showError("email") && <p className="text-red-700 text-xs">{errors.email}</p>}
                        </div>

                        <div id="field-contactNumber" className="flex flex-col gap-2">
                           <label className="lg:text-base lg:mt-0 mt-2 text-md text-forest font-semibold">
                              *Contact Number
                           </label>
                           <input
                              type="tel"
                              value={entry.contactNumber}
                              autoComplete="tel"
                              onChange={(e) => handleOnChange("contactNumber", e.target.value)}
                              className={fieldClass("contactNumber")}
                           />
                           {showError("contactNumber") && (
                              <p className="text-red-700 text-xs">{errors.contactNumber}</p>
                           )}
                        </div>
                     </div>

                     <div className="flex flex-col gap-2 mt-2">
                        <label className="lg:text-base text-md text-forest font-semibold">
                           Website <span className="font-normal">(if applicable)</span>
                        </label>
                        <input
                           type="text"
                           value={entry.website}
                           onChange={(e) => handleOnChange("website", e.target.value)}
                           className={INPUT}
                        />
                     </div>

                     <div className="flex flex-col gap-2 mt-2">
                        <label className="lg:text-base text-md text-forest font-semibold">Facebook Page</label>
                        <input
                           type="text"
                           value={entry.facebookPage}
                           onChange={(e) => handleOnChange("facebookPage", e.target.value)}
                           className={INPUT}
                        />
                     </div>

                     {form.profileLabel && (
                        <div id="field-companyDescription" className="flex flex-col gap-2 mt-1">
                           <label className="lg:text-base text-md text-forest font-semibold">
                              *{form.profileLabel}
                           </label>
                           <textarea
                              rows={6}
                              className={`${fieldClass("companyDescription")} resize-none`}
                              value={entry.companyDescription}
                              onChange={(e) => handleOnChange("companyDescription", e.target.value)}
                           />
                           {showError("companyDescription") && (
                              <p className="text-red-700 text-xs">{errors.companyDescription}</p>
                           )}
                        </div>
                     )}

                     <div className="mt-2">
                        <div className="flex flex-col gap-2">
                           <label className="lg:text-base text-md text-forest font-semibold">
                              Alternate Contact Person
                           </label>
                           <input
                              type="text"
                              value={entry.altContactPerson}
                              onChange={(e) => handleOnChange("altContactPerson", e.target.value)}
                              className={INPUT}
                           />
                        </div>
                     </div>

                     <div className="lg:grid grid-cols-2 gap-4 mt-2">
                        <div className="flex flex-col gap-2">
                           <label className="lg:text-base text-md text-forest font-semibold">Alternate Email</label>
                           <input
                              type="email"
                              value={entry.altEmail}
                              onChange={(e) => handleOnChange("altEmail", e.target.value)}
                              className={INPUT}
                           />
                        </div>
                        <div className="flex flex-col gap-2">
                           <label className="lg:text-base lg:mt-0 mt-2 text-md text-forest font-semibold">
                              Alternate Contact Number
                           </label>
                           <input
                              type="text"
                              value={entry.altContactNumber}
                              onChange={(e) => handleOnChange("altContactNumber", e.target.value)}
                              className={INPUT}
                           />
                        </div>
                     </div>

                     {form.nominatorUploads.map(renderUpload)}
                  </div>
               </div>

               {/* Bid Submission */}
               <div className={`${CARD} flex flex-col gap-5 p-4 lg:p-8`}>
                  <h2 className="font-alviona border-b border-gold/40 pb-3 text-2xl leading-tight lg:text-3xl">Bid Submission</h2>

                  <div className="flex flex-col gap-2">
                     <div id="field-projectTitle" className="flex flex-col gap-2">
                        <label className="lg:text-base text-md text-forest font-semibold">
                           *Title of the Project/Program Initiative
                        </label>
                        <input
                           type="text"
                           maxLength={1000}
                           value={entry.projectTitle}
                           onChange={(e) => handleOnChange("projectTitle", e.target.value)}
                           className={fieldClass("projectTitle")}
                        />
                        {showError("projectTitle") && <p className="text-red-700 text-xs">{errors.projectTitle}</p>}
                     </div>

                     <div id="field-projectDescription" className="flex flex-col gap-2 mt-1">
                        <label className="lg:text-base text-md text-forest font-semibold">
                           *{form.descriptionLabel}
                        </label>
                        {form.descriptionHint && (
                           <span className="text-ink text-[13px] italic">{form.descriptionHint}</span>
                        )}
                        <textarea
                           maxLength={1000}
                           rows={8}
                           className={`${fieldClass("projectDescription")} resize-none`}
                           value={entry.projectDescription}
                           onChange={(e) => handleOnChange("projectDescription", e.target.value)}
                        />
                        {showError("projectDescription") && (
                           <p className="text-red-700 text-xs">{errors.projectDescription}</p>
                        )}
                     </div>

                     {form.bidUploads.flatMap((field) =>
                        field.key === "guardian_consent_document"
                           ? [minorsQuestion, renderUpload(field)]
                           : [renderUpload(field)],
                     )}

                     <label className="lg:text-base text-md text-forest font-semibold my-2">
                        {form.supportingDocsOptional ? "Upload Supporting Document(s) (if available)" : "*Upload Supporting Document(s)"}
                     </label>

                     <div id="field-supportingDocument">
                        <DragDropUpload
                           name="supportingDocument"
                           value={entry.supportingDocument}
                           accept=".pdf, .ppt, .jpg, .png"
                           onChange={(file) => handleOnChange("supportingDocument", file)}
                           multiple={true}
                           placeholder={`Upload Supporting Document`}
                           helperText="(PDF, PPT, JPG, or PNG, max 5MB each) - you may upload multiple files"
                        />
                        {showError("supportingDocument") && (
                           <p className="text-red-700 text-xs mt-2">{errors.supportingDocument}</p>
                        )}
                     </div>

                     <span className="text-ink max-w-3xl text-[13px] sm:text-justify italic">
                        {form.supportingDocsOptional
                           ? form.supportingDocsOptional.hint
                           : "(Upload any documents that verify your initiative and demonstrate its implementation and impact. These may include: Certificates, permits, or clearances from relevant government agencies, Program reports or monitoring data showing results and outcomes, MOUs, participation logs, or testimonials, Official resolutions or ordinances authorizing or supporting the initiative, Any other relevant documentation.)"}
                     </span>

                     <div className="flex flex-col gap-2 mt-2">
                        <label className="lg:text-base text-md text-forest font-semibold">
                           Video <span className="text-ink/70 text-sm ml-1">(Google Drive or YouTube link)</span>
                        </label>
                        <input
                           type="text"
                           value={entry.videoLink}
                           onChange={(e) => handleOnChange("videoLink", e.target.value)}
                           className={INPUT}
                        />
                        <span className="text-ink text-[13px] italic">
                           If from Google Drive, please make sure the link can be accessed by everyone.
                        </span>
                     </div>
                  </div>
               </div>

               {/* Consents */}
               <div id="field-infoCertified">
                  <div className={`${CARD} flex flex-col px-4 py-6 sm:px-8`}>
                     {form.thirdPartyOnly && (
                        <label className="flex cursor-pointer items-start gap-3 mb-3" id="field-nomineeConsentConfirmed">
                           <input
                              type="checkbox"
                              className="mt-0.5 h-5 w-5 shrink-0 rounded accent-forest"
                              checked={nomineeConsentConfirmed}
                              onChange={(e) => {
                                 setNomineeConsentConfirmed(e.target.checked);
                                 clearError("nomineeConsentConfirmed");
                              }}
                           />
                           <div>
                              <p className="text-sm uppercase font-semibold">
                                 *I am not the nominee, and the nominee has consented to this nomination.
                              </p>
                              {showError("nomineeConsentConfirmed") && (
                                 <p className="text-red-700 text-xs mt-1">{errors.nomineeConsentConfirmed}</p>
                              )}
                           </div>
                        </label>
                     )}

                     <label className="flex cursor-pointer items-start gap-3">
                        <input
                           type="checkbox"
                           className="mt-0.5 h-5 w-5 shrink-0 rounded accent-forest"
                           checked={infoCertified}
                           onChange={(e) => {
                              setInfoCertified(e.target.checked);
                              clearError("infoCertified");
                           }}
                        />
                        <div>
                           <p className="text-sm font-semibold max-w-3xl uppercase">
                              *I certify that all information provided is accurate and that the Awards Secretariat may verify the
                              submitted information through document review, interviews, or site inspection.
                           </p>
                           {showError("infoCertified") && (
                              <p className="text-red-700 text-xs mt-1">{errors.infoCertified}</p>
                           )}
                        </div>
                     </label>

                     <label className="flex cursor-pointer items-start gap-3 mt-3" id="field-termsAccepted">
                        <input
                           type="checkbox"
                           className="mt-0.5 h-5 w-5 shrink-0 rounded accent-forest"
                           checked={termsAccepted}
                           onChange={(e) => {
                              setTermsAccepted(e.target.checked);
                              clearError("termsAccepted");
                           }}
                        />
                        <div>
                           <p className="text-sm uppercase font-semibold">
                              *I Consent to Have Daily Guardian Use the Information Provided for Awards Documentation.
                           </p>
                           {showError("termsAccepted") && (
                              <p className="text-red-700 text-xs mt-1">{errors.termsAccepted}</p>
                           )}
                        </div>
                     </label>

                     <label className="flex cursor-pointer items-start gap-3 mt-3" id="field-guardianConsentConfirmed">
                        <input
                           type="checkbox"
                           className="mt-0.5 h-5 w-5 shrink-0 rounded accent-forest"
                           checked={guardianConsentConfirmed}
                           onChange={(e) => {
                              setGuardianConsentConfirmed(e.target.checked);
                              clearError("guardianConsentConfirmed");
                           }}
                        />
                        <div>
                           <p className="text-sm uppercase font-semibold">
                              *I confirm that a parent or guardian has consented for anyone under 18 who appears in the photos,
                              videos, or documents submitted.
                           </p>
                           {showError("guardianConsentConfirmed") && (
                              <p className="text-red-700 text-xs mt-1">{errors.guardianConsentConfirmed}</p>
                           )}
                        </div>
                     </label>

                     {/* If they somehow try submit without modal */}
                     {showError("dataPrivacyConcerns") && (
                        <div className="mt-2" id="field-dataPrivacyConcerns">
                           <p className="text-red-700 text-xs">{errors.dataPrivacyConcerns}</p>
                        </div>
                     )}
                  </div>
               </div>

               {/* Submit */}
               <div className="flex flex-col items-center justify-center mt-5">
                  <button
                     type="submit"
                     className={`${GOLD_BUTTON} w-full max-w-md px-10 py-4 uppercase disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50`}
                     disabled={isSubmitting}
                  >
                     {isSubmitting ? "Submitting..." : "Submit Entry"}
                  </button>

                  <p className="text-ink text-center px-8 text-sm mt-2 italic">
                     You will be receiving a confirmation email shortly after submission.
                  </p>
               </div>
            </div>
         </form>

         {submissionCompleted && (
            <div className="fixed inset-0 flex items-center justify-center z-50 bg-forest/90">
               <div className="flex flex-col items-center lg:w-[30%] w-[90%] sm:max-w-md lg:max-w-none max-h-[90dvh] overflow-y-auto bg-white rounded-[22px] border-t-8 border-gold py-10 sm:py-20 shadow-2xl gap-4">
                  <CircleCheck height={50} width={50} color="#0a2724" />
                  <h3 className="font-alviona text-4xl text-forest text-center mb-2">Success!</h3>
                  <p className="text-ink mb-8 text-center text-base px-10">
                     Thank you for your submission to the Green Guardian Awards. A confirmation email has been sent to your
                     provided email address.
                  </p>
                  <button
                     onClick={handleSuccess}
                     className={`${GOLD_BUTTON} mx-auto px-16 py-3 text-sm uppercase`}
                  >
                     Ok
                  </button>
               </div>
            </div>
         )}

         <FooterSection />
      </div>
   );
}
