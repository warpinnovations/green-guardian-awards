import Link from "next/link";
import { ArrowRight, FileText, Users } from "lucide-react";
import { CARD } from "@/app/components/theme";
import AdminHeader from "./AdminHeader";

const PAGES = [
  { href: "/admin/submissions", label: "Submissions", note: "Nomination entries and their files", icon: FileText },
  { href: "/admin/registration", label: "Registrations", note: "Names that have registered", icon: Users },
];

export default function AdminHome() {
  return (
    <>
      <AdminHeader title="Dashboard" />
      <main className="mx-auto grid max-w-3xl gap-4 px-4 py-10 sm:grid-cols-2 sm:px-8">
        {PAGES.map(({ href, label, note, icon: Icon }) => (
          <Link key={href} href={href} className={`${CARD} group p-6 transition hover:-translate-y-0.5`}>
            <Icon className="h-7 w-7 text-gold-ink" />
            <h2 className="font-alviona mt-4 flex items-center gap-2 text-2xl">
              {label}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </h2>
            <p className="mt-1 text-sm text-ink">{note}</p>
          </Link>
        ))}
      </main>
    </>
  );
}
