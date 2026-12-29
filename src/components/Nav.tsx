import Link from "next/link";
import { asset } from "@/lib/asset";

const LINKS = [
  { href: "/relics/", label: "Relics" },
  { href: "/heroes/", label: "Heroes" },
  { href: "/archive/", label: "Archive" },
];

/** Museum wayfinding: a thin bar, tone set by the room it sits in. */
export function Nav({ tone = "light" }: { tone?: "light" | "dark" }) {
  const ink = tone === "light" ? "text-graphite" : "text-sodium";
  return (
    <nav aria-label="Museum" className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 sm:px-8 ${ink}`}>
      <Link href="/" className="wide pointer-events-auto flex items-center gap-2 text-xl font-black">
        {/* eslint-disable-next-line @next/next/no-img-element -- the site's own SVG mark */}
        <img src={asset("/logo.svg")} alt="" width={26} height={26} />
        RELIC
      </Link>
      <ul className="pointer-events-auto flex gap-5 font-display text-sm sm:gap-8">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="underline-offset-4 hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
