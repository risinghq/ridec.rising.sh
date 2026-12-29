import type { Channel, Kind } from "../data/groups";

/** What a group writes about itself to get its page. */
export type NewGroup = {
  name: string;
  kind: Kind;
  university?: string;
  city?: string;
  subjects: string[];
  about: string;
  join?: string;
  channels: Channel[];
};

export type Joining = { wants: "sumar"; group: NewGroup; contact: string };

export type Correction = {
  wants: "corregir";
  /** The end of the address of its page. */
  slug: string;
  message: string;
  contact: string;
};

export type GroupRequest = Joining | Correction;

/** Where both forms are sent. */
export const REQUESTS_PATH = "/pedidos";

/** A field that people do not see. Only a program fills it in. */
export const TRAP = "asunto";

export const LIMITS = { line: 120, text: 1500 };

/** A slash or a colon means a web address, as in youtube.com/@canal.pe. */
const EMAIL = /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/;

const PLACES: Record<string, string> = {
  "instagram.com": "Instagram",
  "facebook.com": "Facebook",
  "linkedin.com": "LinkedIn",
  "tiktok.com": "TikTok",
  "youtube.com": "YouTube",
  "x.com": "X",
  "chat.whatsapp.com": "WhatsApp",
};

/** What someone has to fix before sending. The message is for them. */
export class Incomplete extends Error {}

/** The editor checks the kind and the subjects, because it owns their lists. */
export function readRequest(form: FormData): GroupRequest {
  const contact = required(form, "contacto", "Escribe tu correo.");
  if (!EMAIL.test(contact)) throw new Incomplete("Escribe un correo como nombre@correo.com.");

  if (form.get("pedido") === "corregir") {
    return {
      wants: "corregir",
      slug: required(form, "grupo", "Falta decir de qué grupo se trata."),
      message: required(form, "cambio", "Cuéntanos qué hay que cambiar.", LIMITS.text),
      contact,
    };
  }

  const subjects = form.getAll("temas").map(String);
  if (subjects.length === 0) throw new Incomplete("Elige al menos un tema.");

  return {
    wants: "sumar",
    group: {
      name: required(form, "nombre", "Escribe el nombre del grupo."),
      kind: required(form, "tipo", "Elige qué hace el grupo.") as Kind,
      university: optional(form, "universidad"),
      city: optional(form, "ciudad"),
      subjects,
      about: required(form, "descripcion", "Cuéntanos qué hace el grupo.", LIMITS.text),
      join: optional(form, "entrar", LIMITS.text),
      channels: channelsIn(
        required(form, "canales", "Escribe al menos un enlace o correo del grupo.", LIMITS.text),
      ),
    },
    contact,
  };
}

function required(form: FormData, field: string, problem: string, limit?: number): string {
  const text = optional(form, field, limit);
  if (!text) throw new Incomplete(problem);
  return text;
}

function optional(form: FormData, field: string, limit = LIMITS.line): string | undefined {
  // A browser sends each line break as two characters but counts it as one.
  const text = String(form.get(field) ?? "")
    .replaceAll("\r\n", "\n")
    .trim();
  if (text.length > limit) throw new Incomplete(`Un texto pasa de ${limit} letras. Acórtalo.`);

  return text || undefined;
}

function channelsIn(text: string): Channel[] {
  return text
    .split(/\s+/)
    .map((written) => written.replace(/^mailto:/i, ""))
    .filter(Boolean)
    .map((address) => {
      if (EMAIL.test(address)) return { name: address, url: `mailto:${address}` };

      const url = webAddress(address);
      const host = url.hostname.replace(/^www\./, "");
      return { name: PLACES[host] ?? host, url: url.href };
    });
}

function webAddress(text: string): URL {
  const address = /^https?:\/\//i.test(text) ? text : `https://${text}`;

  if (!URL.canParse(address) || !new URL(address).hostname.includes("."))
    throw new Incomplete(`«${text}» no es un enlace ni un correo. Pon solo uno en cada línea.`);
  return new URL(address);
}
