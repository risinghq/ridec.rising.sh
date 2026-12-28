# ridec.rising.sh

Website of RIdeC, a network of science students and professionals in Peru. It
draws the Lorenz attractor of the RIdeC logo from its equations and places each
recorded talk on it. The text is in Spanish.

```sh
mise install
bun install
bun run dev
```

- An archive of 76 talks, each linked to its recording: `src/data/talks.json`
- What is said in them and by whom, transcribed by a machine: `src/transcripts`
  holds one passage per line (second, name, text, split by tabs). The name is
  empty when the recording does not make it certain. The chapters are in
  `src/data/chapters.json`. `bun scripts/add-transcripts.ts FOLDER` checks new
  ones and adds them.
- The search that plays a talk at the second a word is said: `src/search`
- Articles by members and articles that retell a talk, one Markdown file each:
  `src/articles`
- The programme of JOPICF 2026: `src/data/jopicf.ts`
- The attractor and its drawing: `src/lorenz`

A push to `master` deploys to <https://ridec.rising.sh>.
