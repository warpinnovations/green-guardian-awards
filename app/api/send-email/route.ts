import { NextResponse } from "next/server";
import { transporter } from "@/app/lib/nodemailer/transporter";
import { acceptanceEmailTemplate } from "@/app/utils/email-templates/acceptanceTemplate";
import { SUBMISSIONS_CLOSED_NOTICE, SUBMISSIONS_OPEN } from "@/app/constants/awards";

export async function POST(req: Request) {
  try {
    if (!SUBMISSIONS_OPEN) {
      return NextResponse.json({ error: SUBMISSIONS_CLOSED_NOTICE }, { status: 403 });
    }

    const {
      email,
      fullName,
      orgName,
      track,
      awardCategory,
      referenceId,
    } = await req.json();

    const { subject, html } = acceptanceEmailTemplate({
      fullName,
      orgName,
      track,
      awardCategory,
      referenceId,
      submittedAt: new Date().toLocaleDateString(),
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: email,
      subject,
      html,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email send failed:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send email" },
      { status: 500 }
    );
  }
}
