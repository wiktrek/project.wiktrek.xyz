import { eq } from "drizzle-orm";
import { db } from "~/server/db";
import { shortLink } from "~/server/db/schema";
import { recordClickAfterResponse, slugSchema } from "~/server/short-link";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!slugSchema.safeParse(slug).success)
    return new Response("Slug not found", { status: 404 });

  const link = await db.query.shortLink.findFirst({
    columns: { id: true, url: true },
    where: eq(shortLink.slug, slug),
  });
  if (!link?.url) return new Response("Slug not found", { status: 404 });

  let url: URL;
  try {
    url = new URL(link.url);
  } catch {
    return new Response("Invalid redirect URL", { status: 400 });
  }
  if (url.protocol !== "http:" && url.protocol !== "https:")
    return new Response("Invalid redirect URL", { status: 400 });

  if (request.method === "GET") recordClickAfterResponse(db, link.id);
  return new Response(null, {
    status: 307,
    headers: { Location: url.href, "Cache-Control": "no-store" },
  });
}
