# ridec.rising.sh

Website of RIdeC, a network of science students and professionals in Peru. The
home page is a drawing of the country cut open, where each thing is the work of a
science group and opens its page. The text is in Spanish.

```sh
mise install
bun install
bun run dev
```

- `apps/site` is the website. It is static and builds from the files in this
  repository.
- `apps/editor` is where RIdeC writes: [EmDash](https://emdashcms.com) on a
  Cloudflare Worker, with a database and a bucket for pictures.

A push to `master` deploys the site to <https://ridec.rising.sh>.

## The site

These paths start at `apps/site`.

- An archive of recorded talks: `src/data/talks.json`. Many recordings open with
  people waiting: `startsAt` is the second of the welcome, and `breaks` lists
  the long silences. The player skips both.
- The lists the talks are watched in: `src/data/playlists.json`. Each talk is in
  one list.
- What is said in the talks and by whom, transcribed by a machine:
  `src/transcripts` holds one passage per line (second, name, text, split by
  tabs). The name is empty when the recording does not make it certain. The
  chapters are in `src/data/chapters.json`. `bun scripts/add-transcripts.ts
  FOLDER` checks new ones and adds them, with the starts and breaks in the
  folder's `starts.json`.
- The search that plays a talk at the second a word is said: `src/search`
- Articles by members and articles that retell a talk, one Markdown file each:
  `src/articles`
- The directory of science groups: `src/data/groups.json`. Each group says where
  its facts come from and from when they are, and names the talk where it was
  interviewed.
- What a group has in the drawing: `src/data/places.ts` holds a short line for
  it, what its picture shows, and one sentence from its interview. The build
  stops when that sentence is not in the transcript. A group that is new in the
  editor is in the list and has its page without any of this.
- The drawing: `scene` is a 3D model in code, and `bun run pictures` renders it
  into `src/peru` with Chrome, in about ten minutes. `bun run pictures gica-pucp
  --draft --out FOLDER` tries one group fast. The site ships only the pictures.
  `src/peru/areas.ts` says where the captions go.
- The events, with their programme: `src/data/events.json`. The photos of an
  event are in `src/photos/EVENT`, and the first one opens its page. An event
  without photos shows its date instead. Remove the location and other camera
  data from a photo before you add it.
- The attractor and its drawing: `src/lorenz`
- The cover of each talk, which is its own stretch of the attractor in the
  colours of its list: `src/covers`. `bun run thumbnails` draws the covers with
  their titles, to upload to YouTube.
- What people and search engines see of a page before they open it: `src/cards`
  draws the picture for a shared link, and `src/data/things.ts` describes the
  page in the words of schema.org. While `isDraft` in `src/data/site.ts` is
  true, search engines stay out.

A page in `src/pages` only places sections in the frame of `src/layouts`. A
section is one band of a page (`src/sections`), and `src/components` holds the
parts that several bands share. Each one owns its styles. A parent sets only
where a part goes, with a `class`. `src/layouts/tokens.css` holds the colours
and sizes, and `base.css` what bare elements look like.

## The editor

The editor is at https://editor.ridec.rising.sh/_emdash/admin. People sign in
with a passkey. `bun run --filter @ridec/editor deploy` puts a new version online.

`bun run editor` starts another one on this computer, with its own database.
Open `/_emdash/admin` there: the terminal prints a link that signs you in. With
a new database the first try loads the content for half a minute and ends in an
error. Open the link again.

`scripts/model.ts` says what people can write, and `scripts/make-seed.ts` fills
a new editor with what the site has today.

The site never asks the editor for anything while people read it. The editor
shows what is published at `/contenido.json`, and `bun run sync EDITOR_URL`
writes that to `src/articles`, `src/photos` and the files of talks, people,
lists, groups and events in `src/data`. It removes the location and other camera
data from the photos of events. The `content` workflow does this every 15
minutes, checks that the site builds, commits what changed and deploys it. It
does nothing until the repository variable `EDITOR_URL` has the address of the
editor.

Once it does, change all of that in the editor only. The next sync overwrites
what was changed here, including the starts, breaks and descriptions that
`add-transcripts.ts` writes. Transcripts and chapters stay in this repository.

What a group looks for stays on the site for twelve months after the date of its
information. Then it leaves with the next sync, and the first page of the editor
lists the group. Ask the group again, correct its entry and change the date, and
the line returns.

## Groups that write to us

`/grupos/sumar/` asks for a new group and `/grupos/GROUP/corregir/` for a
correction. The site's Worker checks the answers (`apps/site/src/requests`) and
hands them to the editor through a private binding. The editor keeps them as
drafts (`apps/editor/src/requests.ts`), so nothing reaches the site by itself.
Each address can send five a minute, and a field that people do not see catches
programs that fill in everything.

To review them, open "Pedidos de grupos" in the editor:

- A new group has its page ready. Open the group, check it with what the group
  publishes elsewhere, and publish it.
- For a correction, change the group and publish it. Someone can also ask to
  take a page down: unpublish the group.

Then delete the request and empty the trash, because it holds a person's
address. Never publish a request.

The site needs the editor online first: deploy the editor, then the site. To try
both on this computer, set `CLOUDFLARE_DEV_REGISTRY_PATH` to the same folder in
two terminals. Run `bun run editor` in one, and `bun run build` and then
`bunx wrangler dev` from `apps/site` in the other.

## A change to what the editor asks

`scripts/model.ts` fills only a new database. Make the same change by hand in
the online editor, under its content types, before you deploy code that uses it.

## A new database online

1. Create a D1 database, write its `id` in `apps/editor/cloudflare.config.ts` and
   deploy.
2. Do not open the editor for two minutes. Its timer builds the tables, and a
   visit at the same time can leave some out.
3. Open `/_emdash/admin` and create the first account. The first person to do so
   becomes the administrator. Choose to include the sample content: that is the
   content of the site.
4. Set `EDITOR_URL` and start the `content` workflow by hand.
