import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getTemplate } from "@/lib/templates/registry";
import { TemplateFonts } from "@/app/TemplateFonts";
import { normalizeSlug } from "@/lib/slug";

export default async function GiftViewPage(props: PageProps<"/g/[slug]">) {
  const { slug } = await props.params;

  const gift = await prisma.gift.findUnique({ where: { slug } });
  if (!gift) {
    /* Not the gift's current link. It may be one it used to have, or a chosen
       link typed from memory ("Gift-For-Nikita", or with spaces). Either way the
       visitor lands on the one canonical address. */
    const current = await currentSlugFor(slug);
    if (current && current !== slug) redirect(`/g/${current}`);
    notFound();
  }

  /* A Personalized Website is a site, not a gift you open, and it has its own address
     with its own paywall. One slug, one canonical URL. */
  if (gift.template === "personalized-website") redirect(`/website/${slug}`);

  const def = getTemplate(gift.template);
  if (!def) notFound();

  /* Gated on the template as it is priced today, not on the flag stored when the
     gift was made — so a template that becomes free unlocks its old drafts too. */
  if (def.isPaid && !gift.unlocked) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-zinc-50 px-6 py-24 text-center dark:bg-black">
        <h1 className="text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
          This gift isn&apos;t ready yet
        </h1>
        <p className="max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
          The sender hasn&apos;t finished unlocking this gift. Check back
          soon.
        </p>
      </div>
    );
  }

  const parsed = def.contentSchema.safeParse(JSON.parse(gift.content));
  const content = parsed.success ? parsed.data : def.emptyContent;

  // Full bleed: each template owns its own atmosphere, so nothing is wrapped
  // in shared chrome that would leak one template's look into another's.
  return (
    <TemplateFonts>
      <def.View content={content} />
    </TemplateFonts>
  );
}

/**
 * The gift's current link, from whatever was in the address bar: an old link it
 * was renamed from, or a typed variant of either. Exact matches first, because
 * generated links are mixed-case.
 */
async function currentSlugFor(requested: string): Promise<string | null> {
  let typed = requested;
  try {
    typed = decodeURIComponent(requested);
  } catch {}
  const candidates = [...new Set([requested, normalizeSlug(typed)])].filter(Boolean);

  for (const candidate of candidates) {
    const alias = await prisma.giftSlugAlias.findUnique({
      where: { slug: candidate },
      select: { gift: { select: { slug: true } } },
    });
    if (alias) return alias.gift.slug;

    if (candidate !== requested) {
      const live = await prisma.gift.findUnique({ where: { slug: candidate }, select: { slug: true } });
      if (live) return live.slug;
    }
  }
  return null;
}
