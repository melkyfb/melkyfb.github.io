import { services, readService } from "./services";

export function initContactLinks(): void {
  const dock = document.querySelector<HTMLElement>("#contact-dock")!;
  const toggle = dock.querySelector("button")!;
  const pt = document.documentElement.lang.startsWith("pt");
  const reference = document.querySelector<HTMLElement>(".reference");
  const catalog = new Map<string, string>(JSON.parse(reference?.dataset.catalog ?? "[]"));
  const links = document.querySelectorAll<HTMLAnchorElement>("[data-whatsapp]");
  let topic = readService(new URL(location.href));
  let plan: string | undefined;

  function update() {
    const slug = reference?.querySelector<HTMLInputElement>("input[name=project]")?.value;
    const project = slug ? catalog.get(slug) : dock.dataset.case;
    const service = services.find(s => s.slug === topic);
    const subject = plan || service?.[pt ? "pt" : "en"].label || project;
    const text = pt
      ? "Olá, Melky! " + (subject ? "Gostaria de conversar sobre " + subject + "." : "Podemos conversar?")
      : "Hi Melky! " + (subject ? "I'd like to discuss " + subject + "." : "Could we talk?");
    const url = new URL("https://wa.me/5564992295863");
    url.searchParams.set("text", text);
    links.forEach(link => link.href = url.href);
  }
  update();
  reference?.addEventListener("projectclear", update);
  document.querySelector(".network")?.addEventListener("servicerestore", () => {
    topic = readService(new URL(location.href));
    plan = undefined;
    update();
  });
  document.querySelectorAll<HTMLElement>("#services [data-service], #services a[data-topic], #prices a[data-plan]").forEach(el => {
    // Snapshot public identifiers from the rendered catalog before any interaction.
    const { plan: name, topic: answer, service } = el.dataset;
    el.addEventListener("click", () => {
      plan = name;
      if (!name) topic = answer ?? service ?? null;
      update();
    });
  });

  function close() {
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.onclick = () => {
    update();
    toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
  };
  dock.onkeydown = event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      close();
      toggle.focus();
    }
  };
  function dismiss(event: Event) {
    if (!dock.contains(event.target as Node)) close();
  }
  document.addEventListener("focusin", dismiss);
  document.addEventListener("pointerdown", dismiss);
  const mobile = matchMedia("(max-width: 960px)");

  const intro = document.querySelector(".hero, article h1")!;
  const end = document.querySelector("#contato, #contact, footer")!;
  const rates = document.querySelector("#prices .price")?.parentElement;
  function visibility() {
    const atPrices = !!rates && rates.getBoundingClientRect().top <= innerHeight;
    dock.classList.toggle("at-prices", atPrices);
    dock.hidden = intro.getBoundingClientRect().bottom > 0 ||
      end.getBoundingClientRect().top <= innerHeight ||
      (mobile.matches && atPrices) ||
      !!document.querySelector("dialog[open]");
    if (dock.hidden) close();
    else update();
  }
  const observer = new IntersectionObserver(visibility);
  observer.observe(intro);
  observer.observe(end);
  if (rates) observer.observe(rates);
  mobile.addEventListener("change", () => {
    close();
    visibility();
  });
  const dialogs = new MutationObserver(visibility);
  dialogs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
}
