export function readProject(url: URL, catalog: ReadonlyMap<string, string>): string | null {
  const values = url.searchParams.getAll("project");
  return values.length === 1 && catalog.has(values[0]) ? values[0] : null;
}

export function initProject(form: HTMLFormElement) {
  const row = form.querySelector<HTMLElement>(".reference")!;
  const catalog = new Map<string, string>(JSON.parse(row.dataset.catalog!));
  const slug = readProject(new URL(location.href), catalog);

  function clear() {
    if (!slug) return;
    row.hidden = true;
    row.querySelector("input")?.remove();
    row.dispatchEvent(new Event("projectclear"));
    const url = new URL(location.href);
    url.searchParams.delete("project");
    history.replaceState(history.state, "", url);
  }

  if (slug) {
    const field = document.createElement("input");
    field.type = "hidden";
    field.name = "project";
    field.value = slug;
    row.append(field);
    row.querySelector("span")!.textContent = catalog.get(slug)!;
    row.hidden = false;
    row.querySelector("button")!.onclick = () => {
      if (form.matches("[aria-busy=true]")) return;
      clear();
      form.querySelector<HTMLInputElement>("[name=name]")!.focus();
    };
  }
  return clear;
}
