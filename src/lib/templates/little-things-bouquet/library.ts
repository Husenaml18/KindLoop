import type { ColourId } from "./theme";

/**
 * Everything that can go in the bouquet.
 *
 * Data only — the drawings live in `art.tsx`, keyed by the same ids — so the
 * schema can validate against this list on the server, and adding an object is
 * one entry here plus one drawing there. Nothing in the builder or the
 * arrangement needs to change.
 *
 * `mount` is how it is held in a real bouquet: flowers on their own stems, small
 * things wired onto florist's picks, and the bigger keepsakes simply sat in the
 * front of the wrap. `zone` is where an arranger would put it first.
 */

export type CategoryId = "flowers" | "companions" | "objects" | "sweet" | "memories";
export type Mount = "stem" | "pick" | "sit";
export type Zone = "back" | "middle" | "front" | "accent";

export interface LibraryItem {
  id: string;
  label: string;
  category: CategoryId;
  mount: Mount;
  zone: Zone;
  /** Drawn size in bouquet units (the canvas is 400 wide). */
  size: number;
  /** Colours it comes in; the first is its default. Empty = one fixed look. */
  colours: readonly ColourId[];
  /** A note the editor suggests, so an empty box is never the starting point. */
  idea: string;
  /** Takes a few letters (the initials tag). */
  initials?: boolean;
}

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "flowers", label: "Flowers" },
  { id: "companions", label: "Little companions" },
  { id: "objects", label: "Little objects" },
  { id: "sweet", label: "Sweet things" },
  { id: "memories", label: "Memories" },
];

const FLOWER = ["burgundy", "rose", "blush", "butter", "ivory", "coral", "lilac", "peach"] as const;

