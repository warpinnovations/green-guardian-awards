import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_SECONDS,
  createAdminSession,
  isAdminLogin,
} from "@/app/lib/adminSession";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const session = isAdminLogin(body?.email, body?.password) ? createAdminSession() : null;

  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });

  res.cookies.set(ADMIN_COOKIE, session, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });

  return res;
}
