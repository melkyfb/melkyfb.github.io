import { readService, services } from "./services";

export function initServices(): void {
  const intro = document.querySelector<HTMLElement>(".intro");
  if (!intro) return;
  let urlService = readService(new URL(location.href));
  const slug = urlService ?? intro.dataset.serviceHint;
  const initial = services.find(s => s.slug === slug) ?? services[Math.floor(Math.random() * services.length)];
  const copy = initial[document.documentElement.lang.startsWith("pt") ? "pt" : "en"];
  intro.dataset.serviceHint = initial.slug;
  intro.querySelector("h1")!.textContent = copy.question;
  intro.querySelector("p")!.textContent = copy.approach;

  const network = document.querySelector<HTMLElement>(".network");
  if (!network) return;
  const buttons = network.querySelectorAll<HTMLButtonElement>("[data-service]");
  const paths = network.querySelectorAll<SVGPathElement>("[data-path]");
  const answers = document.querySelectorAll<HTMLElement>("[data-answer]");
  function select(slug: string) {
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.service === slug)));
    paths.forEach(p => p.classList.toggle("lit", p.dataset.path === slug));
    answers.forEach(a => a.hidden = a.dataset.answer !== slug);
  }
  select(initial.slug);
  window.addEventListener("popstate", () => {
    const restored = readService(new URL(location.href));
    if (restored === urlService) return;
    urlService = restored;
    select(restored ?? initial.slug);
    network.dispatchEvent(new Event("servicerestore"));
  });
  network.hidden = false;
  buttons.forEach(button => button.addEventListener("click", () => {
    const slug = button.dataset.service!;
    select(slug);
    const url = new URL(location.href);
    url.searchParams.set("service", slug);
    history.replaceState(history.state, "", url);
    urlService = slug;
  }));
}
