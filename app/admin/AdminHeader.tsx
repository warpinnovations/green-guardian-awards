import Image from "next/image";
import Link from "next/link";
import { CoverBackdrop, GoldRule, LeafRing } from "@/app/components/theme";

const NAV = [
  { id: "submissions", label: "Submissions", href: "/admin/submissions" },
  { id: "registrations", label: "Registrations", href: "/admin/registration" },
] as const;

export default function AdminHeader({
  section,
  eyebrow,
  title,
  aside,
  children,
}: {
  section?: (typeof NAV)[number]["id"];
  eyebrow?: React.ReactNode;
  title: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header>
      <div className="relative overflow-hidden bg-forest text-white">
        <CoverBackdrop priority className="object-top" />
        <LeafRing className="top-1/2 -right-[380px] w-[620px] -translate-y-1/2 opacity-[0.08]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 py-4">
            <Link href="/admin/submissions" className="flex items-center gap-3">
              <Image src="/theme/mark.png" alt="" width={24} height={40} className="h-10 w-auto" />
              <span>
                <span className="font-alviona block text-lg leading-tight text-cream">Green Guardian Awards</span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-light">
                  Admin
                </span>
              </span>
            </Link>

            <nav aria-label="Admin" className="flex gap-1 rounded-full bg-forest/70 p-1 text-sm font-semibold">
              {NAV.map(({ id, label, href }) => (
                <Link
                  key={id}
                  href={href}
                  aria-current={id === section ? "page" : undefined}
                  className={`rounded-full px-4 py-1.5 transition ${
                    id === section ? "bg-cream text-forest" : "text-white/80 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="py-7">
            {eyebrow && <div className="mb-3">{eyebrow}</div>}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h1 className="font-alviona text-3xl leading-tight text-cream wrap-anywhere sm:text-4xl">{title}</h1>
              {aside}
            </div>
            {children}
          </div>
        </div>
      </div>
      <GoldRule />
    </header>
  );
}
