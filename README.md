# RELIC — Museum of the Lost Era

A museum from 2067 that preserves the early 21st century. Two wings: **The Internet Age** (a bright contemporary gallery of memes, devices and viral moments) and **The Forgotten Collection** (a dark archive of lost things, memories and unexplained signals).

Built with Next.js (static export), React Three Fiber, GSAP, Framer Motion and Lenis.

## Run

```bash
npm install
npm run dev
```

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build` are what CI runs on every pull request. Merges to `main` deploy to GitHub Pages.

## Credits

The museum's lore is fiction set in 2067. Historical context on real people and events is factual; the monuments RELIC "commissioned" (the headless statues, the toppling in Antananarivo, the face under smoke) are artistic interpretations, not records of real statues.

**3D models (CC0):** T-Rex, Velociraptor, Business Man, Hoodie Character and Casual Character by [Quaternius](https://quaternius.com) via [Poly Pizza](https://poly.pizza). Classic Laptop and Metal Office Desk from [Poly Haven](https://polyhaven.com).

**Materials:** concrete, terrazzo, marble, plaster, bronze, rubber and the tracks on the floors are procedural noise, written in `src/components/three/noise.ts`.

**Sky and lighting (CC0):** the kloppenheim_01_puresky and church_museum HDRIs from [Poly Haven](https://polyhaven.com).

**Photographs (Wikimedia Commons):**
- First iPhone at Macworld 2007, ArnoldReinhold, CC BY-SA 4.0
- Floppy disk drives 8", 5¼", 3½", Michael Holley (Swtpc6800), public domain
- DAT and compact cassette, Inpriva, CC0
- Roadblock in Antananarivo during Gen Z protests, Raveloaritiana Mamisoa, CC BY-SA 4.0

**Logo:** HEI (Haute École d'Informatique), shown for identification.

Every other artwork is painted procedurally in `src/lib/paint.ts`.
