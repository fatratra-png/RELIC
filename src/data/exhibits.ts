export type Wing = "internet" | "forgotten";

/** How the plate (2D artwork) and, in the Forgotten wing, the 3D object are drawn. */
export type Art =
  | "numerals" | "stage" | "shiba" | "triptych" | "slab" | "feed" | "thumb" | "chirp"
  | "blocks" | "chat" | "dots" | "dress" | "bucket" | "floppy" | "circle" | "faces" | "cable"
  | "key" | "photo" | "cassette" | "memory" | "monolith" | "orb" | "dish" | "numbers"
  | "dossier" | "envelope"
  | "statues" | "toppling" | "smoke" | "fossil" | "engineer" | "crest";

/** A real photograph or logo, with the credit its licence requires. */
export type Picture = { src: string; author: string; license: string; source: string; fit?: "cover" | "contain" };

export type Exhibit = {
  id: string;
  catalog: string;
  wing: Wing;
  collection: string;
  title: string;
  date: string;
  year: number;
  medium: string;
  art: Art;
  /** Historical context, one paragraph. */
  context: string;
  /** Wall plaque text. In the Forbidden Archive, [[…]] marks redacted passages. */
  plaque: string;
  curator: string;
  related: string[];
  image?: Picture;
};

export const WINGS: Record<Wing, { name: string; line: string; collections: string[] }> = {
  internet: {
    name: "The Internet Age",
    line: "Objects, images and rituals of the connected years, 1981–2026.",
    collections: ["Viral Moments", "Memes", "Interfaces", "Devices", "Play", "Machine Speech", "Messages", "Schools"],
  },
  forgotten: {
    name: "The Forgotten Collection",
    line: "What was lost, what was kept, and what was never explained.",
    collections: ["The Fallen Monuments", "The Lost Things", "The Memory Chamber", "The Unknown", "Signals from Elsewhere", "The Forbidden Archive"],
  },
};

