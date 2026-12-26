import { getDictionary } from "@/i18n/dictionary";
import { getArticles, getBlogPosts, getCategories, getDeliveryArticle, getRestaurant } from "@/lib/data/repository";
import { groupHours } from "@/lib/hours";
import { lp, SITE_URL } from "@/lib/paths";
import { formatPrice } from "@/lib/pricing";

export const dynamic = "force-static";

/**
 * `/llms.txt` (llmstxt.org): a plain-markdown brief for AI assistants and
 * answer engines — who we are, where, when, how to order, and the full menu.
 */
export async function GET() {
  const [info, delivery, categories, articles, posts] = await Promise.all([
    getRestaurant(),
    getDeliveryArticle(),
    getCategories("en"),
    getArticles("en"),
    getBlogPosts("en"),
  ]);
  const days = getDictionary("en").common.days;
  const url = (path: string) => `${SITE_URL}${path}`;
  const price = (n: number) => formatPrice(n, "en");

  const lines: string[] = [
    "# Al Raouche (الروشة)",
    "",
    `> Lebanese restaurant in Sousse, Tunisia: mezze, man'oushe, shawarma, falafel and charcoal grills. Order online for delivery in Sousse, cash on delivery. Website in French, English and Arabic.`,
    "",
    "## Key facts",
    "",
    `- Name: Al Raouche (Arabic: الروشة), named after Raouché, Beirut's seaside district and its Pigeon Rocks`,
    `- Cuisine: Lebanese (mezze, man'oushe flatbreads, shawarma, falafel, grills), plus pizzas, hot and cold drinks`,
    `- Address: ${info.addressLine}, Tunisia`,
    `- Approximate coordinates: ${info.latitude}, ${info.longitude}`,
    `- Phone: ${info.phoneDisplay} (international ${info.phone})`,
    `- Opening hours (indicative): ${groupHours(info.hours)
      .map((g) => `${g.from === g.to ? days[g.from] : `${days[g.from]}–${days[g.to]}`} ${g.isClosed ? "closed" : `${g.openTime}–${g.closeTime}`}`)
      .join("; ")}`,
    `- Ordering: online on the website, delivery within Sousse`,
    `- Payment: cash on delivery only (no online payment)`,
    `- Delivery fee: ${price(delivery.price)} per order`,
    `- Currency: Tunisian dinar (TND)`,
    "",
    "## Pages",
    "",
    `- [Home](${url(lp("en"))}) · [Accueil](${url(lp("fr"))}) · [الرئيسية](${url(lp("ar"))})`,
    `- [Menu](${url(lp("en", "/menu"))}): every dish with prices`,
    `- [Deals](${url(lp("en", "/promotions"))}): current discounts`,
    `- [Our story](${url(lp("en", "/story"))})`,
    `- [Find us](${url(lp("en", "/contact"))}): map, hours, delivery`,
    `- [Journal](${url(lp("en", "/blog"))}): Lebanese food stories and recipes`,
    "",
    "## Menu (prices in TND)",
  ];

  for (const c of categories) {
    lines.push("", `### ${c.name}`, "");
    for (const a of articles.filter((x) => x.categoryId === c.id)) {
      const deal = a.discount ? ` (deal: ${price(a.finalPrice)} instead of ${price(a.price)})` : "";
      lines.push(
        `- [${a.name}](${url(lp("en", `/menu/${a.slug}`))}) — ${a.names.fr} — ${a.names.ar}: ${price(a.price)}${deal}. ${a.description}`,
      );
    }
  }

  lines.push("", "## Journal", "");
  for (const p of posts) lines.push(`- [${p.title}](${url(lp("en", `/blog/${p.slug}`))}): ${p.excerpt}`);
  lines.push("");

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
