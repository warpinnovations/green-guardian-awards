import Link from "next/link";
import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { requireAdmin } from "@/app/lib/requireAdmin";
import Image from "next/image";
import { ArrowLeft, Building2, Eye, FileText, Lightbulb, Paperclip, UserRound, type LucideIcon } from "lucide-react";
import { CARD } from "@/app/components/theme";
import AdminHeader from "../../AdminHeader";


const BUCKETS = {
  authorization: "authorization-forms",
  businessPermit: "business-permit-docs",
  dtiSec: "dti-sec-docs",
  keyVisuals: "key-visuals",
  bidDocs: "bid-docs",
  projectDocs: "project-documentations",
  supporting: "supporting-docs",
} as const;


type BidEntryRow = {
  id: string;
  created_at: string | null;
  reference_id: string | null;

  org_name: string | null;
  org_address: string | null;
  classification: string | null;
  website: string | null;
  facebook_page: string | null;
  company_description: string | null;

  full_name: string | null;
  position: string | null;
  email: string | null;
  contact_number: string | null;

  alt_contact_person: string | null;
  alt_contact_number: string | null;
  alt_email: string | null;

  award_category: string | null;
  project_title: string | null;
  project_description: string | null;
  video_link: string | null;

  authorization_form_doc_path: string | null;
  business_permit_path: string | null;
  dti_sec_permit_path: string | null;

  key_visual_path: string | null;
  bid_doc_path: string | null;
  project_doc_path: string | null;
  supporting_doc_paths: string[] | null;

  data_privacy_consent: boolean | null;
  terms_accepted: boolean | null;
  info_certified: boolean | null;
};

type SignedResult =
  | { ok: true; url: string }
  | { ok: false; reason: string };


const isImage = (p: string) => /\.(png|jpg|jpeg|webp)$/i.test(p);
const filename = (p: string) => p.split("/").pop() ?? "file";

function supportingLabel(path: string) {
  const name = filename(path);
  if (name.startsWith("endorsement-")) return "Endorsement";
  if (name.startsWith("guardian-consent-")) return "Parental / Guardian Consent";
  return "Supporting File";
}

function format(value: unknown): string {
  if (!value) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}

async function sign(
  bucket: string,
  path?: string | null,
): Promise<SignedResult> {
  if (!path) return { ok: false, reason: "No file" };

  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .createSignedUrl(path, 60 * 60);

  if (error || !data?.signedUrl)
    return { ok: false, reason: error?.message ?? "No URL" };

  return { ok: true, url: data.signedUrl };
}