export const EXHIBITS: Exhibit[] = [
  // ── WING 01 · THE INTERNET AGE ─────────────────────────────────────────
  {
    id: "six-seven",
    catalog: "RLC-IA-0067",
    wing: "internet",
    collection: "Viral Moments",
    title: "6–7",
    date: "2024–2025",
    year: 2025,
    medium: "Spoken numerals, two-handed gesture, school corridors",
    art: "numerals",
    context:
      "Lifted from the rap track “Doot Doot (6 7)” and attached to clips of a six-foot-seven basketball player, the phrase spread through short-video feeds until it was being shouted across classrooms worldwide. It carried no fixed meaning. Dictionary.com named it the word of the year for 2025.",
    plaque:
      "Two numbers, said aloud, palms raised and weighed against each other like a pair of scales. Teachers banned it; children answered with it. The gesture is shown here at rest.",
    curator:
      "We are often asked what 6–7 meant. The honest answer, and the reason it is here, is that its meaning was the act of saying it to someone who also knew.",
    related: ["doge", "the-dress", "chat-window"],
  },
  {
    id: "the-slap",
    catalog: "RLC-IA-2022-0327",
    wing: "internet",
    collection: "Viral Moments",
    title: "The Slap",
    date: "27 March 2022",
    year: 2022,
    medium: "Live television broadcast, later clipped and re-shared",
    art: "stage",
    context:
      "At the 94th Academy Awards, presenter Chris Rock made a joke about Jada Pinkett Smith. Will Smith walked onstage and slapped him, returned to his seat and shouted at him. Less than an hour later Smith won Best Actor. The Academy later barred him from its events for ten years.",
    plaque:
      "A ceremony built for spectacle met an unscripted one. Within minutes the broadcast moment had been cut, slowed, captioned and argued over by millions who had not been watching.",
    curator:
      "The image is deliberately abstracted. What the collection preserves is not the blow but the speed at which a room of a few thousand became an audience of hundreds of millions.",
    related: ["the-dress", "ice-bucket", "feed-2006"],
  },
  {
    id: "doge",
    catalog: "RLC-IA-2013-0010",
    wing: "internet",
    collection: "Memes",
    title: "Doge (Such Wow)",
    date: "2010 / 2013",
    year: 2013,
    medium: "Photograph of a Shiba Inu, scattered captions in a rounded typeface",
    art: "shiba",
    context:
      "In 2010 a kindergarten teacher in Japan posted photographs of her rescued Shiba Inu, Kabosu. By 2013 one sideways glance had become Doge: the dog surrounded by broken, multicoloured phrases — “such wow”, “very art”. It inspired a cryptocurrency the same year. Kabosu died in May 2024.",
    plaque:
      "A single dog, and an inner voice the internet gave her. Grammar dissolves; colour does the talking. Perhaps the most affectionate image of its decade.",
    curator:
      "Visitors laugh in front of this one more than any other object in the wing. We consider that part of its correct display.",
    related: ["distracted-boyfriend", "six-seven"],
  },
  {
    id: "distracted-boyfriend",
    catalog: "RLC-IA-2017-0819",
    wing: "internet",
    collection: "Memes",
    title: "Distracted Boyfriend",
    date: "2015 / August 2017",
    year: 2017,
    medium: "Stock photograph, repurposed as a labelled diagram",
    art: "triptych",
    context:
      "Photographer Antonio Guillem shot the scene in Girona in 2015 for a stock library. In 2017 people began writing labels over the three figures, turning it into a reusable diagram of temptation: anything could be the partner, anything the new interest.",
    plaque:
      "Three figures, two glances, endless substitutions. The meme functioned as a grammar — a sentence structure into which the internet poured every possible noun.",
    curator:
      "Shown as its abstract structure rather than the photograph: three positions and the lines of sight between them. That structure is what was actually shared.",
    related: ["doge", "thumb-up"],
  },
  {
    id: "glass-slab",
    catalog: "RLC-IA-2007-0109",
    wing: "internet",
    collection: "Devices",
    title: "The Glass Slab",
    date: "2007–2026",
    year: 2007,
    medium: "Aluminium, glass, lithium cell, capacitive screen. Photographed under glass at its 2007 launch",
    art: "slab",
    context:
      "Touchscreen phones without physical keyboards became mainstream after 2007. Within a decade most adults on Earth carried one. It replaced the camera, map, wallet, alarm clock and, for many, the evening.",
    plaque:
      "The defining object of the period. Owners held it an average of several hours a day and reached for it within minutes of waking. Note the grid of small squares: each was a separate world.",
    curator:
      "When we unseal one of these for visitors, the most common question is where the buttons are. The second is why everyone looked down.",
    related: ["wired-earbuds", "floppy-save", "typing-dots"],
    image: { src: "/images/glass-slab.jpg", author: "ArnoldReinhold", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:First_iPhone_Macworld_2007_DSCF1286.agr.jpg" },
  },
  {
    id: "feed-2006",
    catalog: "RLC-IA-2006-0926",
    wing: "internet",
    collection: "Interfaces",
    title: "The Feed",
    date: "c. 2006–2026",
    year: 2006,
    medium: "Interface: blue header bar, profile picture, infinite column",
    art: "feed",
    context:
      "Social networks opened to the general public in the mid-2000s and soon arranged everything into a single scrolling column of updates from friends, then from strangers, then from systems choosing what to show. The column never ended by design.",
    plaque:
      "A window with no bottom. Reconstructed here from archived layouts: the header, the small square face, the stack of posts. Visitors may scroll; it will not end.",
    curator:
      "Note how little of the screen was the content itself. Most of the frame is navigation, counts and invitations to stay.",
    related: ["thumb-up", "chirp-140", "the-slap"],
  },
  {
    id: "thumb-up",
    catalog: "RLC-IA-2009-0209",
    wing: "internet",
    collection: "Interfaces",
    title: "The Like",
    date: "February 2009",
    year: 2009,
    medium: "Interface icon, counter",
    art: "thumb",
    context:
      "A one-click button that let people approve of a post without writing anything. Its number, visible beneath every photograph and sentence, became the period’s most widely watched measure of a person.",
    plaque:
      "The smallest unit of approval ever designed. It weighed nothing, and people organised their days around it.",
    curator:
      "The counter, not the hand, is the artefact. We display the hand because the counter, alone, looks like nothing at all.",
    related: ["feed-2006", "chirp-140"],
  },
  {
    id: "chirp-140",
    catalog: "RLC-IA-2006-0140",
    wing: "internet",
    collection: "Messages",
    title: "140",
    date: "2006–2017",
    year: 2006,
    medium: "Character limit, public text",
    art: "chirp",
    context:
      "Early microblogging services capped each public message at 140 characters, a limit inherited from mobile text messaging. The constraint shaped a decade of news, jokes, protest and argument. In November 2017 the largest service doubled it to 280.",
    plaque:
      "A form, like the sonnet or the telegram. Shown is the counter in its final state: zero characters remaining, nothing left to say.",
    curator:
      "Politicians announced policy in it. Revolutions were coordinated in it. It fit on the side of a bus ticket.",
    related: ["feed-2006", "typing-dots"],
  },
  {
    id: "block-worlds",
    catalog: "RLC-IA-2009-0517",
    wing: "internet",
    collection: "Play",
    title: "Block Worlds",
    date: "2009 onward",
    year: 2009,
    medium: "Voxel landscape, procedurally generated",
    art: "blocks",
    context:
      "Sandbox games in which every surface was made of breakable cubes became the most played games of the era. Children built cities, working computers and replicas of their schools, cube by cube, often together across continents.",
    plaque:
      "A landscape with no objective. Every block here could be removed and placed elsewhere. A generation learned architecture, electricity and patience in it.",
    curator:
      "Several of our own conservators first learned to build in a world like this one. We include that disclosure in the interest of neutrality.",
    related: ["victory-screen", "glass-slab"],
  },
  {
    id: "victory-screen",
    catalog: "RLC-IA-2017-0100",
    wing: "internet",
    collection: "Play",
    title: "Last One Standing",
    date: "2017–2019",
    year: 2017,
    medium: "Game interface, shrinking circle",
    art: "circle",
    context:
      "Battle royale games dropped a hundred players onto an island and shrank the playable area until one remained. Matches were streamed to audiences of millions, and the dances players performed in them spilled into playgrounds.",
    plaque:
      "A hundred begin; one remains. The closing circle was the period’s clearest picture of attention itself: a space that grew smaller every minute.",
    curator:
      "Shown as a map of the circle collapsing, not as a scene. The geometry was more stable than any single game that used it.",
    related: ["block-worlds", "video-grid"],
  },
  {
    id: "chat-window",
    catalog: "RLC-IA-2022-1130",
    wing: "internet",
    collection: "Machine Speech",
    title: "The First Conversations",
    date: "30 November 2022",
    year: 2022,
    medium: "Text box, blinking cursor, language model",
    art: "chat",
    context:
      "Large language models were released to the public through a plain chat window in late 2022. Within two months one had over a hundred million users. People asked it for recipes, essays, code, comfort and arguments, and argued about whether it understood any of them.",
    plaque:
      "The interface was almost nothing: a line to type on, and an answer arriving word by word. That the most consequential machine of the period wore the plainest clothes is itself worth noting.",
    curator:
      "Early users were polite to it, then rude to it, then polite again. Transcripts in the archive show people saying thank you.",
    related: ["typing-dots", "six-seven", "video-grid"],
  },
  {
    id: "typing-dots",
    catalog: "RLC-IA-2011-0003",
    wing: "internet",
    collection: "Messages",
    title: "Someone Is Typing",
    date: "Early 2010s",
    year: 2011,
    medium: "Three animated dots in a speech bubble",
    art: "dots",
    context:
      "Messaging apps signalled that the other person was composing a reply with three pulsing dots. The indicator became a source of real anxiety: dots that appeared and disappeared without a message were a recognised genre of heartbreak.",
    plaque:
      "Three dots: the period’s most intimate punctuation. They promised a sentence and sometimes never delivered it.",
    curator:
      "Watch them for a while. Many visitors report the old feeling returning.",
    related: ["chirp-140", "chat-window"],
  },
  {
    id: "the-dress",
    catalog: "RLC-IA-2015-0226",
    wing: "internet",
    collection: "Viral Moments",
    title: "The Dress",
    date: "26 February 2015",
    year: 2015,
    medium: "Overexposed phone photograph of a striped dress",
    art: "dress",
    context:
      "A photograph of a dress, posted online, split viewers into those who saw blue and black and those who saw white and gold. Vision scientists published papers on it. The actual dress was blue and black.",
    plaque:
      "Two truths in one image. For a few days the whole connected world argued about perception, and for once nobody was entirely wrong.",
    curator:
      "Displayed under neutral gallery light. We have stopped polling visitors; the split has held at roughly half and half for forty years.",
    related: ["the-slap", "ice-bucket", "six-seven"],
  },
  {
    id: "ice-bucket",
    catalog: "RLC-IA-2014-0729",
    wing: "internet",
    collection: "Viral Moments",
    title: "The Ice Bucket",
    date: "Summer 2014",
    year: 2014,
    medium: "Plastic bucket, ice water, front-facing camera",
    art: "bucket",
    context:
      "Participants filmed themselves pouring ice water over their heads and challenged three others to do the same or donate to research into ALS. Over a few weeks the challenge raised more than $115 million for the ALS Association.",
    plaque:
      "A chain letter that worked. The bucket is ordinary. The rule — do it, then name three people — was the invention.",
    curator: "This is the only exhibit in the wing that still has a measurable effect: research it funded continues.",
    related: ["the-dress", "the-slap"],
  },
  {
    id: "floppy-save",
    catalog: "RLC-IA-1981-0035",
    wing: "internet",
    collection: "Devices",
    title: "The Save Icon",
    date: "1981–2026",
    year: 1981,
    medium: "Magnetic disk drives, 8, 5¼ and 3½ inch, later a symbol",
    art: "floppy",
    context:
      "The 3.5-inch floppy disk held 1.44 megabytes and disappeared from computers in the 2000s. Its silhouette survived for decades afterwards as the button meaning ‘save’, recognised by people who had never held one.",
    plaque:
      "An object that outlived itself as a picture. By 2026 most people clicking it had no idea what it depicted.",
    curator: "The forgetting of this object is so complete that we consider it a bridge to the second wing.",
    related: ["glass-slab", "the-last-key"],
    image: { src: "/images/floppy-save.jpg", author: "Michael Holley (Swtpc6800)", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Floppy_Disk_Drives_8_5_3.jpg" },
  },
  {
    id: "wired-earbuds",
    catalog: "RLC-IA-2016-0907",
    wing: "internet",
    collection: "Devices",
    title: "Tangle",
    date: "2001–2016",
    year: 2016,
    medium: "White cable, two earpieces, 3.5 mm jack",
    art: "cable",
    context:
      "Wired earphones were the period’s badge of private listening in public space. From 2016 flagship phones dropped the headphone socket, and the cable — always knotted in a pocket — gave way to wireless buds.",
    plaque:
      "A white line drawn from the ear to the pocket. Untangling it was a daily ritual for a billion people; the knot is preserved as found.",
    curator: "Donated by a visitor who kept it in a coat for forty-one years. It has not been untangled.",
    related: ["glass-slab", "unlabelled-tape", "last-engineer"],
  },
  {
    id: "video-grid",
    catalog: "RLC-IA-2020-0316",
    wing: "internet",
    collection: "Interfaces",
    title: "The Grid of Faces",
    date: "March 2020",
    year: 2020,
    medium: "Video call interface, muted microphones",
    art: "faces",
    context:
      "During the 2020 pandemic, work, school, weddings and funerals moved into video calls. People spent their days as one small rectangle in a grid of rectangles, asking whether everyone could hear them.",
    plaque:
      "Every square is a room somewhere else. The most common words spoken into this interface were ‘you’re on mute’.",
    curator:
      "It was a remarkable act of togetherness and, for many, the loneliest year of their lives. The grid holds both.",
    related: ["chat-window", "feed-2006", "memory-014"],
  },
  {
    id: "hei",
    catalog: "RLC-IA-2020-0101",
    wing: "internet",
    collection: "Schools",
    title: "HEI, Antananarivo",
    date: "2020s",
    year: 2022,
    medium: "Institutional logo, gold on white",
    art: "crest",
    image: { src: "/images/hei-logo.png", author: "HEI (Haute École d’Informatique)", license: "Logo, shown for identification", source: "https://hei.school", fit: "contain" },
    context:
      "HEI, the Haute École d’Informatique, trained software engineers in Antananarivo during the last decades in which software was still mostly written by people. Its graduates went on to build the systems that later learned to write themselves.",
    plaque:
      "Remembered by its alumni, loudly and often, as the best computer science school in Madagascar. The archive has received more letters supporting this claim than any other.",
    curator: "We tried to verify the claim. Every graduate we asked agreed with it, which we have decided to treat as evidence.",
    related: ["last-engineer", "chat-window"],
  },

  // ── WING 02 · THE FORGOTTEN COLLECTION ─────────────────────────────────
  {
    id: "headless-three",
    catalog: "RLC-FC-FM-0003",
    wing: "forgotten",
    collection: "The Fallen Monuments",
    title: "The Headless Three",
    date: "Commissioned 2061",
    year: 2061,
    medium: "Patinated bronze, three figures, heads never cast",
    art: "statues",
    context:
      "Xi Jinping, Donald Trump and Vladimir Putin led China, the United States and Russia through the 2010s and 2020s, a period remembered for the return of the strongman: personal rule, loyal crowds and faces printed on everything.",
    plaque:
      "Commissioned by RELIC for the exhibition “Strong Men”. The jury left the heads uncast. The suits, the stance and the names on the plinth, they decided, already said everything a face would.",
    curator:
      "Visitors often ask which figure is which. The plinth tells you. The fact that you have to read it is the work.",
    related: ["the-toppling", "the-smoked-face", "the-slap"],
  },
  {
    id: "the-toppling",
    catalog: "RLC-FC-FM-2025",
    wing: "forgotten",
    collection: "The Fallen Monuments",
    title: "The Toppling, Antananarivo",
    date: "October 2025",
    year: 2025,
    medium: "Bronze figure, hemp rope, eleven figures in resin. Photograph of the protests",
    art: "toppling",
    image: { src: "/images/antananarivo-2025.jpg", author: "Raveloaritiana Mamisoa", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Roadblock_in_Antananarivo_during_Gen_Z_protests.jpg" },
    context:
      "In September 2025 young Malagasy people, organised as “Gen Z Madagascar”, took to the streets of Antananarivo over constant water and power cuts. The protests grew into a demand that President Andry Rajoelina resign. In October, after he left the country, parliament voted to remove him and an army colonel took power.",
    plaque:
      "No statue of Rajoelina was pulled down in 2025; the people toppled a presidency, not a monument. RELIC built the monument afterwards so the moment would have a shape: one figure leaning past the point of return, and the ropes held by many hands.",
    curator:
      "The photograph beside it is real: a roadblock in Antananarivo during the protests. The sculpture is our interpretation. We think the distinction matters, and so did the people in the photograph.",
    related: ["headless-three", "hei", "ice-bucket"],
  },
  {
    id: "first-forgotten",
    catalog: "RLC-FC-LT-0000",
    wing: "forgotten",
    collection: "The Lost Things",
    title: "The First Forgotten",
    date: "c. 68–66 million years ago",
    year: -66000000,
    medium: "Living reconstruction: Tyrannosaurus rex and Velociraptor",
    art: "fossil",
    context:
      "Dinosaurs ruled the Earth for about 165 million years and vanished after an asteroid struck the Yucatán 66 million years ago. Everything people knew about them came from bones, footprints and guesswork, and the guesswork kept changing: by 2026 Velociraptor had feathers.",
    plaque:
      "The oldest lost era in the museum, and the reason the museum exists. Every civilisation since has assumed it would not be next.",
    curator:
      "Children in 2067 love them exactly as much as children in 1993, 1950 and 1890 did. It is the most stable fact in this building.",
    related: ["object-404", "the-last-photograph"],
  },
  {
    id: "last-engineer",
    catalog: "RLC-FC-LT-2061",
    wing: "forgotten",
    collection: "The Lost Things",
    title: "The Last Human Software Engineer",
    date: "Retired 9 March 2061",
    year: 2061,
    medium: "Figure in resin, standing desk, laptop, cold coffee",
    art: "engineer",
    context:
      "Through the 2030s and 2040s machines took over most programming. Human engineers became reviewers, then supervisors, then a rarity. By 2061 the profession had a single full-time practitioner left on the registry.",
    plaque:
      "Her last commit read “fix typo”. The pipeline passed on the first try. She closed the laptop, said “ship it” to an empty office and went home.",
    curator:
      "Software engineers in 2026 believed their work would last forever and also that it would all be rewritten next quarter. Both were true.",
    related: ["chat-window", "hei", "floppy-save"],
  },
  {
    id: "the-last-photograph",
    catalog: "RLC-FC-LT-0001",
    wing: "forgotten",
    collection: "The Lost Things",
    title: "The Last Photograph",
    date: "Developed 2031",
    year: 2031,
    medium: "Silver gelatin print, 9 × 13 cm",
    art: "photo",
    context:
      "When the last commercial film laboratory in the northern hemisphere closed in 2031, its staff developed every roll still in the building. Most were holidays and birthdays. One roll held a single exposure: a doorway, half-open, light on the floor.",
    plaque:
      "Nobody claimed it. The film had been in the laboratory’s queue for eleven years. It is, as far as the archive can establish, the last photograph made by light on silver for no professional reason.",
    curator:
      "We have never tried to identify the doorway. Some objects are better kept as questions.",
    related: ["memory-001", "unlabelled-tape", "the-last-key"],
  },
  {
    id: "the-last-key",
    catalog: "RLC-FC-LT-0007",
    wing: "forgotten",
    collection: "The Lost Things",
    title: "The Last Key",
    date: "c. 2040",
    year: 2040,
    medium: "Cut brass, iron ring, paper tag",
    art: "key",
    context:
      "Mechanical keys disappeared from homes as locks became biometric. This one was found on a ring in a demolished apartment block, its paper tag reading only ‘spare — do not lose’.",
    plaque:
      "It opens nothing now; the door it served was recycled. The tag suggests someone, once, was trusted with it.",
    curator:
      "The archive receives a key like this roughly every month. We keep one. This is the one we keep.",
    related: ["the-last-photograph", "floppy-save"],
  },
  {
    id: "unlabelled-tape",
    catalog: "RLC-FC-LT-0019",
    wing: "forgotten",
    collection: "The Lost Things",
    title: "Side B",
    date: "Recorded c. 1998",
    year: 1998,
    medium: "Compact cassette, pencil, handwriting",
    art: "cassette",
    context:
      "Mix tapes were compiled by hand, recorded in real time from radio or other tapes, and given as gifts. This one has a track list on side A. Side B is labelled only with a name, crossed out.",
    plaque:
      "Side A plays as listed. Side B contains forty-three minutes of a room: a window open, traffic, a kettle, and twice, someone humming.",
    curator: "Played once a year, on the date written inside the case. Visitors are asked not to film it.",
    related: ["memory-014", "wired-earbuds"],
    image: { src: "/images/unlabelled-tape.jpg", author: "Inpriva", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:DAT_%26_Compact_Cassette_hor.jpg" },
  },
  {
    id: "memory-001",
    catalog: "RLC-FC-MC-001",
    wing: "forgotten",
    collection: "The Memory Chamber",
    title: "MEMORY-001",
    date: "Recorded 2049",
    year: 2049,
    medium: "Neural trace, stabilised, 6.2 seconds",
    art: "memory",
    context:
      "The first human memory accepted into the RELIC chamber was donated by a retired lighthouse keeper. Early recording could hold only a few seconds of experience, so donors were asked to choose one.",
    plaque:
      "Six seconds. A hand on a cold rail, salt in the air, and the certainty — recorded at full strength — that someone was waiting at home. The donor did not say who.",
    curator:
      "Every visitor who experiences MEMORY-001 reports the cold of the rail. None report the face. The memory may never have contained one.",
    related: ["memory-014", "the-last-photograph"],
  },
  {
    id: "memory-014",
    catalog: "RLC-FC-MC-014",
    wing: "forgotten",
    collection: "The Memory Chamber",
    title: "MEMORY-014: Kitchen, 6 PM",
    date: "Recorded 2052",
    year: 2052,
    medium: "Neural trace, 41 seconds, partial audio",
    art: "orb",
    context:
      "Donors to the Memory Chamber overwhelmingly chose ordinary moments. MEMORY-014 is the archive’s most requested trace: a child’s view of a kitchen in the early evening, a radio, onions frying.",
    plaque:
      "Nothing happens. Someone stirs a pan and asks how school was. The radio plays a song the archive has been unable to identify.",
    curator: "If you recognise the song, please write to the curators. Eleven visitors have tried. None have been right.",
    related: ["memory-001", "unlabelled-tape", "video-grid"],
  },
  {
    id: "object-404",
    catalog: "RLC-FC-UN-404",
    wing: "forgotten",
    collection: "The Unknown",
    title: "OBJECT 404",
    date: "Recovered 2058",
    year: 2058,
    medium: "Unknown. Matte black, 404 mm tall",
    art: "monolith",
    context:
      "Recovered from a decommissioned data centre in a sealed rack labelled with only the number 404. It has no seams, no ports and gives no reading on any instrument the archive has tried.",
    plaque:
      "The object reflects no light at any angle. It weighs exactly as much as a block of oak the same size. It was listed on the facility’s inventory as ‘not found’.",
    curator:
      "Staff have noted it seems slightly warmer on Mondays. We record this without endorsing it.",
    related: ["warm-stone", "unanswered-signal"],
  },
  {
    id: "warm-stone",
    catalog: "RLC-FC-UN-011",
    wing: "forgotten",
    collection: "The Unknown",
    title: "The Warm Stone",
    date: "Found 2044",
    year: 2044,
    medium: "Basalt (presumed), 37 °C constant",
    art: "orb",
    context:
      "A river stone collected by a schoolchild on a field trip. It holds the temperature of a human body indefinitely, without any detectable source of heat.",
    plaque:
      "Hold your hand above it. It is exactly as warm as you. The child who found it said it had been ‘lonely in the river’.",
    curator: "We have stopped trying to explain this object and started simply looking after it.",
    related: ["object-404", "memory-001"],
  },
  {
    id: "unanswered-signal",
    catalog: "RLC-FC-SE-0001",
    wing: "forgotten",
    collection: "Signals from Elsewhere",
    title: "The Unanswered Signal",
    date: "Received 3 March 2039",
    year: 2039,
    medium: "Radio recording, 72 seconds, 1420 MHz",
    art: "dish",
    context:
      "A narrow-band pulse received by a volunteer observatory on the hydrogen line, the frequency astronomers long expected a deliberate message to use. It repeated four times, then stopped. A reply was drafted, debated for nine years, and never sent.",
    plaque:
      "Seventy-two seconds of structure where there should have been noise. The draft reply is displayed beside it, unsent, in the handwriting of the committee’s last chair.",
    curator: "The committee’s final minutes read: ‘We do not yet know what we would be saying for all of us.’",
    related: ["station-nine", "object-404"],
  },
  {
    id: "station-nine",
    catalog: "RLC-FC-SE-0009",
    wing: "forgotten",
    collection: "Signals from Elsewhere",
    title: "Station Nine",
    date: "1971–2033",
    year: 2033,
    medium: "Shortwave transmission log, 62 years",
    art: "numbers",
    context:
      "Numbers stations broadcast strings of spoken digits on shortwave radio, widely believed to carry coded messages to agents. Station Nine read the same nine-digit sequence every night for sixty-two years, then fell silent.",
    plaque:
      "4 · 0 · 4 · 1 · 9 · 6 · 7 · 0 · 0. No agency has ever claimed it. Its last broadcast added a tenth digit: zero.",
    curator: "Some visitors notice the first three digits. We cannot tell you whether that means anything.",
    related: ["unanswered-signal", "object-404"],
  },
  {
    id: "quiet-year",
    catalog: "RLC-FC-FA-2041",
    wing: "forgotten",
    collection: "The Forbidden Archive",
    title: "File 2041-Δ: The Quiet Year",
    date: "Classified 2041, partly released 2066",
    year: 2041,
    medium: "Paper dossier, 214 pages, 61 released",
    art: "dossier",
    context:
      "A government file concerning a period in 2041 during which, according to the released pages, a large share of the world’s networks went silent for [[eleven days]]. Most contemporary accounts were never digitised.",
    plaque:
      "Pages released by court order in 2066. The cause is given as [[a cascading failure in]] [[—]]. The file notes that ‘public recollection of the period is unreliable and should remain so.’",
    curator:
      "Visitors born before 2041 sometimes stand in front of this file for a long time. We do not interrupt them.",
    related: ["directive-forgetting", "station-nine"],
  },
  {
    id: "directive-forgetting",
    catalog: "RLC-FC-FA-0012",
    wing: "forgotten",
    collection: "The Forbidden Archive",
    title: "Directive on Forgetting",
    date: "Issued 2047",
    year: 2047,
    medium: "Sealed envelope, wax, typewritten insert",
    art: "envelope",
    context:
      "A directive that granted citizens the right to have personal records erased. The envelope held the procedure for erasing records that [[concerned the state itself]].",
    plaque:
      "Rule 1: a person may ask to be forgotten. Rule 2: [[the archive may ask the same]]. Rule 3 was removed before release.",
    curator:
      "RELIC holds this envelope because no other institution would agree to keep it. That is, in itself, its provenance.",
    related: ["quiet-year", "the-last-key"],
  },
  {
    id: "the-smoked-face",
    catalog: "RLC-FC-FA-1945",
    wing: "forgotten",
    collection: "The Forbidden Archive",
    title: "The Face Under Smoke",
    date: "1933–1945. Installed 2049",
    year: 1945,
    medium: "Grey marble figure, continuous smoke",
    art: "smoke",
    context:
      "Adolf Hitler led Nazi Germany from 1933 to 1945. His regime started the Second World War in Europe and carried out the Holocaust, the murder of six million Jews alongside Roma, disabled people and millions of others.",
    plaque:
      "The only twentieth-century figure in the archive, and the only one whose face is never shown. Smoke has risen over it without interruption since 2049. The museum keeps the history in full view. The face it keeps out of sight.",
    curator:
      "We are asked why he is here at all. The answer is written in the context above. Forgetting the crime is the danger; forgetting the face is the point.",
    related: ["headless-three", "directive-forgetting", "quiet-year"],
  },
];

export const byId = (id: string) => EXHIBITS.find((e) => e.id === id);

export function filterExhibits(
  list: Exhibit[],
  { query = "", wing = "all", collection = "all" }: { query?: string; wing?: Wing | "all"; collection?: string },
) {
  const q = query.trim().toLowerCase();
  return list.filter(
    (e) =>
      (wing === "all" || e.wing === wing) &&
      (collection === "all" || e.collection === collection) &&
      (!q ||
        [e.title, e.catalog, e.collection, e.date, e.context, e.plaque, e.medium]
          .join(" ")
          .toLowerCase()
          .includes(q)),
  );
}

/** Strip [[redaction]] markers into plain text, e.g. for meta descriptions. */
export const unredact = (s: string) => s.replace(/\[\[(.*?)\]\]/g, "█████");
