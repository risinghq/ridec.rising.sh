/** Takes what a group sends and hands it to the editor, where RIdeC reviews it. */
import { Incomplete, readRequest, TRAP, type GroupRequest } from "./request";

export type Desk = {
  /** The editor. It answers false when it does not know the group, the kind or a subject. */
  EDITOR: { receive(request: GroupRequest): Promise<boolean> };
  /** Counts what each address sends. */
  SENDERS: { limit(sender: { key: string }): Promise<{ success: boolean }> };
};

const THANKS = "/grupos/gracias/";

/** Several times what the longest answers take. */
const MOST_BYTES = 64_000;

const NOT_SAVED =
  "No pudimos guardar tu pedido. Inténtalo otra vez en unos minutos o escríbenos a ridecperu@gmail.com.";

export async function receive(request: Request, desk: Desk): Promise<Response> {
  if (Number(request.headers.get("Content-Length") ?? Infinity) > MOST_BYTES)
    return problem(413, "El pedido es demasiado largo. Acórtalo.");

  const sender = request.headers.get("CF-Connecting-IP") ?? "";
  const { success } = await desk.SENDERS.limit({ key: sender });
  if (!success) return problem(429, "Recibimos varios pedidos seguidos. Espera un minuto.");

  try {
    const form = await request.formData();
    if (form.get(TRAP)) return thanks(request);

    const isSaved = await desk.EDITOR.receive(readRequest(form));
    return isSaved ? thanks(request) : problem(400, NOT_SAVED);
  } catch (error) {
    if (error instanceof Incomplete) return problem(400, error.message);

    console.error("A request was not saved", error);
    return problem(502, NOT_SAVED);
  }
}

function thanks(request: Request): Response {
  return Response.redirect(new URL(THANKS, request.url).href, 303);
}

function problem(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
