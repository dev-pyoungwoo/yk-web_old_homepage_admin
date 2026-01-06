import { z } from "zod";

export const ZPage = z.object({
  head: z.array(z.string()).default([]),
  body: z.array(z.string()).default([]),
});
export type PageDoc = z.infer<typeof ZPage>;

export type Issue = { level: "error" | "warn" | "info"; message: string };
export type TagSavePayload = { head: string[]; body: string[] };
