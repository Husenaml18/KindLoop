/**
 * The Kindloop experience catalog.
 *
 * People do not browse "templates" — they browse experiences built for a moment
 * they have in mind. So the catalog is organised by occasion, and every entry
 * records the real-world object it replaces plus the one interaction that makes
 * it unlike any other experience here. If two rows ever share an interaction,
 * one of them needs rethinking or merging.
 */

export type CategoryId =
  | "flagship"
  | "whole-story"
  | "love"
  | "celebrations"
  | "family"
  | "milestones"
  | "adventures"
  | "presence"
  | "keepsakes"
  | "horizon";

export interface Category {
  id: CategoryId;
  emoji: string;
  label: string;
  blurb: string;
}

export const CATEGORIES: Category[] = [
  { id: "love", emoji: "❤️", label: "Love", blurb: "For the person you'd choose again." },
  { id: "celebrations", emoji: "🎉", label: "Celebrations", blurb: "For the days worth making noise about." },
  { id: "family", emoji: "👨‍👩‍👧", label: "Family", blurb: "For the people who were there first." },
  { id: "milestones", emoji: "💍", label: "Milestones", blurb: "For the moments that mark a before and after." },
  { id: "adventures", emoji: "🌍", label: "Adventures", blurb: "For everywhere you went together." },
  { id: "presence", emoji: "🎧", label: "Presence", blurb: "For when you can't be in the room." },
  { id: "keepsakes", emoji: "📖", label: "Keepsakes", blurb: "For things meant to be kept by hand." },
  { id: "horizon", emoji: "✦", label: "On the horizon", blurb: "Experiences we're still building." },
];

export interface CatalogTemplate {
  id: string;
  /** The display name — playful on purpose. */
  name: string;
  /** What it plainly is, shown small under `name` so nobody has to read a
      paragraph to find out. */
  plainName?: string;
  emoji: string;
  category: CategoryId;
  /** The feeling this is for. */
  theme: string;
  /** The physical object or ritual it replaces — the design brief in one line. */
  inspiration: string;
  /** The one interaction nothing else in the catalog does. */
  interaction: string;
  blurb: string;
  occasions: string[];
  recipients: string[];
  estimate: string;
  status: "available" | "soon" | "horizon";
  price: "Free" | "$5 once" | "$15 once" | "$25 once" | null;
  href: string;
  /** A public walkthrough exists at /demo/<id>. */
  demo?: boolean;
}

