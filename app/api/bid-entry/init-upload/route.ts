import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabase/admin";
import { SUBMISSIONS_CLOSED_NOTICE, SUBMISSIONS_OPEN, isTrackId } from "@/app/constants/awards";
import {
  FILE_KINDS,
  MAX_FILE_SIZE_MB,
  isUploadRequired,
  uploadFields,
  type UploadKey,
} from "@/app/constants/nominationForms";

type FileManifest = { name: string; type: string; size?: number };
type UploadToken = { bucket: string; path: string; token: string };

const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

function extFromName(name: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  return ext && ext.length <= 8 ? ext : "bin";
}

// Endorsements and guardian consent have no column of their own. They go in the
// supporting documents, told apart by the file name prefix.
const TARGETS: Record<UploadKey, { bucket: string; prefix?: string }> = {
  authorization_form_document: { bucket: "authorization-forms" },
  business_permit_document: { bucket: "business-permit-docs" },
  dti_sec_document: { bucket: "dti-sec-docs" },
  key_visual: { bucket: "key-visuals" },
  bid_document: { bucket: "bid-docs" },
  project_documentation: { bucket: "project-documentations" },
  endorsement_document: { bucket: "supporting-docs", prefix: "endorsement-" },
  guardian_consent_document: { bucket: "supporting-docs", prefix: "guardian-consent-" },
};

function sizeError(file: FileManifest, label: string) {
  if (!file.size || file.size <= MAX_FILE_SIZE_BYTES) return null;
  const sizeMB = (file.size / 1024 / 1024).toFixed(1);
  return `${label} is too large (${sizeMB}MB). Maximum file size is ${MAX_FILE_SIZE_MB}MB.`;
}

const badRequest = (error: string) =>
  NextResponse.json({ error }, { status: 400 });

export async function POST(req: Request) {
  try {
    if (!SUBMISSIONS_OPEN) {
      return NextResponse.json({ error: SUBMISSIONS_CLOSED_NOTICE }, { status: 403 });
    }

    const body = (await req.json()) as {
      /** determines required documents */
      track: string;
      includes_minors?: boolean;
      files?: Partial<Record<UploadKey, FileManifest>>;
      supporting_docs?: FileManifest[];
    };

    const { track } = body;
    if (!isTrackId(track)) return badRequest("Unknown nomination track.");

    // Only the fields this track asks for are accepted.
    const accepted: Array<{ key: UploadKey; file: FileManifest }> = [];

    for (const field of uploadFields(track)) {
      const file = body.files?.[field.key];

      if (!file) {
        if (isUploadRequired(field, body.includes_minors === true)) {
          return badRequest(`${field.label} is required.`);
        }
        continue;
      }

      if (!FILE_KINDS[field.kind].mime.includes(file.type)) {
        return badRequest(`${field.label} must be a ${FILE_KINDS[field.kind].helper} file.`);
      }

      const tooLarge = sizeError(file, field.label);
      if (tooLarge) return badRequest(tooLarge);

      accepted.push({ key: field.key, file });
    }

    const supportingDocs = body.supporting_docs || [];
    for (const [idx, file] of supportingDocs.entries()) {
      const tooLarge = sizeError(file, `Supporting Document ${idx + 1}`);
      if (tooLarge) return badRequest(tooLarge);
    }

    const folder = `submissions/${crypto.randomUUID()}`;

    async function signed(
      bucket: string,
      originalName: string,
      prefix = "",
    ): Promise<UploadToken> {
      const ext = extFromName(originalName);
      const path = `${folder}/${prefix}${crypto.randomUUID()}.${ext}`;

      const { data, error } = await supabaseAdmin.storage
        .from(bucket)
        .createSignedUploadUrl(path);

      if (error) throw new Error(error.message);

      return { bucket, path, token: data.token };
    }

    const files: Partial<Record<UploadKey, UploadToken>> = {};
    for (const { key, file } of accepted) {
      const { bucket, prefix } = TARGETS[key];
      files[key] = await signed(bucket, file.name, prefix);
    }

    return NextResponse.json(
      {
        folder,
        files,
        supporting_docs: await Promise.all(
          supportingDocs.map((f) => signed("supporting-docs", f.name)),
        ),
      },
      { status: 200 },
    );
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : "Init upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
