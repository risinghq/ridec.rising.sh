# ridec.rising.sh

Website of RIdeC, a network of science students and professionals in Peru. It
draws the Lorenz attractor of the RIdeC logo from its equations and places each
recorded talk on it. The text is in Spanish.

```sh
mise install
bun install
bun run dev
```

- An archive of 76 talks, each linked to its recording: `src/data/talks.json`.
  Many recordings open with people waiting: `startsAt` is the second of the
  welcome, and `breaks` lists the long silences. The player skips both.
- What is said in them and by whom, transcribed by a machine: `src/transcripts`
  holds one passage per line (second, name, text, split by tabs). The name is
  empty when the recording does not make it certain. The chapters are in
  `src/data/chapters.json`. `bun scripts/add-transcripts.ts FOLDER` checks new
  ones and adds them, with the starts and breaks in the folder's `starts.json`.
- The search that plays a talk at the second a word is said: `src/search`
- Articles by members and articles that retell a talk, one Markdown file each:
  `src/articles`
- The programme of JOPICF 2026: `src/data/jopicf.ts`
- The attractor and its drawing: `src/lorenz`
- What people and search engines see of a page before they open it: `src/cards`
  draws the picture for a shared link, and `src/data/things.ts` describes the
  page in the words of schema.org. While `isDraft` in `src/data/site.ts` is
  true, search engines stay out.

A page in `src/pages` only places sections in the frame of `src/layouts`. A
section is one band of a page (`src/sections`), and `src/components` holds the
parts that several bands share. Each one owns its styles. A parent sets only
where a part goes, with a `class`. `src/layouts/tokens.css` holds the colours
and sizes, and `base.css` what bare elements look like.

A push to `master` deploys to <https://ridec.rising.sh>.
