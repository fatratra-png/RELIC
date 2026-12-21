import Link from "next/link";

const LINKS = [
  { href: "/internet-age/", label: "Internet Age" },
  { href: "/forgotten/", label: "Forgotten" },
  { href: "/archive/", label: "Archive" },
];

/** Museum wayfinding: a thin bar, tone set by the room it sits in. */
export function Nav({ tone = "light" }: { tone?: "light" | "dark" }) {
  const ink = tone === "light" ? "text-graphite" : "text-sodium";
  return (
    <nav aria-label="Museum" className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex items-baseline justify-between px-5 py-4 sm:px-8 ${ink}`}>
      <Link href="/" className="wide pointer-events-auto text-xl font-black">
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
