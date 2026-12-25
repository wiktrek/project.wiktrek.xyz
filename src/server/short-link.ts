import { eq, sql } from "drizzle-orm";
import { after } from "next/server";
import { z } from "zod";
import type { db } from "~/server/db";
import { shortLink } from "~/server/db/schema";

export const slugSchema = z
  .string()
  .min(1)
  .max(191)
  .regex(/^[a-zA-Z0-9_-]+$/);

export function recordClickAfterResponse(database: typeof db, id: number) {
  after(async () => {
    await database
      .update(shortLink)
      .set({
        clickCount: sql`${shortLink.clickCount} + 1`,
        lastClickedAt: new Date(),
      })
      .where(eq(shortLink.id, id));
  });
}