export const TEMPLATE_CATALOG: CatalogTemplate[] = [
  /* Mini World and Personalized Website are held back for launch. Their code
     still lives under src/lib/templates/; restoring them means re-adding their
     entries here, in registry.ts and in demos.ts. */

  /* ------------------------- celebrations ------------------------- */
  {
    id: "birthday-card",
    name: "Birthday Card That Slaps",
    plainName: "Interactive Birthday Card",
    emoji: "🎂",
    category: "celebrations",
    theme: "A card that opens",
    inspiration: "A handmade card made at the kitchen table with the good scissors",
    interaction: "The card physically unfolds, and you hold your breath against the screen to blow the candles out",
    blurb:
      "A handmade card that actually opens. An envelope on one page with a letter inside, a cake on the other \u2014 and you have to hold your breath to blow the candles out.",
    occasions: ["Birthday", "Milestone birthday", "Just because"],
    recipients: ["Partner", "Best friend", "Family", "Anyone"],
    estimate: "~15 min",
    status: "available",
    price: "Free",
    href: "/create/birthday-card",
    demo: true,
  },

  /* ---------------------------- love ---------------------------- */
  {
    id: "memoryverse",
    name: "Main Character Slideshow",
    plainName: "Memory Slideshow",
    emoji: "📸",
    category: "love",
    theme: "Story journey",
    inspiration: "A carousel slide projector in a darkened room",
    interaction: "One memory fills the wall at a time, dipping to black between slides",
    blurb: "A darkened room and a projector. You talk them through one memory at a time.",
    occasions: ["Anniversary", "Birthday", "Long distance"],
    recipients: ["Partner", "Best friend", "Family"],
    estimate: "~20 min",
    status: "available",
    price: "Free",
    href: "/create/memoryverse",
    demo: true,
  },
  {
    id: "win-you-back",
    name: "My Bad, Fr",
    plainName: "Apology Letter",
    emoji: "🫶",
    category: "love",
    theme: "Making it right",
    inspiration: "Turning up at someone's door with a speech you've rehearsed and half forgotten",
    interaction: "Six chapters that can all be skipped, and an ending that refuses to ask for forgiveness",
    blurb:
      "For when you got it wrong and one text isn't going to cover it. Funny first, honest throughout — and it never once asks to be forgiven.",
    occasions: ["After an argument", "Making it up to someone", "A long overdue apology"],
    recipients: ["Partner", "Best friend", "Anyone you owe one"],
    estimate: "~20 min",
    status: "available",
    price: "Free",
    href: "/create/win-you-back",
    demo: true,
  },
  {
    id: "love-letter",
    name: "Love Letter, No Cap",
    plainName: "Love Letter",
    emoji: "💌",
    category: "love",
    theme: "Heartfelt expression",
    inspiration: "Handwritten stationery, sealed and posted",
    interaction: "Open the envelope, unfold the page, and the ink writes itself",
    blurb: "One long letter that arrives sealed and writes itself out as they read.",
    occasions: ["Anniversary", "Just because"],
    recipients: ["Partner"],
    estimate: "~10 min",
    status: "available",
    price: "Free",
    href: "/create/love-letter",
    demo: true,
  },
  {
    id: "open-when",
    name: "Open When You're In Your Feels",
    plainName: "Open When Letters",
    emoji: "✉️",
    category: "love",
    theme: "Emotional support",
    inspiration: "A shoebox of letters labelled for different days",
    interaction: "Letters unlock only by mood or date — \"open when you can't sleep\"",
    blurb: "A set of sealed letters, each one waiting for the day it's needed.",
    occasions: ["Long distance", "Comfort"],
    recipients: ["Partner", "Best friend"],
    estimate: "~20 min",
    status: "available",
    price: "Free",
    href: "/create/open-when",
    demo: true,
  },
  {
    id: "proposal-page",
    name: "Proposal Page",
    emoji: "💍",
    category: "love",
    theme: "The proposal story",
    inspiration: "A romantic storybook read aloud",
    interaction: "The whole story unfolds, and the last page is the question",
    blurb: "Everything that led here, told as a storybook that ends on one question.",
    occasions: ["Proposal"],
    recipients: ["Partner"],
    estimate: "~25 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "relationship-timeline",
    name: "Relationship Timeline",
    emoji: "🗓️",
    category: "love",
    theme: "Your journey together",
    inspiration: "An anniversary album with dates pencilled in",
    interaction: "A living timeline with a days-together counter that keeps ticking",
    blurb: "Every year side by side, with a counter that never stops running.",
    occasions: ["Anniversary"],
    recipients: ["Partner"],
    estimate: "~25 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "digital-rose",
    name: "Digital Rose",
    emoji: "🌹",
    category: "love",
    theme: "Small romantic gesture",
    inspiration: "A single eternal rose under glass",
    interaction: "One rose blooms in real time, and the message is inside the bloom",
    blurb: "One flower that never wilts, with something hidden in the petals.",
    occasions: ["Just because", "Anniversary"],
    recipients: ["Partner"],
    estimate: "~2 min",
    status: "soon",
    price: null,
    href: "#",
  },

  /* ------------------------ celebrations ------------------------ */
  {
    id: "birthday-surprise",
    name: "Birthday Surprise",
    emoji: "🎂",
    category: "celebrations",
    theme: "Celebration",
    inspiration: "Walking into a surprise party",
    interaction: "The gift opens, confetti drops, and the memories unfold behind it",
    blurb: "Confetti first, then everything the year was actually made of.",
    occasions: ["Birthday"],
    recipients: ["Partner", "Best friend", "Family"],
    estimate: "~10 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "surprise-reveal-box",
    name: "The Unboxing Moment",
    plainName: "Surprise Reveal Box",
    emoji: "🎁",
    category: "celebrations",
    theme: "Mystery",
    inspiration: "Nested gift boxes, one inside the next",
    interaction: "Every lid has something small in the way of it — foil, a key, a three-digit lock",
    blurb:
      "A box inside a box inside a box. Ribbon off, whatever's in the way, then the lid — and again.",
    occasions: ["Birthday", "Anniversary", "Just because"],
    recipients: ["Friend", "Partner", "Family"],
    estimate: "~20 min",
    status: "available",
    price: "Free",
    href: "/create/surprise-reveal-box",
    demo: true,
  },
  {
    id: "countdown-gift",
    name: "Countdown Szn",
    plainName: "Countdown Gift",
    emoji: "⏱️",
    category: "celebrations",
    theme: "Anticipation",
    inspiration: "An advent calendar on the kitchen wall",
    interaction: "One new door unlocks each day until the date arrives",
    blurb: "A door a day. They come back every morning until the day itself.",
    occasions: ["Wedding", "Birthday", "Christmas"],
    recipients: ["Partner", "Friend", "Family"],
    estimate: "~15 min",
    status: "available",
    price: "Free",
    href: "/create/countdown-gift",
    demo: true,
  },
  {
    id: "personalized-song",
    name: "Personalized Song",
    emoji: "🎵",
    category: "celebrations",
    theme: "Musical tribute",
    inspiration: "A vinyl record on a turntable",
    interaction: "The record spins while lyrics and memories surface in time",
    blurb: "A song written from your story, playing off a record that spins as they read.",
    occasions: ["Anniversary", "Birthday"],
    recipients: ["Partner", "Family"],
    estimate: "~5 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "personalized-ai-artwork",
    name: "AI Artwork",
    emoji: "🖼️",
    category: "celebrations",
    theme: "Artistic keepsake",
    inspiration: "A framed piece in a gallery, lit from above",
    interaction: "Their photo transforms into artwork as the frame is unveiled",
    blurb: "One photo, reimagined into something you couldn't have taken.",
    occasions: ["Just because", "Birthday"],
    recipients: ["Partner", "Friend"],
    estimate: "~5 min",
    status: "soon",
    price: null,
    href: "#",
  },

  /* --------------------------- family --------------------------- */
  {
    id: "mothers-day-letter",
    name: "Mom, You Ate",
    plainName: "Mother's Day Letter",
    emoji: "💝",
    category: "family",
    theme: "Gratitude",
    inspiration: "Good stationery, bought specially, written on slowly",
    interaction: "Watercolour flowers grow round the margins as she reads, one bloom per thank-you",
    blurb:
      "Said the way you'd actually say it to her, not the way a card would — with photos tucked between the paragraphs and your voice under the seal.",
    occasions: ["Mother's Day", "Her birthday", "Just because"],
    recipients: ["Mom", "Grandmother", "Whoever raised you"],
    estimate: "~25 min",
    status: "available",
    price: "Free",
    href: "/create/mothers-day-letter",
    demo: true,
  },
  {
    id: "baby-memory-book",
    name: "Baby Memory Book",
    emoji: "👶",
    category: "family",
    theme: "Growth",
    inspiration: "A baby album with the heights pencilled on the doorframe",
    interaction: "Milestones unfold along a timeline that visibly grows as you scroll",
    blurb: "First everything, gathered somewhere it won't get lost.",
    occasions: ["Baby shower", "Birthday"],
    recipients: ["Parents", "Family"],
    estimate: "~30 min",
    status: "soon",
    price: null,
    href: "#",
  },

  /* ------------------------- milestones ------------------------- */
  {
    id: "wedding-invite",
    name: "Wedding Invite",
    emoji: "👰",
    category: "milestones",
    theme: "Invitation, then memories",
    inspiration: "A luxury invitation suite, wax seal and all",
    interaction: "Collects RSVPs before the day, then becomes the album after it",
    blurb: "One link that invites them, then quietly turns into the album.",
    occasions: ["Wedding"],
    recipients: ["Everyone"],
    estimate: "~30 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "graduation-tribute",
    name: "Graduation Tribute",
    emoji: "🎓",
    category: "milestones",
    theme: "Achievement",
    inspiration: "A yearbook passed around for signatures",
    interaction: "Friends and family sign pages that fill up as more people add to it",
    blurb: "Everyone who got them here, signing the same book.",
    occasions: ["Graduation"],
    recipients: ["Friend", "Family", "Student"],
    estimate: "~20 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "memory-plant",
    name: "Plant",
    emoji: "🌼",
    category: "presence",
    theme: "Something growing while you're apart",
    inspiration: "A cutting somebody left on your windowsill that you have to keep alive",
    interaction:
      "The only one that changes between visits — it puts out a new bud each time a memory is unlocked, and remembers how far it got",
    blurb:
      "One plant, on their windowsill and yours. Every memory they open puts out another bud, so it's a little further along every time they come back.",
    occasions: ["Long distance", "Missing someone", "A long wait"],
    recipients: ["Partner", "Best friend", "Family"],
    estimate: "~25 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "build-a-memory-room",
    name: "Build-A-Memory Room",
    emoji: "🛋️",
    category: "keepsakes",
    theme: "A place you both know",
    inspiration: "A dolls' house of a room that actually existed",
    interaction: "You furnish the room, and every object in it opens into the memory attached to it",
    blurb:
      "Rebuild a room you both remember — the sofa, the kettle, the terrible lamp — and hide a memory inside each thing in it.",
    occasions: ["Moving out", "Anniversary", "Missing someone"],
    recipients: ["Partner", "Housemate", "Family"],
    estimate: "~35 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "reasons-i-love-you",
    name: "Reasons I Love You",
    emoji: "💕",
    category: "love",
    theme: "The specifics",
    inspiration: "A jar of folded paper slips, one pulled out at a time",
    interaction: "One reason at a time, and it refuses to show you the next until you've sat with this one",
    blurb:
      "Not a list they scroll past — one folded slip at a time, in your handwriting, for as many days as you wrote.",
    occasions: ["Valentine's Day", "Anniversary", "Just because"],
    recipients: ["Partner", "Best friend"],
    estimate: "~20 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "relationship-express",
    name: "Relationship Express",
    emoji: "🚆",
    category: "milestones",
    theme: "How far you've come",
    inspiration: "A railway line with named stations and a ticket in your pocket",
    interaction: "The train moves between stations, and each one is a chapter you can get off at",
    blurb:
      "Every station is somewhere you've been together — the first one, the hard one, the one you'd go back to.",
    occasions: ["Anniversary", "Wedding", "Long distance"],
    recipients: ["Partner"],
    estimate: "~30 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "thank-you-for-existing",
    name: "Thank You For Existing",
    emoji: "🙏",
    category: "presence",
    theme: "Said before it's too late",
    inspiration: "The speech nobody makes until a wedding or a funeral",
    interaction: "Written as if read aloud, one held pause at a time, with nothing to click through",
    blurb:
      "For the person who has no idea what they did. The things people usually wait far too long to say out loud.",
    occasions: ["Just because", "Birthday", "A hard year"],
    recipients: ["Best friend", "Family", "Anyone who held you up"],
    estimate: "~15 min",
    status: "soon",
    price: null,
    href: "#",
  },
  {
    id: "memory-time-capsule",
    name: "Memory Time Capsule",
    emoji: "⏳",
    category: "milestones",
    theme: "Future memories",
    inspiration: "A tin buried in the garden with a date on the lid",
    interaction: "Sealed shut until the chosen date, then it opens on its own",
    blurb: "Locked now. Opens itself on the day you picked, whenever that is.",
    occasions: ["Anniversary", "Milestone", "New baby"],
    recipients: ["Partner", "Family", "Future you"],
    estimate: "~15 min",
    status: "soon",
    price: null,
    href: "#",
  },

  /* ------------------------- adventures ------------------------- */
  {
    id: "travel-journal",
    name: "Travel Journal",
    emoji: "✈️",
    category: "adventures",
    theme: "Adventure story",
    inspiration: "A stamped passport and a diary full of loose tickets",
    interaction: "Routes draw across a map as pages, stubs and postcards stack up",
    blurb: "Everywhere you went, with the tickets still tucked in the pages.",
    occasions: ["Trip", "Anniversary", "Honeymoon"],
    recipients: ["Partner", "Friend", "Family"],
    estimate: "~30 min",
    status: "soon",
    price: null,
    href: "#",
  },

  /* -------------------------- presence -------------------------- */
  {
    id: "voice-memory",
    name: "Voice Memory",
    emoji: "🎙️",
    category: "presence",
    theme: "Presence",
    inspiration: "A cassette tape recorded for one person",
    interaction: "Your voice leads, and photos appear in time with what you're saying",
    blurb: "You narrate. The photos follow your voice, not their scroll.",
    occasions: ["Long distance", "Birthday", "Comfort"],
    recipients: ["Partner", "Family", "Friend"],
    estimate: "~15 min",
    status: "soon",
    price: null,
    href: "#",
  },

  /* -------------------------- keepsakes ------------------------- */
  {
    id: "digital-scrapbook",
    name: "Scrapbook Era",
    plainName: "Digital Scrapbook",
    emoji: "📖",
    category: "keepsakes",
    theme: "Handmade memories",
    inspiration: "A physical scrapbook, taped and glued by hand",
    interaction: "Pages turn with weight, and things are hidden in the pockets",
    blurb: "Photos taped in, notes in the margins, pages that actually turn.",
    occasions: ["Graduation", "Farewell", "Parents"],
    recipients: ["Parent", "Friend", "Colleague"],
    estimate: "~40 min",
    status: "available",
    price: "Free",
    href: "/create/digital-scrapbook",
    demo: true,
  },

  {
    id: "little-photobooth",
    name: "Photo Dump Booth",
    plainName: "The Little Photobooth",
    emoji: "📷",
    category: "keepsakes",
    theme: "A strip to keep",
    inspiration: "A coin-op photobooth at the end of the pier, and the strip you fight over afterwards",
    interaction: "They step into the booth, the camera counts down and flashes, and each photograph develops on its own before the strip is handed over",
    blurb:
      "Four or five photographs, developed one at a time in a little vintage booth — then printed as a strip they can download and keep.",
    occasions: ["Anniversary", "Birthday", "Just because", "Long distance"],
    recipients: ["Best friend", "Partner", "Family"],
    estimate: "~15 min",
    status: "available",
    price: "Free",
    href: "/create/little-photobooth",
    demo: true,
  },

  {
    id: "little-things-bouquet",
    name: "Lowkey Obsessed Bouquet",
    plainName: "The Little Things Bouquet",
    emoji: "💐",
    category: "keepsakes",
    theme: "Everything that reminds you of them",
    inspiration: "A hand-tied bouquet from the corner florist — if the florist also sold tiny teddy bears, toy cars and strawberries",
    interaction: "Tap each little thing to discover the message hidden inside",
    blurb:
      "Not just flowers. A little collection of everything that reminds you of them. Create a bouquet filled with flowers, tiny keepsakes and handwritten notes.",
    occasions: ["Just because", "Birthday", "Anniversary", "Thank you"],
    recipients: ["Best friend", "Partner", "Family", "Anyone"],
    estimate: "~15 min",
    status: "available",
    price: "Free",
    href: "/create/little-things-bouquet",
    demo: true,
  },

  /* -------------------------- horizon --------------------------- */
  {
    id: "star-map",
    name: "Star Map",
    emoji: "⭐",
    category: "horizon",
    theme: "Where it happened",
    inspiration: "The night sky above a specific place and date",
    interaction: "Each star is a memory, placed where in the world it happened",
    blurb: "A night sky where every star is somewhere you've been together.",
    occasions: ["Anniversary", "Wedding"],
    recipients: ["Partner"],
    estimate: "~20 min",
    status: "horizon",
    price: null,
    href: "#",
  },
  {
    id: "storybook",
    name: "Storybook",
    emoji: "🎬",
    category: "horizon",
    theme: "Your story, illustrated",
    inspiration: "An illustrated fairy tale read at bedtime",
    interaction: "Your memories become illustrated chapters with narration",
    blurb: "Your years together, retold as a fairy tale with pictures.",
    occasions: ["Anniversary", "Birthday"],
    recipients: ["Partner", "Child"],
    estimate: "~30 min",
    status: "horizon",
    price: null,
    href: "#",
  },
  {
    id: "memory-puzzle",
    name: "Core Memory Puzzle",
    plainName: "Memory Puzzle",
    emoji: "🧩",
    category: "keepsakes",
    theme: "Earn the reveal",
    inspiration: "A wooden jigsaw tipped onto the dining table",
    interaction: "Every quarter of the puzzle they finish unlocks another piece of the story",
    blurb:
      "They have to put it together before they can see it — and something unlocks at 25, 50 and 75 per cent on the way.",
    occasions: ["Birthday", "Anniversary", "Just because"],
    recipients: ["Friend", "Partner", "Child", "Family"],
    estimate: "~20 min",
    status: "available",
    price: "Free",
    href: "/create/memory-puzzle",
    demo: true,
  },
  {
    id: "treasure-hunt",
    name: "Side Quest",
    plainName: "Treasure Hunt",
    emoji: "🗝️",
    category: "adventures",
    theme: "The chase",
    inspiration: "A hand-drawn map with a route across it and an X at the end",
    interaction: "A route of stops on a map that draws itself, each one a different kind of clue",
    blurb:
      "Follow the map. Twelve kinds of clue, a memory pinned at every stop, and a chest at the end of it.",
    occasions: ["Birthday", "Proposal", "Anniversary", "Christmas"],
    recipients: ["Partner", "Friend", "Child", "Family"],
    estimate: "~30 min",
    status: "available",
    price: "Free",
    href: "/create/treasure-hunt",
    demo: true,
  },
  {
    id: "dear-future-me",
    name: "Dear Future Me",
    emoji: "🗝️",
    category: "horizon",
    theme: "A letter to yourself",
    inspiration: "A sealed envelope in a drawer with a date written on the front",
    interaction: "Addressed to you, and genuinely will not open until the year you chose",
    blurb:
      "The only Kindloop you send to yourself. Sealed now, opened by whoever you turn out to be.",
    occasions: ["New year", "A big decision", "Starting over"],
    recipients: ["Yourself"],
    estimate: "~20 min",
    status: "horizon",
    price: null,
    href: "#",
  },
  {
    id: "secret-vault",
    name: "Secret Vault",
    emoji: "🔐",
    category: "horizon",
    theme: "Kept between two people",
    inspiration: "A locked tin only the two of you know the combination to",
    interaction: "Every drawer needs an answer only they could know, and wrong answers cost nothing",
    blurb:
      "Things meant for one person, behind questions only that person can answer. No passwords to send separately.",
    occasions: ["Anniversary", "Long distance", "An inside joke"],
    recipients: ["Partner", "Best friend"],
    estimate: "~30 min",
    status: "horizon",
    price: null,
    href: "#",
  },
  {
    id: "my-red-flags",
    name: "My Red Flags (I'm Healing)",
    plainName: "Red Flags Notebook",
    emoji: "🚩",
    category: "love",
    theme: "Owning it, cheerfully",
    inspiration: "The honest list you'd read out at your own roast",
    interaction: "Every flag arrives with the work underneath it — a checklist half ticked, and a plant that grows as they read",
    blurb:
      "A notebook of the habits you're actually working on. Not an apology, and it never asks to be forgiven — it just shows the work.",
    occasions: ["Making it up to someone", "A new relationship", "Just because"],
    recipients: ["Partner", "Best friend"],
    estimate: "~25 min",
    status: "available",
    price: "Free",
    href: "/create/my-red-flags",
    demo: true,
  },
  {
    id: "family-legacy",
    name: "Family Legacy",
    emoji: "👨‍👩‍👧",
    category: "horizon",
    theme: "What gets passed down",
    inspiration: "A family tree drawn in the front of a bible",
    interaction: "An interactive tree holding stories, recipes and recorded voices",
    blurb: "The stories, the recipes, and the voices — kept where they won't be lost.",
    occasions: ["Reunion", "Milestone", "Remembrance"],
    recipients: ["Family"],
    estimate: "~45 min",
    status: "horizon",
    price: null,
    href: "#",
  },
  {
    id: "pet-tribute",
    name: "Pet Tribute",
    emoji: "🐾",
    category: "horizon",
    theme: "A good one",
    inspiration: "A collar and a photo kept on the shelf",
    interaction: "Their whole life laid out in milestones, paw prints and favourite spots",
    blurb: "For the one who met you at the door every single time.",
    occasions: ["Remembrance", "Adoption day"],
    recipients: ["Family", "Partner", "Yourself"],
    estimate: "~20 min",
    status: "horizon",
    price: null,
    href: "#",
  },
  {
    id: "memorial-garden",
    name: "Memorial Garden",
    emoji: "🕊️",
    category: "horizon",
    theme: "Somewhere to sit with it",
    inspiration: "A quiet garden with a bench and a candle",
    interaction: "Visitors light a candle, leave flowers, and add their own memory",
    blurb: "A quiet place anyone who loved them can visit and add to.",
    occasions: ["Remembrance"],
    recipients: ["Family", "Friends"],
    estimate: "~25 min",
    status: "horizon",
    price: null,
    href: "#",
  },
];

