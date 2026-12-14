export function initBooking(): void {
  const dialog = document.querySelector<HTMLDialogElement>("#booking");
  if (!dialog?.showModal) return;
  const mobile = matchMedia("(max-width: 960px)");
  const template = dialog.querySelector("template")!;
  document.querySelectorAll<HTMLAnchorElement>("a[data-booking]").forEach(link => {
    link.addEventListener("click", event => {
      if (mobile.matches || event.defaultPrevented || event.button !== 0 ||
          event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      link.focus({ preventScroll: true });
      dialog.showModal();
      dialog.append(template.content.cloneNode(true));
    });
  });
  dialog.querySelector("button")!.onclick = () => dialog.close();
  dialog.onclose = () => dialog.querySelector("iframe")?.remove();
  mobile.addEventListener("change", () => {
    if (mobile.matches) dialog.close();
  });
}