function Section({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <section className={`${CARD} p-5 sm:p-7`}>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream text-gold-ink">
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="font-alviona text-2xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Fields({ children }: { children: React.ReactNode }) {
  return <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">{children}</dl>;
}

function Field({ label, value, wide = false }: { label: string; value: unknown; wide?: boolean }) {
  return (
    <div className={`min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
      <dt className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gold-ink">{label}</dt>
      <dd className="whitespace-pre-line text-[15px] leading-relaxed wrap-anywhere">{format(value)}</dd>
    </div>
  );
}

function PreviewButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-semibold text-cream transition hover:bg-gold hover:text-forest"
    >
      <Eye className="h-4 w-4" />
      Preview
    </a>
  );
}

function FileBlock({
  label,
  path,
  signed,
}: {
  label: string;
  path: string | null;
  signed: SignedResult;
}) {
  const name = path ? filename(path) : "No file";

  return (
    <div className={`rounded-2xl border p-4 ${path ? "border-forest/10" : "border-dashed border-forest/15"}`}>
      <div className="flex items-center gap-3">
        <FileText className={`h-5 w-5 shrink-0 ${path ? "text-gold-ink" : "text-forest/25"}`} />
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-gold-ink">{label}</div>
          <div className={`truncate text-sm ${path ? "font-medium" : "text-ink/50"}`}>{name}</div>
        </div>
        {signed.ok && <PreviewButton href={signed.url} />}
      </div>

      {!signed.ok && path && (
        <div className="mt-2 inline-block rounded bg-red-50 px-2 py-1 text-xs text-red-600">
          ⚠️ {signed.reason}
        </div>
      )}

      {signed.ok && path && isImage(path) && (
        <div className="mt-4 overflow-hidden rounded-xl border border-forest/10">
          <Image
            src={signed.url}
            alt={name}
            width={1200}
            height={800}
            className="max-h-96 w-full bg-[#f6f8f3] object-contain"
            unoptimized
          />
        </div>
      )}
    </div>
  );
}


export default async function AdminSubmissionDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;

  const { data, error } = await supabaseAdmin
    .from("bid_entries")
    .select("*")
    .eq("id", id)
    .single<BidEntryRow>();

  if (error) return <div className="p-10 text-red-600">{error.message}</div>;
  if (!data) return <div className="p-10">Not found</div>;

  /* SIGNED URLS */
  const keyVisual = await sign(BUCKETS.keyVisuals, data.key_visual_path);
  const bidDoc = await sign(BUCKETS.bidDocs, data.bid_doc_path);
  const projectDoc = await sign(BUCKETS.projectDocs, data.project_doc_path);
  const auth = await sign(BUCKETS.authorization, data.authorization_form_doc_path);
  const permit = await sign(BUCKETS.businessPermit, data.business_permit_path);
  const dti = await sign(BUCKETS.dtiSec, data.dti_sec_permit_path);

  const supporting = await Promise.all(
    (data.supporting_doc_paths ?? []).map(async (p) => ({
      path: p,
      signed: await sign(BUCKETS.supporting, p),
    })),
  );

  return (
    <>
      <AdminHeader
        section="submissions"
        eyebrow={
          <Link
            href="/admin/submissions"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gold-light transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Submissions
          </Link>
        }
        title={data.project_title || `Submission ${data.reference_id}`}
      >
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-cream px-3 py-1.5 font-mono text-forest">{data.reference_id}</span>
          {data.award_category && (
            <span className="rounded-full bg-gold px-3 py-1.5 text-forest">{data.award_category}</span>
          )}
          {data.created_at && (
            <span className="rounded-full bg-white/10 px-3 py-1.5">
              {new Date(data.created_at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
            </span>
          )}
        </div>
      </AdminHeader>

      <main className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-6 sm:px-8 sm:py-10 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <Section title="Nominee" icon={Building2}>
            <Fields>
              <Field label="Organization / Nominee" value={data.org_name} />
              <Field label="Classification" value={data.classification} />
              <Field label="Address" value={data.org_address} wide />
              <Field label="Website" value={data.website} />
              <Field label="Facebook Page" value={data.facebook_page} />
              <Field label="Company / Organization / Nominee Profile" value={data.company_description} wide />
            </Fields>
          </Section>

          <Section title="Contact person" icon={UserRound}>
            <Fields>
              <Field label="Full Name" value={data.full_name} />
              <Field label="Position" value={data.position} />
              <Field label="Email" value={data.email} />
              <Field label="Contact Number" value={data.contact_number} />
            </Fields>
          </Section>

          <Section title="Project" icon={Lightbulb}>
            <Fields>
              <Field label="Project Title" value={data.project_title} />
              <Field label="Award Category" value={data.award_category} />
              <Field label="Video Link" value={data.video_link} wide />
              <Field label="Project Description" value={data.project_description} wide />
            </Fields>
          </Section>
        </div>

        <div className="lg:col-span-2">
          <Section title="Attachments" icon={Paperclip}>
            <div className="space-y-3">
              <FileBlock label="Key Visual" path={data.key_visual_path} signed={keyVisual} />
              <FileBlock label="Bid Document / Nomination Form" path={data.bid_doc_path} signed={bidDoc} />
              <FileBlock label="Project Document" path={data.project_doc_path} signed={projectDoc} />
              <FileBlock label="Authorization Form / Proof of Status" path={data.authorization_form_doc_path} signed={auth} />
              <FileBlock label="Business Permit" path={data.business_permit_path} signed={permit} />
              <FileBlock label="DTI / SEC Permit" path={data.dti_sec_permit_path} signed={dti} />
            </div>

            <h3 className="mt-6 mb-3 text-xs font-bold uppercase tracking-wider text-ink">Supporting Documents</h3>
            {supporting.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-forest/15 py-4 text-center text-sm text-ink/50">
                No supporting documents
              </div>
            ) : (
              <div className="space-y-3">
                {supporting.map(({ path, signed }) => (
                  <FileBlock key={path} label={supportingLabel(path)} path={path} signed={signed} />
                ))}
              </div>
            )}
          </Section>
        </div>
      </main>
    </>
  );
}
