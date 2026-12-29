/** Sends a request without leaving the page, so a problem does not lose what the person wrote. */

const OFFLINE = "No hay conexión. Lo que escribiste sigue aquí: inténtalo otra vez.";

export function mountRequest(form: HTMLFormElement): void {
  const status = form.querySelector<HTMLElement>("[data-status]")!;
  let isSending = false;

  form.querySelectorAll<HTMLElement>("[data-some]").forEach(askForOne);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSending) return;

    isSending = true;
    status.textContent = "Enviando…";
    delete status.dataset.failed;

    const problem = await send(form);
    isSending = false;
    status.textContent = problem;
    if (problem) status.dataset.failed = "";
  });
}

/** What went wrong, or nothing when the page of thanks is on its way. */
async function send(form: HTMLFormElement): Promise<string> {
  try {
    const answer = await fetch(form.action, { method: "POST", body: new FormData(form) });
    if (!answer.ok) return await answer.text();

    location.assign(answer.url);
    return "";
  } catch {
    return OFFLINE;
  }
}

/** The browser can require one box, but not any one of several. */
function askForOne(group: HTMLElement): void {
  const boxes = [...group.querySelectorAll<HTMLInputElement>("input")];

  const check = () => {
    const isAnswered = boxes.some((box) => box.checked);
    boxes[0].setCustomValidity(isAnswered ? "" : "Elige al menos uno.");
  };

  group.addEventListener("change", check);
  check();
}
