"use server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getTemplate } from "@/lib/templates/registry";
import { unlockedTemplates, type SectionEntitlement } from "@/lib/entitlements";
import { personalizedWebsiteContentSchema } from "@/lib/templates/personalized-website/schema";
import { fitToSchema } from "@/lib/fitToSchema";
import { normalizeSlug, slugProblem, SLUG_MAX } from "@/lib/slug";

/* Uploads deliberately live in /api/upload instead of here: a Server Action
   request body is capped at 1 MB, which photographs routinely exceed. */

async function requireOwnedGift(giftId: string) {
  const user = await requireUser();
  if (!user) throw new Error("Unauthorized");

  const gift = await prisma.gift.findUnique({ where: { id: giftId } });
  if (!gift || gift.ownerId !== user.id) {
    throw new Error("Forbidden");
  }
  return gift;
}

export interface SaveResult {
  /** Paid sections of a Personalized Website that have not been bought yet. */
  owed: SectionEntitlement[];
  /** Fields that ran past their limit and were shortened to fit (dotted paths). */
  trimmed: string[];
  /** What was actually stored — differs from what was sent only when trimmed. */
  content: unknown;
}

/**
 * Save the draft, then say what is still owed.
 *
 * The save always goes through, even with unpaid sections in it. Refusing would
 * mean somebody loses an afternoon's writing because they have not paid yet, and
 * a draft is theirs regardless. What payment actually gates is the public page:
 * `/website/[slug]` will not serve a website with anything owing on it, and the
 * `owed` list here is what the editor uses to say so plainly.
 */
export async function savePersonalization(
  giftId: string,
  content: unknown
): Promise<SaveResult> {
  const gift = await requireOwnedGift(giftId);

  const def = getTemplate(gift.template);
  if (!def) throw new Error("Unknown template");

  /* Over-long fields are shortened rather than refused — see fitToSchema. */
  const parsed = fitToSchema(def.contentSchema, content);
  if (!parsed.success) {
    throw new Error(`Invalid content: ${parsed.error.message}`);
  }

  let toStore: unknown = parsed.data;
  let owed: SectionEntitlement[] = [];

  if (gift.template === "personalized-website") {
    /*
     * The `locked` flags are rewritten from the order rows on the way in.
     *
     * The editor sets them optimistically as a rendering hint, and this is
     * content the owner can post arbitrarily — so whatever arrives is discarded
     * and recomputed here. It is also what makes a section stop looking locked
     * after it is paid for, without the client having to be told.
     */
    const website = personalizedWebsiteContentSchema.parse(parsed.data);
    const bought = await unlockedTemplates(gift.id);

    const sections = website.sections.map((section) => {
      const sectionDef = getTemplate(section.type);
      const paid = Boolean(sectionDef?.isPaid);
      const locked = paid && !bought.has(section.type);
      if (locked) {
        owed.push({
          templateId: section.type,
          paid: true,
          unlocked: false,
          priceCents: sectionDef?.priceCents ?? 0,
        });
      }
      return { ...section, locked };
    });

    /* One entry per template, not per section — two Love Letters are one purchase. */
    owed = owed.filter((o, i) => owed.findIndex((x) => x.templateId === o.templateId) === i);
    toStore = { ...website, sections };
  }

  await prisma.gift.update({
    where: { id: giftId },
    data: { content: JSON.stringify(toStore) },
  });

  return { owed, trimmed: parsed.trimmed, content: toStore };
}

export type RenameResult =
  | { ok: true; slug: string }
  | { ok: false; message: string; suggestions: string[] };

/**
 * Taken means another gift has it now — or had it once. Old links stay reserved
 * for the gift they belonged to, so a link already sent around can never start
 * opening somebody else's gift.
 */
async function slugTaken(slug: string, exceptGiftId: string): Promise<boolean> {
  const [live, alias] = await Promise.all([
    prisma.gift.findUnique({ where: { slug }, select: { id: true } }),
    prisma.giftSlugAlias.findUnique({ where: { slug }, select: { giftId: true } }),
  ]);
  return Boolean((live && live.id !== exceptGiftId) || (alias && alias.giftId !== exceptGiftId));
}

/** A few nearby links that are actually free, so "taken" comes with a way forward. */
async function freeAlternatives(slug: string, giftId: string): Promise<string[]> {
  const base = slug.slice(0, SLUG_MAX - 5).replace(/-+$/, "");
  const candidates = [`${base}-2`, `${base}-${new Date().getFullYear()}`, `${base}-xo`, `${base}-3`, `${base}-love`];
  const free: string[] = [];
  for (const c of candidates) {
    if (!(await slugTaken(c, giftId))) free.push(c);
    if (free.length === 2) break;
  }
  return free;
}

/**
 * Give a gift a link of the sender's own choosing — "gift-for-nikita",
 * "nikitas-surprise", anything.
 *
 * The input is normalized here as well as in the browser (the browser only
 * previews it; this is the one that counts), and uniqueness is settled by the
 * database's unique index, so two people racing for the same link can't both get
 * it — the loser is told it is taken, same as if they had been slower.
 */
export async function renameGiftLink(giftId: string, desired: string): Promise<RenameResult> {
  const gift = await requireOwnedGift(giftId);
  const slug = normalizeSlug(desired);

  const problem = slugProblem(slug);
  if (problem) return { ok: false, message: problem, suggestions: [] };
  if (slug === gift.slug) return { ok: true, slug };

  const taken = {
    ok: false as const,
    message: `kindloop/g/${slug} is already someone else's link. Try adding or removing a word, or a number, to make it yours.`,
  };

  if (await slugTaken(slug, gift.id)) {
    return { ...taken, suggestions: await freeAlternatives(slug, gift.id) };
  }

  try {
    /*
     * One transaction, so there is never a moment where neither link works:
     *   - if this is one of the gift's own old links, it stops being an alias;
     *   - the gift takes the new link;
     *   - the link it had until now becomes an alias that redirects here.
     */
    await prisma.$transaction([
      prisma.giftSlugAlias.deleteMany({ where: { slug, giftId: gift.id } }),
      prisma.gift.update({ where: { id: gift.id }, data: { slug } }),
      prisma.giftSlugAlias.create({ data: { slug: gift.slug, giftId: gift.id } }),
    ]);
  } catch (error) {
    /* P2002: somebody claimed it between the check and the write (the gift's
       unique slug, or the alias table's primary key). */
    if ((error as { code?: string })?.code === "P2002") {
      return { ...taken, suggestions: await freeAlternatives(slug, gift.id) };
    }
    throw error;
  }
  return { ok: true, slug };
}
