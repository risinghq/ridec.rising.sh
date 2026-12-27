import { textsOf, type Found, type FoundTalk } from "./find";
import { clock, momentUrl } from "./moment";
import { rootsIn, type SpokenTalk } from "./words";

const TALKS_AT_ONCE = 6;
const MOMENTS_AT_ONCE = 3;

/** Words shown before and after the one that was found. */
const WORDS_BEFORE = 11;
const WORDS_AFTER = 16;

/** Starts the video a little before the word, since its second is an estimate. */
const HEAD_START = 4;

function part(root: ParentNode, name: string): HTMLElement {
  return root.querySelector<HTMLElement>(`[data-${name}]`)!;
}

function copyOf(template: HTMLTemplateElement): HTMLElement {
  return template.content.firstElementChild!.cloneNode(true) as HTMLElement;
}

export function mountResults(section: HTMLElement): (found: Found) => Promise<void> {
  const list = part(section, "list");
  const more = part(section, "more");
  const talkTemplate = part(section, "talk") as HTMLTemplateElement;
  const momentTemplate = part(section, "moment") as HTMLTemplateElement;

  let words = new Set<string>();
  let waiting: FoundTalk[] = [];
  let round = 0;

  function moment(talk: SpokenTalk, passage: number, text: string): HTMLElement {
    const said = text.split(" ");
    const isFound = (word: string) => rootsIn(word).some((root) => words.has(root));
    const at = Math.max(said.findIndex(isFound), 0);

    const start = talk.starts[passage];
    const end = talk.starts[passage + 1] ?? talk.seconds;
    const second = Math.max(start + (at / said.length) * (end - start) - HEAD_START, 0);

    const item = copyOf(momentTemplate);
    const from = Math.max(at - WORDS_BEFORE, 0);
    const quote = said.slice(from, at + WORDS_AFTER).flatMap((word, index) => {
      const space = index === 0 ? "" : " ";
      if (!isFound(word)) return [space, word];

      const mark = document.createElement("mark");
      mark.textContent = word;
      return [space, mark];
    });

    item.querySelector("a")!.href = momentUrl(talk, second);
    part(item, "time").textContent = clock(second);
    part(item, "quote").append(...quote);
    return item;
  }

  async function talkItem({ talk, passages }: FoundTalk): Promise<HTMLElement> {
    const texts = await textsOf(talk);
    const item = copyOf(talkTemplate);
    const moments = part(item, "moments");
    const others = part(item, "others");
    const show = (some: number[]) =>
      moments.append(...some.map((passage) => moment(talk, passage, texts[passage])));

    const title = part(item, "title") as HTMLAnchorElement;
    title.href = talk.url;
    title.textContent = talk.title;
    part(item, "facts").textContent = talk.facts;

    show(passages.slice(0, MOMENTS_AT_ONCE));
    const rest = passages.slice(MOMENTS_AT_ONCE);
    others.hidden = rest.length === 0;
    others.textContent =
      rest.length === 1 ? "Ver 1 momento más" : `Ver ${rest.length} momentos más`;
    others.addEventListener("click", () => {
      const next = moments.children.length;
      show(rest);
      others.hidden = true;
      moments.children[next].querySelector("a")!.focus();
    });

    return item;
  }

  async function showMore(): Promise<HTMLElement[]> {
    const thisRound = round;
    const items = await Promise.all(waiting.slice(0, TALKS_AT_ONCE).map(talkItem));
    if (thisRound !== round) return [];

    waiting = waiting.slice(TALKS_AT_ONCE);
    more.hidden = waiting.length === 0;
    more.textContent =
      waiting.length === 1 ? "Ver 1 charla más" : `Ver ${waiting.length} charlas más`;
    return items;
  }

  more.addEventListener("click", async () => {
    const items = await showMore();
    list.append(...items);
    items[0]?.querySelector("a")?.focus();
  });

  return async (found) => {
    round += 1;
    const thisRound = round;
    words = found.words;
    waiting = found.talks;

    const items = await showMore();
    if (thisRound === round) list.replaceChildren(...items);
  };
}
