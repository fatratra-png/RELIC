"use client";
import { useCallback, useEffect, useState } from "react";
import { EXHIBITS, WINGS, byId, filterExhibits, type Wing } from "@/data/exhibits";
import { Inspection } from "@/components/Inspection";
import { Nav } from "@/components/Nav";
import { Plate } from "@/components/Plate";
import { SmoothScroll } from "@/components/SmoothScroll";

const WING_OPTIONS: { value: Wing | "all"; label: string }[] = [
  { value: "all", label: "Both wings" },
  { value: "internet", label: WINGS.internet.name },
  { value: "forgotten", label: WINGS.forgotten.name },
];

export function ArchiveView() {
  const [query, setQuery] = useState("");
  const [wing, setWing] = useState<Wing | "all">("all");
  const [collection, setCollection] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  // Deep links: /archive/#object-404 opens that record.
  useEffect(() => {
    const read = () => setOpenId(byId(location.hash.slice(1)) ? location.hash.slice(1) : null);
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const open = useCallback((id: string | null) => {
    setOpenId(id);
    history.replaceState(null, "", id ? `#${id}` : location.pathname);
  }, []);
  const close = useCallback(() => open(null), [open]);

  const collections = wing === "all" ? [...WINGS.internet.collections, ...WINGS.forgotten.collections] : WINGS[wing].collections;
  const results = filterExhibits(EXHIBITS, { query, wing, collection });

  return (
    <div className="min-h-dvh bg-plaster text-graphite">
      <SmoothScroll />
      <Nav />
      <main className="mx-auto max-w-[1400px] px-5 pb-32 pt-28 sm:px-10">
        <header className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <h1 className="wide text-[clamp(3.5rem,13vw,11rem)] font-black">Archive</h1>
          <p className="max-w-[34ch] text-lg italic lg:pb-3">
            Every object held by RELIC, from both wings. {EXHIBITS.length} records, catalogued 2067.
          </p>
        </header>

        <section aria-label="Search and filter" className="mt-14 grid gap-8 border-t-2 border-graphite pt-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
          <label className="block">
            <span className="font-display text-sm font-semibold">Search the catalogue</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, catalogue number, year, word…"
              className="mt-2 w-full border-b border-graphite bg-transparent py-2 text-xl placeholder:text-graphite/45 focus:outline-none focus-visible:border-brass"
            />
          </label>

          <div className="space-y-4">
            <fieldset>
              <legend className="font-display text-sm font-semibold">Wing</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {WING_OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    aria-pressed={wing === o.value}
                    onClick={() => { setWing(o.value); setCollection("all"); }}
                    className="border border-graphite px-3 py-1.5 font-display text-sm aria-pressed:bg-graphite aria-pressed:text-plaster"
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="font-display text-sm font-semibold">Collection</legend>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                {["all", ...collections].map((c) => (
                  <button
                    key={c}
                    aria-pressed={collection === c}
                    onClick={() => setCollection(collection === c ? "all" : c)}
                    className="py-1 text-[0.95rem] text-graphite/60 aria-pressed:text-graphite aria-pressed:underline aria-pressed:decoration-brass aria-pressed:decoration-2 aria-pressed:underline-offset-4"
                  >
                    {c === "all" ? "All collections" : c}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </section>

        <p className="mt-12 font-display text-sm" aria-live="polite">
          {results.length === 0 ? "No records match. Clear the search or choose both wings." : `${results.length} of ${EXHIBITS.length} records`}
        </p>

        <ol className="mt-4 border-t border-graphite/30">
          {results.map((e) => (
            <li key={e.id} className="border-b border-graphite/30">
              <button
                onClick={() => open(e.id)}
                className="group grid w-full grid-cols-[3.5rem_1fr] items-center gap-x-5 gap-y-1 py-4 text-left sm:grid-cols-[4.5rem_11rem_1fr_9rem] lg:grid-cols-[4.5rem_12rem_1fr_11rem_14rem]"
              >
                <span className={`row-span-2 block sm:row-span-1 ${e.wing === "forgotten" ? "bg-void" : "bg-white p-1 outline outline-2 outline-graphite"}`}>
                  <Plate exhibit={e} />
                </span>
                <span className="font-mono text-xs text-graphite/70 sm:order-none">{e.catalog}</span>
                <span className="text-xl leading-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-2xl">{e.title}</span>
                <span className="hidden text-graphite/70 sm:block">{e.date}</span>
                <span className="hidden text-graphite/70 lg:block">
                  {e.wing === "forgotten" && <span className="mr-2 inline-block size-2 bg-void align-middle" aria-hidden />}
                  {e.collection}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </main>
      <Inspection exhibit={openId ? byId(openId) ?? null : null} onClose={close} onSelect={open} />
    </div>
  );
}
