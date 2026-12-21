"use client";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { byId, WINGS, type Exhibit } from "@/data/exhibits";
import { Plate } from "./Plate";
import { Redacted } from "./Redacted";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The inspection room. Framer Motion owns this layer: the plate is unveiled with a
 * vertical wipe, then the label column settles. The 3D camera move (GSAP) happens behind it.
 */
export function Inspection({
  exhibit,
  onClose,
  onSelect,
}: {
  exhibit: Exhibit | null;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const open = !!exhibit;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      previous?.focus();
    };
  }, [open, onClose]);

  const dark = exhibit?.wing === "forgotten";

  return (
    <AnimatePresence>
      {exhibit && (
        <motion.div
          key="inspection"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-title"
          data-lenis-prevent
          className={`fixed inset-0 z-50 overflow-y-auto ${dark ? "bg-void/[.97] text-sodium" : "bg-plaster/[.98] text-graphite"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <button
            ref={closeRef}
            onClick={onClose}
            className="fixed right-4 top-4 z-10 flex items-center gap-2 px-3 py-2 font-display text-sm sm:right-8"
          >
            <X size={18} aria-hidden /> Close
          </button>

          <AnimatePresence mode="wait">
            <motion.article
              key={exhibit.id}
              className="mx-auto grid max-w-[1400px] gap-10 px-5 pb-24 pt-20 sm:px-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-20 lg:pt-28"
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <motion.figure
                className={dark ? "self-start" : "self-start bg-[#f7f7f3] p-[6%] shadow-[0_30px_60px_-30px_rgba(28,30,28,.45)] outline outline-[10px] outline-graphite"}
                initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
                animate={{ clipPath: "inset(0 0 0% 0)" }}
                transition={{ duration: 1.1, ease: EASE }}
              >
                <Plate exhibit={exhibit} className={dark && !exhibit.image ? "[mask-image:radial-gradient(closest-side,#000_70%,transparent)]" : ""} />
                {exhibit.image && (
                  <figcaption className="mt-3 font-display text-xs opacity-70">
                    {exhibit.image.fit === "contain" ? "Logo" : "Photograph"}: {exhibit.image.author}.{" "}
                    <a href={exhibit.image.source} className="underline underline-offset-2" target="_blank" rel="noreferrer">
                      {exhibit.image.license}
                    </a>
                  </figcaption>
                )}
              </motion.figure>

              <motion.div
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
                className="max-w-[62ch]"
              >
                <p className="font-mono text-sm">{exhibit.catalog}</p>
                <h2 id="inspect-title" className="wide mt-4 text-[clamp(2.5rem,6vw,5.5rem)] font-extrabold">
                  {exhibit.title}
                </h2>

                <dl className="mt-8 grid grid-cols-[8rem_1fr] gap-y-2 border-t border-current/25 pt-5 text-[0.95rem]">
                  <dt className="opacity-60">Date</dt>
                  <dd>{exhibit.date}</dd>
                  <dt className="opacity-60">Collection</dt>
                  <dd>
                    {exhibit.collection}, {WINGS[exhibit.wing].name}
                  </dd>
                  <dt className="opacity-60">Medium</dt>
                  <dd>{exhibit.medium}</dd>
                </dl>

                <p className="mt-8 text-xl leading-relaxed">
                  <Redacted text={exhibit.plaque} />
                </p>

                <h3 className="mt-10 font-display text-sm font-semibold">Historical context</h3>
                <p className="mt-2 leading-relaxed">
                  <Redacted text={exhibit.context} />
                </p>

                <h3 className="mt-8 font-display text-sm font-semibold">Curator’s note</h3>
                <blockquote className={`mt-2 border-l-2 pl-5 italic leading-relaxed ${dark ? "border-sodium/50" : "border-brass"}`}>
                  {exhibit.curator}
                </blockquote>

                <h3 className="mt-12 font-display text-sm font-semibold">Related exhibits</h3>
                <ul className="mt-3 border-t border-current/25">
                  {exhibit.related.map((id) => {
                    const r = byId(id);
                    if (!r) return null;
                    return (
                      <li key={id} className="border-b border-current/25">
                        <button
                          onClick={() => onSelect(id)}
                          className="grid w-full grid-cols-[9.5rem_1fr] items-baseline gap-4 py-3 text-left hover:opacity-70"
                        >
                          <span className="font-mono text-xs opacity-60">{r.catalog}</span>
                          <span>{r.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </motion.article>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
