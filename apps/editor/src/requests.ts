/** Keeps what groups send from the site as drafts, until someone of RIdeC reviews them. */
import { WorkerEntrypoint } from "cloudflare:workers";
import { withEmDashRuntime, type EmDashRuntime } from "emdash/middleware";
import type { Correction, GroupRequest, Joining, NewGroup } from "../../site/src/requests/request";

type Draft = { data: Record<string, unknown>; references?: Record<string, string[]> };

/** Only the site's Worker can call it, through its binding. It has no address on the web. */
export class Requests extends WorkerEntrypoint {
  /** False when the request names a group, a kind or a subject that the editor does not have. */
  async receive(request: GroupRequest): Promise<boolean> {
    return withEmDashRuntime((editor) =>
      request.wants === "sumar" ? keepGroup(editor, request) : keepCorrection(editor, request),
    );
  }
}

/** The page is ready to publish, and the address of who wrote it stays out of it. */
async function keepGroup(editor: EmDashRuntime, { group, contact }: Joining): Promise<boolean> {
  const id = await keep(editor, "groups", { data: groupFields(group) });
  if (!id) return false;

  let isKept = false;
  try {
    const request = await keep(editor, "requests", {
      data: { title: `Sumar: ${group.name}`, contact },
      references: { group: [id] },
    });
    isKept = request !== undefined;
    return isKept;
  } finally {
    // Alone, the group's draft does not say who sent it, and sending again would repeat it.
    if (!isKept) await discard(editor, "groups", id);
  }
}

async function keepCorrection(
  editor: EmDashRuntime,
  { slug, message, contact }: Correction,
): Promise<boolean> {
  const found = await editor.handleContentGet("groups", slug);
  if (!found.success) return false;

  const { id, data } = found.data.item;
  const request = await keep(editor, "requests", {
    data: { title: `Corregir: ${data.name}`, message, contact },
    references: { group: [id] },
  });
  return request !== undefined;
}

async function keep(
  editor: EmDashRuntime,
  collection: string,
  draft: Draft,
): Promise<string | undefined> {
  const result = await editor.handleContentCreate(collection, { ...draft, status: "draft" });
  if (result.success) return result.data.item.id;

  if (result.error.code === "VALIDATION_ERROR") return undefined;
  throw new Error(`${collection}: ${result.error.message}`);
}

/** The editor only deletes for good what is already in its trash. */
async function discard(editor: EmDashRuntime, collection: string, id: string): Promise<void> {
  const trashed = await editor.handleContentDelete(collection, id);
  const deleted = trashed.success && (await editor.handleContentPermanentDelete(collection, id));

  if (!deleted || !deleted.success) console.error(`${collection}: the draft ${id} was not deleted`);
}

function groupFields(group: NewGroup): Record<string, unknown> {
  return {
    name: group.name,
    kind: group.kind,
    university: group.university,
    city: group.city,
    subjects: group.subjects,
    about: group.about,
    how_to_join: group.join,
    channels: group.channels,
    as_of: new Date().toISOString().slice(0, "2026-12".length),
    checked_by: "grupo",
  };
}
