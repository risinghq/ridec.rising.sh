/** What the editor lets people write. The labels are all the help they get, so they say how. */

const DAY = "^\\d{4}-\\d{2}-\\d{2}$";
const CLOCK = "^(\\d+:)?\\d{1,2}:\\d{2}$";

const base = {
  supports: ["drafts", "revisions"],
};

const people = {
  ...base,
  slug: "people",
  urlPattern: "/personas/{slug}",
  label: "Personas",
  labelSingular: "Persona",
  icon: "users",
  sortOrder: 3,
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
  sortOrder: 1,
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

const playlists = {
  ...base,
  slug: "playlists",
  label: "Listas de charlas",
  labelSingular: "Lista",
  icon: "list",
  sortOrder: 4,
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
  sortOrder: 2,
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

/** People come before the talks that name them, and talks before the lists and articles. */
export const collections = [people, talks, playlists, articles];
