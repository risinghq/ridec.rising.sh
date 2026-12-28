import { saidAt } from "./files";
import type { Found, FoundTalk } from "./find";
import { clock, momentUrl } from "./moment";
import type { Marker } from "./phrase";
import type { Said, SpokenTalk } from "./words";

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

/** Runs one click at a time, since a second one would add the same items while the first loads. */
function onClick(button: HTMLElement, act: () => Promise<void>): void {
  let busy = false;

  button.addEventListener("click", async () => {
    if (busy) return;
    busy = true;

    try {
      await act();
    } finally {
      busy = false;
    }
  });
}

export function mountResults(section: HTMLElement): (found: Found) => Promise<void> {
  const list = part(section, "list");
  const more = part(section, "more");
  const talkTemplate = part(section, "talk") as HTMLTemplateElement;
  const momentTemplate = part(section, "moment") as HTMLTemplateElement;

  let mark: Marker;
  let waiting: FoundTalk[] = [];
  let round = 0;

  function moment(talk: SpokenTalk, passage: number, [name, text]: Said): HTMLElement {
    const said = text.split(" ");
    const marked = mark(said);
    const at = Math.min(...marked);

    const start = talk.starts[passage];
    const end = talk.starts[passage + 1] ?? talk.seconds;
    const second = Math.max(start + (at / said.length) * (end - start) - HEAD_START, 0);

    const item = copyOf(momentTemplate);
    const from = Math.max(at - WORDS_BEFORE, 0);
    const quote = said.slice(from, at + WORDS_AFTER).flatMap((word, index) => {
      const space = index === 0 ? "" : " ";
      if (!marked.has(from + index)) return [space, word];

      const answer = document.createElement("mark");
      answer.textContent = word;
      return [space, answer];
    });

    item.querySelector("a")!.href = momentUrl(talk, second);
    part(item, "time").textContent = clock(second);
    part(item, "name").textContent = name;
    part(item, "quote").append(...quote);
    return item;
  }

  async function talkItem({ talk, passages }: FoundTalk): Promise<HTMLElement> {
    const item = copyOf(talkTemplate);
    const moments = part(item, "moments");
    const others = part(item, "others");
    const show = async (some: number[]) => {
      const said = await Promise.all(some.map((passage) => saidAt(talk, passage)));
      moments.append(...some.map((passage, at) => moment(talk, passage, said[at])));
    };

    const title = part(item, "title") as HTMLAnchorElement;
    title.href = talk.url;
    title.textContent = talk.title;
    part(item, "facts").textContent = talk.facts;

    await show(passages.slice(0, MOMENTS_AT_ONCE));
    const rest = passages.slice(MOMENTS_AT_ONCE);
    others.hidden = rest.length === 0;
    others.textContent =
      rest.length === 1 ? "Ver 1 momento más" : `Ver ${rest.length} momentos más`;
    onClick(others, async () => {
      const next = moments.children.length;
      await show(rest);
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

  onClick(more, async () => {
    const items = await showMore();
    list.append(...items);
    items[0]?.querySelector("a")?.focus();
  });

  return async (found) => {
    round += 1;
    const thisRound = round;
    mark = found.mark;
    waiting = found.talks;

    const items = await showMore();
    if (thisRound === round) list.replaceChildren(...items);
  };
}
