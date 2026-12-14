export function initNavigation(): void {
  const header = document.querySelector("header")!;
  const menu = header.querySelector<HTMLButtonElement>("#menu")!;
  const panel = header.querySelector<HTMLDialogElement>("#panel")!;
  const links = header.querySelector(".links")!;
  const languages = header.querySelector(".languages")!;
  const mobile = matchMedia("(max-width: 960px)");

  new ResizeObserver(() => {
    document.documentElement.style.scrollPaddingTop = header.offsetHeight + 12 + "px";
  }).observe(header);

  function focusSection(align = false) {
    const target = document.getElementById(location.hash.slice(1));
    const heading = target?.querySelector("h2");
    if (target?.matches("section") && heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      if (align) {
        // Wait for text reflow and the dialog's scroll lock to clear.
        document.fonts.ready.then(() => requestAnimationFrame(() => {
          if (document.activeElement === heading && location.hash === "#" + target.id) {
            heading.scrollIntoView({ block: "start", behavior: "instant" });
          }
        }));
      }
    }
  }
  addEventListener("pageshow", event => {
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (!event.persisted && navigation?.type === "navigate") focusSection(true);
  });
  let selectedHash = "";
  addEventListener("hashchange", () => {
    focusSection(selectedHash === location.hash);
    selectedHash = "";
  });

  if (!panel.showModal) return;
  function layout() {
    menu.hidden = !mobile.matches;
    if (mobile.matches) panel.append(links, languages);
    else {
      panel.close();
      menu.before(links, languages);
    }
  }
  layout();
  mobile.addEventListener("change", layout);
  menu.onclick = () => {
    panel.showModal();
    menu.setAttribute("aria-expanded", "true");
  };
  panel.onclose = () => menu.setAttribute("aria-expanded", "false");
  panel.querySelector("button")!.onclick = () => panel.close();
  panel.addEventListener("click", event => {
    const link = (event.target as Element).closest("a");
    if (!link || event.defaultPrevented) return;
    panel.close();
    if (!link.hash || link.pathname !== location.pathname) return;
    if (link.hash === location.hash) focusSection(true);
    else selectedHash = link.hash;
  });
}
