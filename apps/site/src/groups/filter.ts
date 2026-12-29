/** The parts of the address that keep the choice, so a filtered list can be shared. */
const SUBJECT = "tema";
const PLACE = "lugar";

type Choice = {
  subject: string;
  place: string;
};

/** Shows the groups of the chosen subject and place. Without a script, all of them show. */
export function mountFilter(form: HTMLFormElement, directory: HTMLElement): void {
  form.hidden = false;

  choose(form, readAddress());
  apply(readForm(form), form, directory);

  form.addEventListener("change", () => {
    const choice = readForm(form);
    apply(choice, form, directory);
    writeAddress(choice);
  });

  form.addEventListener("reset", () => {
    const everything = { subject: "", place: "" };
    apply(everything, form, directory);
    writeAddress(everything);
  });
}

function readAddress(): Choice {
  const params = new URLSearchParams(location.search);
  return { subject: params.get(SUBJECT) ?? "", place: params.get(PLACE) ?? "" };
}

function writeAddress({ subject, place }: Choice): void {
  const address = new URL(location.href);
  address.search = "";
  if (subject) address.searchParams.set(SUBJECT, subject);
  if (place) address.searchParams.set(PLACE, place);

  history.replaceState(null, "", address);
}

function readForm(form: HTMLFormElement): Choice {
  const values = new FormData(form);
  return { subject: String(values.get(SUBJECT) ?? ""), place: String(values.get(PLACE) ?? "") };
}

function choose(form: HTMLFormElement, { subject, place }: Choice): void {
  select(form, SUBJECT, subject);
  select(form, PLACE, place);
}

function select(form: HTMLFormElement, name: string, value: string): void {
  const list = form.querySelector<HTMLSelectElement>(`[name=${name}]`)!;
  const isKnown = [...list.options].some((option) => option.value === value);
  list.value = isKnown ? value : "";
}

function apply(choice: Choice, form: HTMLFormElement, directory: HTMLElement): void {
  for (const tile of directory.querySelectorAll<HTMLElement>("[data-group]")) {
    tile.hidden = !matches(tile, choice);
  }

  for (const section of directory.querySelectorAll<HTMLElement>("[data-kind]")) {
    section.hidden = !section.querySelector("[data-group]:not([hidden])");
  }

  const count = directory.querySelectorAll("[data-group]:not([hidden])").length;
  const isFiltered = Boolean(choice.subject || choice.place);

  form.querySelector("[data-count]")!.textContent = count === 1 ? "1 grupo" : `${count} grupos`;
  form.querySelector<HTMLElement>("[type=reset]")!.hidden = !isFiltered;
  directory.querySelector<HTMLElement>("[data-none]")!.hidden = count > 0;
}

function matches(tile: HTMLElement, { subject, place }: Choice): boolean {
  const subjects = tile.dataset.subjects!.split("|");
  const places = tile.dataset.places!.split("|");

  return (
    (!subject || subjects.includes(subject) || subjects.includes("todas las ciencias")) &&
    (!place || places.includes(place))
  );
}
