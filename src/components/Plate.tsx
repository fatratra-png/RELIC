import type { Exhibit } from "@/data/exhibits";
import { asset } from "@/lib/asset";

/** The exhibit's portrait, photographed in its own room. */
export function Plate({ exhibit }: { exhibit: Exhibit }) {
  // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized
  return <img src={asset(`/images/${exhibit.id}.jpg`)} alt="" loading="lazy" width={800} height={1000} className="aspect-[4/5] w-full object-cover" />;
}
