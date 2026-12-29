/** What the editor lets people write. The labels are all the help they get, so they say how. */

const DAY = "^\\d{4}-\\d{2}-\\d{2}$";
const CLOCK = "^(\\d+:)?\\d{1,2}:\\d{2}$";

const base = {
  supports: ["drafts", "revisions"],
};

const university = { slug: "university", label: "Universidad, en siglas (UNI)", type: "string" };
const city = { slug: "city", label: "Ciudad", type: "string" };

/** A list of names, each with its link. */
function links(slug: string, label: string) {
  return {
    slug,
    label,
    type: "repeater",
    validation: {
      subFields: [
        { slug: "name", label: "Nombre", type: "string", required: true },
        { slug: "url", label: "Enlace", type: "url", required: true },
      ],
    },
  };
}

const people = {
  ...base,
  slug: "people",
  urlPattern: "/personas/{slug}",
  label: "Personas",
  labelSingular: "Persona",
  icon: "users",
  sortOrder: 5,
  titleField: "name",
  fields: [
    { slug: "name", label: "Nombre", type: "string", required: true },
    { slug: "field", label: "Tema, en pocas palabras", type: "string", required: true },
    { slug: "about", label: "Presentación", type: "text" },
  ],
};

const talks = {
  ...base,
  slug: "talks",
  urlPattern: "/charlas/{slug}",
  label: "Charlas",
  labelSingular: "Charla",
  icon: "video",
  sortOrder: 2,
  titleField: "title",
  fields: [
    { slug: "title", label: "Título", type: "string", required: true },
    {
      slug: "youtube_id",
      label: "Código del video en YouTube (lo que va después de v=)",
      type: "string",
      required: true,
      unique: true,
      validation: { pattern: "^[\\w-]{11}$" },
    },
    {
      slug: "speakers",
      label: "Quién habla",
      type: "reference",
      validation: { targetCollection: "people", multiple: true },
    },
    { slug: "about", label: "De qué trata", type: "text" },
    {
      slug: "series",
      label: "Serie",
      type: "select",
      required: true,
      validation: {
        options: [
          "explorando",
          "cienciamante",
          "divulgacion",
          "investigacion",
          "posgrado",
          "stem",
          "entrevistas",
        ],
      },
    },
    {
      slug: "published",
      label: "Día en que se subió (2026-12-31)",
      type: "string",
      required: true,
      validation: { pattern: DAY },
    },
    {
      slug: "held_in",
      label: "Año en que se dio, si se sabe",
      type: "integer",
      validation: { min: 2015, max: 2100 },
    },
    {
      slug: "duration",
      label: "Duración (1:05:45)",
      type: "string",
      required: true,
      validation: { pattern: CLOCK },
    },
    {
      slug: "starts_at",
      label: "Minuto en que empieza de verdad (3:20)",
      type: "string",
      validation: { pattern: CLOCK },
    },
    {
      slug: "breaks",
      label: "Silencios largos que el video se salta",
      type: "repeater",
      validation: {
        subFields: [
          { slug: "from", label: "Desde (12:05)", type: "string", required: true },
          { slug: "to", label: "Hasta (14:30)", type: "string", required: true },
        ],
      },
    },
  ],
};

const groups = {
  ...base,
  slug: "groups",
  urlPattern: "/grupos/{slug}",
  label: "Grupos",
  labelSingular: "Grupo",
  icon: "users",
  sortOrder: 1,
  titleField: "name",
  fields: [
    { slug: "name", label: "Nombre corto", type: "string", required: true },
    { slug: "full_name", label: "Nombre completo", type: "string" },
    {
      slug: "kind",
      label: "Qué es",
      type: "select",
      required: true,
      validation: { options: ["investigación", "estudiantes", "divulgación"] },
    },
    university,
    { slug: "faculty", label: "Facultad", type: "string" },
    city,
    {
      slug: "subjects",
      label: "Temas",
      type: "multiSelect",
      required: true,
      validation: {
        options: [
          "astronomía",
          "biología",
          "computación",
          "física",
          "ingeniería",
          "matemática",
          "materiales",
          "química",
          "todas las ciencias",
        ],
      },
    },
    { slug: "about", label: "Qué hace, en una oración", type: "text", required: true },
    {
      slug: "does",
      label: "Qué hace, punto por punto",
      type: "repeater",
      validation: {
        subFields: [{ slug: "line", label: "Una oración", type: "text", required: true }],
      },
    },
    {
      slug: "since",
      label: "Año en que empezó",
      type: "string",
      validation: { pattern: "^\\d{4}$" },
    },
    {
      slug: "people",
      label: "Quiénes aceptan aparecer (con el mismo nombre que en Personas)",
      type: "repeater",
      validation: {
        subFields: [
          { slug: "name", label: "Nombre", type: "string", required: true },
          { slug: "role", label: "Qué hace en el grupo", type: "string" },
        ],
      },
    },
    { slug: "how_to_join", label: "Cómo se entra", type: "text" },
    { slug: "looks_for", label: "A quién o qué busca ahora", type: "text" },
    links("channels", "Dónde encontrarlo (el enlace de un correo empieza con mailto:)"),
    {
      slug: "talk",
      label: "Charla en que lo entrevistamos",
      type: "reference",
      validation: { targetCollection: "talks", multiple: false },
    },
    {
      slug: "as_of",
      label: "De cuándo son estos datos (2026 o 2026-12)",
      type: "string",
      validation: { pattern: "^\\d{4}(-(0[1-9]|1[0-2]))?$" },
    },
    {
      slug: "checked_by",
      label: "De dónde salen estos datos",
      type: "select",
      required: true,
      validation: { options: ["entrevista", "grupo", "evento"] },
    },
  ],
};