/**
 * The experiences we lead with, in this order. Everywhere a list of experiences
 * is shown — the gallery's default sort, the demo room, the footer, the sign-in
 * showcase — these come first; everything else follows in its usual order.
 */
export const FEATURED_ORDER = [
  "little-photobooth",
  "treasure-hunt",
  "birthday-card",
  "memory-puzzle",
  "countdown-gift",
] as const;

/** Featured experiences first (in `FEATURED_ORDER`), then the rest unchanged. */
export function featuredFirst<T extends { id: string }>(list: T[]): T[] {
  const rank = (id: string) => {
    const i = (FEATURED_ORDER as readonly string[]).indexOf(id);
    return i === -1 ? FEATURED_ORDER.length : i;
  };
  /* Array#sort is stable, so the non-featured keep their relative order. */
  return [...list].sort((a, b) => rank(a.id) - rank(b.id));
}

/** The plain name for an experience, if it has one. */
export function plainNameFor(id: string): string | undefined {
  return TEMPLATE_CATALOG.find((t) => t.id === id)?.plainName;
}

export function uniqueOccasions(): string[] {
  return Array.from(new Set(TEMPLATE_CATALOG.flatMap((t) => t.occasions))).sort();
}

export function uniqueRecipients(): string[] {
  return Array.from(new Set(TEMPLATE_CATALOG.flatMap((t) => t.recipients))).sort();
}
