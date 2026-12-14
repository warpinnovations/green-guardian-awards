import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ADMIN_COOKIE, isValidAdminSession } from "./adminSession";

// proxy.ts already guards /admin. Pages that read entries check again, next to the data.
export async function requireAdmin() {
   const token = (await cookies()).get(ADMIN_COOKIE)?.value;
   if (!isValidAdminSession(token)) redirect("/admin/login");
}
