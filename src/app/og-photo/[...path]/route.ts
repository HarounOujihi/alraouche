import sharp from "sharp";
import { mediaUrl } from "@/lib/media";

/**
 * JPEG copy of a catalogue photo for link previews (`ogPhoto`): the bucket holds WebP, which
 * WhatsApp, LinkedIn and some messengers do not show. `/og-photo/<org>/<file>.webp.jpg`.
 * Only this restaurant's folder is served; the CDN keeps each answer for a month.
 */
export async function GET(_request: Request, ctx: RouteContext<"/og-photo/[...path]">) {
  const { path } = await ctx.params;
  const media = path.join("/").replace(/\.jpg$/, "");
  if (!media.startsWith(`${process.env.ORG_ID}/`) || media.includes("..")) {
    return new Response("Not found", { status: 404 });
  }
  const source = await fetch(mediaUrl(media)!, { cache: "no-store" });
  if (!source.ok) return new Response("Not found", { status: 404 });
  const jpeg = await sharp(Buffer.from(await source.arrayBuffer()))
    .resize(640, 640, { fit: "cover" })
    .jpeg({ quality: 80, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400",
    },
  });
}
