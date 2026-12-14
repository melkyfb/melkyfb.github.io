import { readService, services } from "./services";
const sections = [
  ["top", "top"], ["certificacoes", "certifications"], ["projetos", "projects"], ["services", "services"], ["prices", "prices"],
  ["competencias", "skills"], ["experiencia", "experience"], ["sobre", "about"],
  ["formacao", "education"], ["contato", "contact"],
];
const key = "melky:handoff";
const names = ["name", "email", "message"];

function visibleSection(pt: boolean) {
  const from = pt ? 0 : 1;
  const to = pt ? 1 : 0;
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
    return sections[sections.length - 1][to];
  const line = document.querySelector("header")!.offsetHeight + 48;
  let active = "top";
  for (const pair of sections) {
    const section = document.getElementById(pair[from]);
    if (section && section.getBoundingClientRect().top <= line) active = pair[to];
  }
  return active;
}

function restore(form: HTMLFormElement | null, language: string) {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw === null) return;
    sessionStorage.removeItem(key);
    if (!form) return;
    const { target, time, fields, service } = JSON.parse(raw);
    const age = Date.now() - time;
    if (target !== language || !Number.isFinite(time) || age < 0 || age >= 300000) return;
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) return;
    const entries = Object.entries(fields);
    if (!entries.every(([name, value]) => names.includes(name) && typeof value === "string")) return;
    const intro = document.querySelector<HTMLElement>(".intro");
    if (intro && typeof service === "string") intro.dataset.serviceHint = service;
    for (const [name, value] of entries) {
      const input = form.elements.namedItem(name) as HTMLInputElement;
      input.value = value as string;
    }
  } catch {
    // Storage may be disabled or contain malformed JSON.
  }
}

export function initLanguage(form: HTMLFormElement | null): void {
  const pt = document.documentElement.lang.startsWith("pt");
  const language = pt ? "pt" : "en";
  restore(form, language);
  document.querySelectorAll<HTMLAnchorElement>(".languages a[hreflang]").forEach(link => {
    link.addEventListener("click", event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey) return;
      event.preventDefault();
      const target = link.hreflang;
      if (target === language) {
        link.closest("dialog")?.close();
        return;
      }
      if (form?.getAttribute("aria-busy") === "true") {
        alert(pt ? "Aguarde o fim do envio antes de trocar de idioma."
          : "Wait for the submission to finish before changing language.");
        return;
      }
      const url = new URL(link.href);
      if (form) {
        url.hash = visibleSection(pt);
        const project = form.querySelector<HTMLInputElement>("input[name=project]");
        if (project) url.searchParams.set("project", project.value);
        const fields: Record<string, string> = {};
        for (const name of names) {
          const input = form.elements.namedItem(name) as HTMLInputElement;
          if (input.value) fields[name] = input.value;
        }
        const explicit = readService(new URL(location.href));
        if (explicit) url.searchParams.set("service", explicit);
        const service = explicit ? undefined : document.querySelector<HTMLElement>(".intro")?.dataset.serviceHint;
        if (service || Object.keys(fields).length) {
          try {
            sessionStorage.setItem(key, JSON.stringify({ target, time: Date.now(), fields, service }));
          } catch {
            if (service && services.some(s => s.slug === service)) url.searchParams.set("service", service);
            if (Object.keys(fields).length && !confirm(pt ? "Não foi possível guardar sua mensagem. Descartar o rascunho e mudar de idioma?"
              : "Could not save your message. Discard the draft and change language?")) return;
          }
        }
      }
      link.closest("dialog")?.close();
      location.assign(url.href);
    });
  });
}