const events = {
  ...base,
  slug: "events",
  urlPattern: "/eventos/{slug}",
  label: "Eventos",
  labelSingular: "Evento",
  icon: "calendar",
  sortOrder: 3,
  titleField: "name",
  fields: [
    { slug: "name", label: "Nombre", type: "string", required: true },
    {
      slug: "date",
      label: "Día (2026-12-31)",
      type: "string",
      required: true,
      validation: { pattern: DAY },
    },
    {
      slug: "end_date",
      label: "Último día, si duró más de uno",
      type: "string",
      validation: { pattern: DAY },
    },
    { slug: "place", label: "Lugar", type: "string", required: true },
    university,
    city,
    { slug: "about", label: "Qué pasó, en dos o tres oraciones", type: "text", required: true },
    {
      slug: "took_part",
      label: "Grupos que participaron",
      type: "reference",
      validation: { targetCollection: "groups", multiple: true },
    },
    {
      slug: "sessions",
      label: "Programa, en orden",
      type: "repeater",
      validation: {
        subFields: [
          { slug: "date", label: "Día (2026-12-31)", type: "string", required: true },
          { slug: "title", label: "Título", type: "string", required: true },
          { slug: "speaker", label: "Quién habló", type: "string", required: true },
        ],
      },
    },
    links("posters", "Quiénes llevaron pósteres"),
    { slug: "recap_url", label: "Enlace al video resumen", type: "url" },
    {
      slug: "photos",
      label: "Fotos, solo de personas que dieron permiso (la primera abre la página)",
      type: "repeater",
      validation: {
        subFields: [
          { slug: "image", label: "Foto", type: "image", required: true },
          { slug: "alt", label: "Qué se ve, para quien no la ve", type: "string", required: true },
          { slug: "caption", label: "Leyenda", type: "string", required: true },
          { slug: "by", label: "Quién la tomó", type: "string" },
        ],
      },
    },
    {
      slug: "related",
      label: "Charlas sobre lo mismo",
      type: "reference",
      validation: { targetCollection: "talks", multiple: true },
    },
  ],
};

const playlists = {
  ...base,
  slug: "playlists",
  label: "Listas de charlas",
  labelSingular: "Lista",
  icon: "list",
  sortOrder: 6,
  titleField: "name",
  fields: [
    { slug: "name", label: "Nombre", type: "string", required: true },
    { slug: "about", label: "De qué trata, en una línea", type: "string", required: true },
    {
      slug: "position",
      label: "Lugar entre las listas (1 va primero)",
      type: "integer",
      required: true,
    },
    {
      slug: "talks",
      label: "Charlas, en orden (cada charla va en una sola lista)",
      type: "reference",
      validation: { targetCollection: "talks", multiple: true },
    },
  ],
};

const articles = {
  ...base,
  slug: "articles",
  urlPattern: "/articulos/{slug}",
  label: "Artículos",
  labelSingular: "Artículo",
  icon: "file-text",
  sortOrder: 4,
  titleField: "title",
  fields: [
    { slug: "title", label: "Título", type: "string", required: true },
    { slug: "author", label: "Quién firma (persona o grupo)", type: "string", required: true },
    {
      slug: "date",
      label: "Fecha (2026-12-31)",
      type: "string",
      required: true,
      validation: { pattern: DAY },
    },
    {
      slug: "subject",
      label: "Tema",
      type: "select",
      required: true,
      validation: { options: ["física", "biología", "matemática", "química"] },
    },
    {
      slug: "body",
      label: "Texto (una línea en cursiva justo debajo de una imagen es su leyenda)",
      type: "portableText",
      required: true,
    },
    {
      slug: "from_talk",
      label: "Charla que cuenta, si sale de una",
      type: "reference",
      validation: { targetCollection: "talks", multiple: false },
    },
    { slug: "summary", label: "Resumen (solo si sale de una charla)", type: "text" },
    { slug: "cover", label: "Portada (solo si sale de una charla)", type: "image" },
    {
      slug: "related",
      label: "Charlas para ver después",
      type: "reference",
      validation: { targetCollection: "talks", multiple: true },
    },
  ],
};

/** What groups send from the site. It holds private addresses, so the site never reads it. */
const requests = {
  ...base,
  slug: "requests",
  label: "Pedidos de grupos (no se publican)",
  labelSingular: "Pedido",
  icon: "envelope",
  sortOrder: 0,
  titleField: "title",
  fields: [
    { slug: "title", label: "Pedido", type: "string", required: true },
    { slug: "message", label: "Qué hay que cambiar", type: "text" },
    {
      slug: "group",
      label: "Grupo (si es nuevo, revisa su página y publícala)",
      type: "reference",
      validation: { targetCollection: "groups", multiple: false },
    },
    {
      slug: "contact",
      label: "Correo para responder (borra el pedido cuando termines)",
      type: "string",
      required: true,
    },
  ],
};

/** Each one comes after those it points to. */
export const collections = [people, talks, groups, events, playlists, articles, requests];
