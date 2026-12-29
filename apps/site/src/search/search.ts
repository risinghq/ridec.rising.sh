import { find, prepare, type Found } from "./find";
import { fromGaps } from "./packing";
import { mountPages, pagesFor } from "./pages";
import { mountResults } from "./results";
import { sparksOn } from "./sparks";
import type { SearchTable } from "./words";

const TYPING_PAUSE_MS = 120;

/** A search that takes longer than this says that it is working. */
const PATIENCE_MS = 300;

function readTable(page: HTMLElement): SearchTable {
  const table: SearchTable = JSON.parse(page.querySelector("[data-table]")!.textContent!);
  const talks = table.talks.map((talk) => ({ ...talk, starts: fromGaps(talk.starts) }));
  return { ...table, talks };
}

function countOf(number: number, one: string, many: string): string {
  return number === 1 ? `1 ${one}` : `${number} ${many}`;
}

export function mountSearch(page: HTMLElement): void {
  const table = readTable(page);
  const form = page.querySelector("form")!;
  const input = form.querySelector("input")!;
  const answer = page.querySelector<HTMLElement>("[data-answer]")!;
  const caption = page.querySelector<HTMLElement>("[data-caption]")!;
  const orbit = page.querySelector<SVGSVGElement>("[data-sparks]")!;

  const showSparks = sparksOn(orbit.querySelector("g")!, Number(orbit.dataset.stops));
  const showPages = mountPages(page.querySelector<HTMLElement>("[data-pages]")!);
  const showResults = mountResults(page.querySelector<HTMLElement>("[data-results]")!);

  let latest = "";
  let typing: number | undefined;

  function describe(question: string, { talks, tooPlain }: Found, hasPages: boolean): string {
    const next = hasPages ? "Mira las páginas de abajo." : "Prueba con otra palabra.";

    if (!question) return "Escribe una palabra y mira en qué charlas se dijo.";
    if (tooPlain) {
      return `«${question}» es muy corta o se dice en casi todas las charlas. ${next}`;
    }
    if (talks.length === 0) return `No encontramos «${question}» en estas charlas. ${next}`;

    const moments = talks.reduce((sum, { passages }) => sum + passages.length, 0);
    const where = countOf(talks.length, "charla", "charlas");
    return `Se escucha en ${countOf(moments, "momento", "momentos")} de ${where}. Toca una chispa para oírlo.`;
  }

  async function search(): Promise<void> {
    const question = input.value.trim();
    if (question === latest) return;
    latest = question;

    const pages = pagesFor(question, table.pages);
    showPages(pages);

    const slow = window.setTimeout(() => {
      if (question === latest) answer.textContent = `Buscando «${question}»…`;
    }, PATIENCE_MS);

    try {
      const found = await find(question, table);
      if (question !== latest) return;

      window.clearTimeout(slow);
      answer.textContent = describe(question, found, pages.length > 0);
      caption.textContent = "";
      showSparks(found.talks);
      await showResults(found);
    } catch {
      if (question !== latest) return;
      latest = "";
      answer.textContent = "No se pudo buscar. Revisa tu conexión y recarga la página.";
    } finally {
      window.clearTimeout(slow);
    }
  }

  function fitWord(): void {
    form.style.setProperty("--letters", String(input.value.length));
  }

  function remember(): void {
    const address = new URL(location.href);
    address.searchParams.set("q", input.value.trim());
    history.replaceState(null, "", address);
  }

  input.addEventListener("input", () => {
    fitWord();
    prepare(input.value, table);
    window.clearTimeout(typing);
    typing = window.setTimeout(() => {
      remember();
      void search();
    }, TYPING_PAUSE_MS);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    window.clearTimeout(typing);
    remember();
    void search();
  });

  input.addEventListener("focus", () => input.select());

  page.addEventListener("click", (event) => {
    const idea = (event.target as Element).closest<HTMLElement>("[data-idea]");
    if (!idea) return;

    event.preventDefault();
    input.value = idea.textContent!.trim();
    fitWord();
    remember();
    void search();
  });

  orbit.addEventListener("pointerover", (event) => {
    const spark = (event.target as Element).closest<SVGAElement>("[data-caption]");
    if (spark) caption.textContent = spark.dataset.caption!;
  });

  input.value = new URLSearchParams(location.search).get("q") ?? input.defaultValue;
  fitWord();
  void search();
}
