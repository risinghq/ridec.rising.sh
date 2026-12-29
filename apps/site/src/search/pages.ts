import { rootsIn, START_LETTERS, type NamedPage } from "./words";

const PAGES_AT_ONCE = 6;

/** Fewer letters than this fit too many words to guess the rest. */
const LETTERS_TO_GUESS = 3;

/** The pages that hold every word of the question. The ones with it in their name come first. */
export function pagesFor(question: string, pages: NamedPage[]): NamedPage[] {
  const asked = rootsIn(question);
  if (!asked.some((root) => root.length > START_LETTERS)) return [];

  const known = new Set(pages.flatMap((page) => page.roots));
  const fits = (root: string, candidate: string) => {
    const isHalfTyped = !known.has(root) && root.length >= LETTERS_TO_GUESS;
    return isHalfTyped ? candidate.startsWith(root) : candidate === root;
  };
  const holds = (roots: string[]) =>
    asked.every((root) => roots.some((candidate) => fits(root, candidate)));

  const [named, others] = [true, false].map((isNamed) =>
    pages.filter((page) => holds(page.roots) && holds(rootsIn(page.name)) === isNamed),
  );
  return [...named, ...others];
}

export function mountPages(section: HTMLElement): (pages: NamedPage[]) => void {
  const template = section.querySelector<HTMLTemplateElement>("[data-page]")!;
  const list = section.querySelector("[data-page-list]")!;
  const more = section.querySelector<HTMLElement>("[data-more-pages]")!;

  let waiting: NamedPage[] = [];

  function item({ url, name, facts }: NamedPage): HTMLElement {
    const copy = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
    copy.querySelector("a")!.href = url;
    copy.querySelector("[data-name]")!.textContent = name;
    copy.querySelector("[data-facts]")!.textContent = facts;
    return copy;
  }

  more.addEventListener("click", () => {
    const items = waiting.map(item);
    list.append(...items);
    more.hidden = true;
    items[0].querySelector("a")!.focus();
  });

  return (pages) => {
    waiting = pages.slice(PAGES_AT_ONCE);
    list.replaceChildren(...pages.slice(0, PAGES_AT_ONCE).map(item));
    more.hidden = waiting.length === 0;
    more.textContent = `Ver ${waiting.length} más`;
    section.hidden = pages.length === 0;
  };
}