export const LIBRARY = [
  /* ---------- flowers ---------- */
  { id: "tulip", label: "Tulip", category: "flowers", mount: "stem", zone: "back", size: 62, colours: ["burgundy", "butter", "rose", "coral", "ivory", "lilac"], idea: "Because you make ordinary days beautiful." },
  { id: "rose", label: "Rose", category: "flowers", mount: "stem", zone: "back", size: 66, colours: ["burgundy", "rose", "blush", "ivory", "coral", "butter"], idea: "For every time you were kinder than you had to be." },
  { id: "sunflower", label: "Sunflower", category: "flowers", mount: "stem", zone: "back", size: 82, colours: [], idea: "You turn towards the light. It's catching." },
  { id: "daisy", label: "Daisy", category: "flowers", mount: "stem", zone: "back", size: 58, colours: ["ivory", "butter", "blush"], idea: "Simple, cheerful, impossible not to smile at. Sound familiar?" },
  { id: "lily", label: "Lily", category: "flowers", mount: "stem", zone: "back", size: 74, colours: ["ivory", "blush", "peach", "butter"], idea: "For the way you make a room feel calmer." },
  { id: "lavender", label: "Lavender", category: "flowers", mount: "stem", zone: "back", size: 70, colours: ["lilac"], idea: "For the nights you can't switch off. Breathe." },
  { id: "babys-breath", label: "Baby's breath", category: "flowers", mount: "stem", zone: "back", size: 72, colours: [], idea: "The little things. Always the little things." },
  { id: "cherry-blossom", label: "Cherry blossom", category: "flowers", mount: "stem", zone: "back", size: 64, colours: ["blush", "rose", "ivory"], idea: "For every spring we still get to have." },
  { id: "carnation", label: "Carnation", category: "flowers", mount: "stem", zone: "back", size: 62, colours: [...FLOWER], idea: "Old-fashioned and still the best. Like you." },
  { id: "wildflower", label: "Wildflower", category: "flowers", mount: "stem", zone: "back", size: 60, colours: ["sky", "lilac", "coral", "butter"], idea: "For growing exactly where you weren't supposed to." },

  /* ---------- little companions ---------- */
  { id: "teddy", label: "Teddy bear", category: "companions", mount: "sit", zone: "front", size: 82, colours: [], idea: "For emergency hugs whenever required." },
  { id: "bunny", label: "Bunny", category: "companions", mount: "sit", zone: "front", size: 70, colours: [], idea: "For hopping straight back up, every time." },
  { id: "cat", label: "Cat", category: "companions", mount: "sit", zone: "front", size: 70, colours: [], idea: "Independent, a bit judgemental, secretly soft. No comment." },
  { id: "duck", label: "Tiny duck", category: "companions", mount: "pick", zone: "middle", size: 54, colours: [], idea: "For staying calm on top while paddling like mad underneath." },
  { id: "puppy", label: "Little puppy", category: "companions", mount: "sit", zone: "front", size: 74, colours: [], idea: "For being this excited to see me. Every time." },
  { id: "plush-rabbit", label: "Stuffed rabbit", category: "companions", mount: "sit", zone: "front", size: 80, colours: [], idea: "Slightly loved to bits. The best things are." },

  /* ---------- little objects ---------- */
  { id: "car", label: "Miniature car", category: "objects", mount: "pick", zone: "middle", size: 64, colours: ["sky", "butter", "burgundy", "sage"], idea: "For all the random drives we still have to take." },
  { id: "coffee", label: "Coffee cup", category: "objects", mount: "pick", zone: "middle", size: 54, colours: [], idea: "For all our unnecessary coffee breaks." },
  { id: "book", label: "Book", category: "objects", mount: "pick", zone: "middle", size: 54, colours: ["burgundy", "sage", "sky", "butter"], idea: "For the chapter we're writing." },
  { id: "camera", label: "Camera", category: "objects", mount: "pick", zone: "middle", size: 56, colours: [], idea: "For every photo you said to delete. I kept them." },
  { id: "music-note", label: "Music note", category: "objects", mount: "pick", zone: "accent", size: 44, colours: [], idea: "For the song that's always ours." },
  { id: "house", label: "Tiny house", category: "objects", mount: "pick", zone: "middle", size: 56, colours: ["butter", "blush", "sage", "sky"], idea: "Home is wherever you've left your shoes in the hall." },
  { id: "gift-box", label: "Gift box", category: "objects", mount: "pick", zone: "middle", size: 52, colours: ["burgundy", "sage", "butter", "sky"], idea: "A present inside a present. You're worth the extra wrapping." },
  { id: "heart-charm", label: "Heart charm", category: "objects", mount: "pick", zone: "accent", size: 42, colours: ["burgundy", "rose", "butter"], idea: "This one's just a heart. No metaphor required." },
  { id: "star", label: "Star", category: "objects", mount: "pick", zone: "accent", size: 44, colours: ["butter"], idea: "For being the brightest thing in a long night." },
  { id: "moon", label: "Moon", category: "objects", mount: "pick", zone: "accent", size: 44, colours: ["butter", "ivory"], idea: "For all the late-night talks." },
  { id: "butterfly", label: "Butterfly", category: "objects", mount: "pick", zone: "accent", size: 54, colours: ["sky", "butter", "coral", "lilac"], idea: "For how much you've grown this year." },

  /* ---------- sweet things ---------- */
  { id: "strawberry", label: "Strawberry", category: "sweet", mount: "pick", zone: "middle", size: 44, colours: [], idea: "Because you're my favourite little distraction." },
  { id: "cherry", label: "Cherries", category: "sweet", mount: "pick", zone: "middle", size: 46, colours: [], idea: "Two of us. Joined at the stalk." },
  { id: "peach", label: "Peach", category: "sweet", mount: "pick", zone: "middle", size: 48, colours: [], idea: "You're a peach. Annoyingly true." },
  { id: "cupcake", label: "Cupcake", category: "sweet", mount: "pick", zone: "middle", size: 52, colours: ["blush", "butter", "lilac", "sage"], idea: "For every celebration, even the tiny ones." },
  { id: "chocolate", label: "Chocolate", category: "sweet", mount: "pick", zone: "middle", size: 52, colours: [], idea: "I'd share it with you. That's how you know." },
  { id: "candy", label: "Sweet", category: "sweet", mount: "pick", zone: "accent", size: 46, colours: ["rose", "butter", "sky", "sage"], idea: "A little treat, for no reason at all." },
  { id: "cake", label: "Little cake", category: "sweet", mount: "pick", zone: "middle", size: 58, colours: ["blush", "butter", "ivory"], idea: "Make a wish. I already made mine." },

  /* ---------- memories ---------- */
  { id: "polaroid", label: "Polaroid", category: "memories", mount: "pick", zone: "front", size: 58, colours: [], idea: "That evening. You know the one." },
  { id: "envelope", label: "Tiny envelope", category: "memories", mount: "pick", zone: "front", size: 54, colours: ["ivory", "blush", "butter"], idea: "Open this one when you need reminding." },
  { id: "letter", label: "Folded letter", category: "memories", mount: "pick", zone: "front", size: 52, colours: [], idea: "Everything I'm bad at saying out loud." },
  { id: "ticket", label: "Memory ticket", category: "memories", mount: "pick", zone: "front", size: 58, colours: ["butter", "rose", "sky"], idea: "Admit one. Valid forever." },
  { id: "photo-card", label: "Photo card", category: "memories", mount: "pick", zone: "front", size: 56, colours: [], idea: "Proof that we were there." },
  { id: "initials-tag", label: "Initials tag", category: "memories", mount: "pick", zone: "front", size: 50, colours: ["butter", "ivory", "rose"], idea: "Ours.", initials: true },
] as const satisfies readonly LibraryItem[];

export type ObjectId = (typeof LIBRARY)[number]["id"];

export const OBJECT_IDS = LIBRARY.map((i) => i.id) as unknown as readonly [ObjectId, ...ObjectId[]];

const BY_ID = new Map<string, LibraryItem>(LIBRARY.map((i) => [i.id, i]));

export function libraryItem(id: string): LibraryItem | undefined {
  return BY_ID.get(id);
}

/** The colour to draw with: the chosen one if this object supports it, else its default. */
export function colourFor(item: LibraryItem, chosen: string): ColourId | null {
  if (item.colours.length === 0) return null;
  return (item.colours as readonly string[]).includes(chosen) ? (chosen as ColourId) : item.colours[0];
}
