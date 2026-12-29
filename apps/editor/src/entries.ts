/** Reads the entries people published and tidies their fields. */
import { getEmDashCollection, getEmDashReferences } from "emdash";

/** A picture chosen in the editor. */
export type Media = {
  src?: string;
  alt?: string;
  meta?: { storageKey?: string };
};

/** Published entries, in the order they were written. */
export async function entriesOf<Data>(collection: string) {
  const { entries, error } = await getEmDashCollection<string, Data>(collection, {
    status: "published",
    orderBy: { created_at: "asc" },
  });
  if (error) throw error;

  return entries;
}

/** The published entries that a field points to, in order. */
export async function referenced<Data>(collection: string, id: string, field: string) {
  const { entries, error } = await getEmDashReferences<Data>(collection, id, field, { limit: 100 });
  if (error) throw error;

  return entries;
}

/** Leaves out the fields nobody filled in. */
export function filled<Fields extends object>(fields: Fields): Fields {
  const kept = Object.entries(fields).filter(([, value]) => value != null && value !== "");
  return Object.fromEntries(kept) as Fields;
}

/** The address of a picture in the editor, if one was chosen. */
export function addressOf(media: Media | undefined): string | undefined {
  const address = media?.src ?? media?.meta?.storageKey;
  if (!address) return undefined;

  return address.includes("/") ? address : `/_emdash/api/media/file/${address}`;
}
