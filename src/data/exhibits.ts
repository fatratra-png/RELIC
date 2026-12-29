export type Wing = "relics" | "heroes";

export type Exhibit = {
  /** Also names the 3D piece (Relics.tsx, Heroes.tsx) and its portrait, /images/<id>.jpg. */
  id: string;
  catalog: string;
  wing: Wing;
  collection: string;
  title: string;
  date: string;
  medium: string;
  /** Wall plaque text. */
  plaque: string;
  /** Where the piece comes from: its legend, or the history behind it. */
  context: string;
  curator: string;
  related: string[];
};

export const WINGS: Record<Wing, { name: string; line: string; collections: string[] }> = {
  relics: {
    name: "The Relics",
    line: "Crowns, weapons and fires that outlived whoever carried them.",
    collections: ["Fire and Light", "Arms of the Seasons", "Crowns and Thunder"],
  },
  heroes: {
    name: "The Heroes",
    line: "Rulers, rivals and gentle giants, cast at the moment they are remembered for.",
    collections: ["Rulers and Wanderers", "Sworn Rivals", "Gentle Giants"],
  },
};

export const EXHIBITS: Exhibit[] = [
  // ── WING 01 · THE RELICS ───────────────────────────────────────────────
  {
    id: "dawn-tears",
    catalog: "RLC-RE-001",
    wing: "relics",
    collection: "Fire and Light",
    title: "The Tears of Dawn",
    date: "Before the first calendar",
    medium: "Nine raw crystals, unsupported",
    plaque:
      "Nine crystals that have never touched the ground. They circle each other slowly, and they are brightest in the hour before sunrise, wherever in the world they are kept.",
    context:
      "In the legend, the first night lasted so long that the sky forgot what came after it. When the light finally returned it wept, and the tears froze before they could land.",
    curator: "There is no wire. Visitors look for it, then stop looking, and that is usually when they start to enjoy the room.",
    related: ["forge-heart", "star-navigator"],
  },
  {
    id: "forge-heart",
    catalog: "RLC-RE-002",
    wing: "relics",
    collection: "Fire and Light",
    title: "The Forge Heart",
    date: "The Copper Age of Orrin",
    medium: "Beaten copper, iron, one live ember",
    plaque:
      "A smith’s lantern holding a single coal. It has beaten, slowly, at the pace of a sleeping person’s heart, since the day its maker put down her hammer.",
    context:
      "Ysolde Orrin was the last smith of a drowned valley. The story says she could save one thing from the forge, and carried out the fire instead of the gold.",
    curator: "Hold your hand near the glass and count. Most people find that their own pulse has slowed to match it.",
    related: ["ember-fan", "brothers-of-the-tide"],
  },
  {
    id: "nameless-mask",
    catalog: "RLC-RE-003",
    wing: "relics",
    collection: "Crowns and Thunder",
    title: "The Mask of the Nameless King",
    date: "Reign unknown",
    medium: "Porcelain, mended with gold",
    plaque:
      "The king ruled well and asked for one thing in return: that nobody remember which face was his. When the mask was broken, his people mended it in gold, so that the damage would be the part worth seeing.",
    context:
      "The legend is RELIC’s own. The repair is real: kintsugi, the Japanese craft of mending ceramics with lacquer and powdered gold, treats a break as part of an object’s history.",
    curator: "Count the prongs of the crown. One is missing, and every version of the story disagrees about who took it.",
    related: ["snow-queen", "thunder-amulet"],
  },
  {
    id: "spring-bow",
    catalog: "RLC-RE-004",
    wing: "relics",
    collection: "Arms of the Seasons",
    title: "Verdance, the Bow of Spring",
    date: "First of the four arms",
    medium: "Living hazel, silk string",
    plaque:
      "The wood was never cut. It was asked, and grew into this shape over eleven years. It still puts out leaves, which the museum does not prune.",
    context:
      "Four arms were made to end a war between the seasons, one for each. Whoever carried the bow could not wound with it: where its arrows fell, something took root.",
    curator: "We water it on Mondays. It is the only weapon in the collection with a gardener.",
    related: ["ember-fan", "amber-spear", "winter-scythe"],
  },
  {
    id: "ember-fan",
    catalog: "RLC-RE-005",
    wing: "relics",
    collection: "Arms of the Seasons",
    title: "Cinder, the Fan of Summer",
    date: "Second of the four arms",
    medium: "Charred ironwood ribs, live embers",
    plaque:
      "Closed, it is a stick of charcoal. Opened, it breathes, and the heat of an entire August comes off its edge.",
    context:
      "The second arm was given to a dancer, not a soldier. She is said to have held a mountain pass alone for a night by making the air too hot to cross.",
    curator: "It opens and closes on its own. We have stopped trying to find out why.",
    related: ["spring-bow", "amber-spear", "winter-scythe", "forge-heart"],
  },
  {
    id: "amber-spear",
    catalog: "RLC-RE-006",
    wing: "relics",
    collection: "Arms of the Seasons",
    title: "Lastlight, the Spear of Autumn",
    date: "Third of the four arms",
    medium: "Ash wood, leather, a blade of amber",
    plaque:
      "The blade is one drop of resin, forty million years old, with an afternoon caught inside it. Stand to the left and it is still four o’clock.",
    context:
      "Autumn’s spear was carried at the front of every retreat. Its light showed people the way home, and it was never once used to advance.",
    curator: "The dark flecks are seeds. Nobody has agreed yet on what they would grow into.",
    related: ["spring-bow", "ember-fan", "winter-scythe"],
  },
  {
    id: "winter-scythe",
    catalog: "RLC-RE-007",
    wing: "relics",
    collection: "Arms of the Seasons",
    title: "Hush, the Scythe of Winter",
    date: "Last of the four arms",
    medium: "Driftwood, ice that does not melt",
    plaque:
      "It makes no sound when it moves, and neither does anything near it. The room is a little quieter here. That is not the acoustics.",
    context:
      "The fourth arm ended the war without a blow. It was laid across the battlefield, snow fell for nine days, and by the time it stopped both armies had gone home.",
    curator: "The ice has been in this heated gallery for years. We measure it every spring. It is growing.",
    related: ["spring-bow", "ember-fan", "amber-spear", "snow-queen"],
  },
  {
    id: "thunder-amulet",
    catalog: "RLC-RE-008",
    wing: "relics",
    collection: "Crowns and Thunder",
    title: "The Hammer of Thor",
    date: "After pendants of the 9th–11th century",
    medium: "Beaten silver, gold wire, iron chain",
    plaque:
      "Not the weapon but the sign of it, enlarged thirty times. Viking Age men and women wore hammers like this at the throat, short-handled and hung upside down, to ask the thunder for protection.",
    context:
      "In Norse mythology the dwarfs Brokkr and Sindri forge Mjölnir, and its handle comes out too short because Loki, as a fly, stings the smith. Hundreds of hammer pendants survive from Scandinavia and the lands the Norse reached.",
    curator: "The oldest legend in the wing, and the only one people carried in their pockets.",
    related: ["nameless-mask", "forge-heart"],
  },

  // ── WING 02 · THE HEROES ───────────────────────────────────────────────
  {
    id: "snow-queen",
    catalog: "RLC-HE-001",
    wing: "heroes",
    collection: "Rulers and Wanderers",
    title: "The Snow Queen",
    date: "After Hans Christian Andersen, 1844",
    medium: "White marble, wool, ice",
    plaque:
      "She sits at the centre of a frozen lake that she calls the Mirror of Reason, and she is not cruel, only certain. The sculptor shows her standing, in the moment before she offers a boy the whole world and a new pair of skates.",
    context:
      "Andersen’s tale was published in December 1844. A splinter of a wicked mirror lodges in young Kai’s eye, the Snow Queen takes him north, and his friend Gerda walks to the end of the world to bring him back.",
    curator: "People expect a villain. Look at the hands: she is holding the splinter out, as if she would like someone to take it.",
    related: ["winter-scythe", "star-navigator"],
  },
  {
    id: "star-navigator",
    catalog: "RLC-HE-002",
    wing: "heroes",
    collection: "Rulers and Wanderers",
    title: "Ilse Varga, Navigator of the Stars",
    date: "The Long Crossing",
    medium: "Bronze, midnight cloth, brass rings",
    plaque:
      "She steered by stars that had already gone out, and arrived anyway. Her cloak is the chart: every point of light on it is a place where she stopped and somebody fed her.",
    context:
      "In the legend, Varga’s ship lost its instruments on the first night. She sewed the sky into her cloak from memory, and corrected it for nineteen years.",
    curator: "The rings around her still turn. They keep excellent time, for somewhere else.",
    related: ["dawn-tears", "snow-queen", "brothers-of-the-tide"],
  },
  {
    id: "ink-and-lightning",
    catalog: "RLC-HE-003",
    wing: "heroes",
    collection: "Sworn Rivals",
    title: "Ink and Lightning",
    date: "The Duel of Hollow Bridge",
    medium: "Blackened bronze, pale steel, silk",
    plaque:
      "Sumi writes her blows before she throws them. Raiko lands his before they are seen. They fought on the same bridge every year for thirty years, and neither ever tried to win.",
    context:
      "Two masked duellists of RELIC’s own legend. After the last duel, the story goes, the bridge was found covered in a single unbroken line of ink, scorched at both ends.",
    curator: "Stand between them, where the bridge would have been. That is the only spot from which they look like friends.",
    related: ["brothers-of-the-tide", "ember-fan"],
  },
  {
    id: "brothers-of-the-tide",
    catalog: "RLC-HE-004",
    wing: "heroes",
    collection: "Sworn Rivals",
    title: "Captain Maro and the Burning Brother",
    date: "The Salt Years",
    medium: "Bronze, leather, slag that is still warm",
    plaque:
      "One brother could not live away from the sea. The other could not go near it. They shared a ship regardless: Maro at the wheel, and Teo in the iron hold, keeping the whole crew warm.",
    context:
      "Sailors told this one to explain the red light sometimes seen under a hull at night. It was good luck, they said, as long as nobody mentioned it out loud.",
    curator: "The heat you feel is real. Teo’s side of the plinth has never needed dusting, because the dust burns.",
    related: ["ink-and-lightning", "forge-heart"],
  },
  {
    id: "wall-giant",
    catalog: "RLC-HE-005",
    wing: "heroes",
    collection: "Gentle Giants",
    title: "The Giant in the Wall",
    date: "Found during construction, 2061",
    medium: "The museum itself",
    plaque:
      "He was not commissioned. When the vault was dug, the wall was already leaning outward, and by the following winter it had shoulders. He is thought to be waking up. He is in no hurry.",
    context:
      "Giants asleep in the landscape turn up in folklore across the world, usually to explain a hill. RELIC’s giant explains why the east wall is not straight.",
    curator: "We moved the fire exit so as not to disturb him.",
    related: ["tin-gardener", "nameless-mask"],
  },
  {
    id: "tin-gardener",
    catalog: "RLC-HE-006",
    wing: "heroes",
    collection: "Gentle Giants",
    title: "Pottering, the Tin Gardener",
    date: "Year unknown, still working",
    medium: "Copper, brass, soil, one seedling",
    plaque:
      "Built to water a single greenhouse. When the greenhouse was gone it kept going, on three thin legs, looking for anything else that might be thirsty.",
    context:
      "The last of the museum’s heroes never fought anyone. In the legend, the green line that crosses the northern desert is simply the way Pottering went.",
    curator: "Please do not tell it that the seedling is a statue too.",
    related: ["wall-giant", "spring-bow"],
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
