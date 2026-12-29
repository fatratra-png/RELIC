# RELIC — Museum of Legends

A walk-through 3D museum of original legends, kept in a building that is half palace, half strongroom. Two wings: **The Relics** (what the heroes carried) and **The Heroes** (statues of them).

Built with Next.js (static export), React Three Fiber, GSAP, Framer Motion and Lenis.

## Run

```bash
npm install
npm run dev
```

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build` are what CI runs on every pull request. Merges to `main` deploy to GitHub Pages.

## Adding a piece

Add its record to `src/data/exhibits.ts`, its model under the same id in `src/components/three/Relics.tsx` or `Heroes.tsx`, and an 800×1000 portrait at `public/images/<id>.jpg`. The tests check that all three exist.

## Credits

The legends, characters and objects are RELIC's own, except the Snow Queen (after Hans Christian Andersen, 1844) and the Hammer of Thor (after Viking Age pendants).

**Statue armatures (CC0):** Business Man, Hoodie Character and Casual Character by [Quaternius](https://quaternius.com) via [Poly Pizza](https://poly.pizza), re-cast and dressed in code.

**Materials:** stone, metals, leather, cloth, wood, ice, porcelain, embers and the tracks on the floors are procedural noise, written in `src/components/three/noise.ts`. The stained glass is painted in `Palace.tsx`.

**Sky and lighting (CC0):** the kloppenheim_01_puresky and church_museum HDRIs from [Poly Haven](https://polyhaven.com).
