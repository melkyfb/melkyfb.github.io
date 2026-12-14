import { initProject } from "./project-context";

export function initContact(form: HTMLFormElement): void {
  const clearProject = initProject(form);
  const pt = document.documentElement.lang.startsWith("pt");
  const email = document.querySelector<HTMLAnchorElement>("#email")!;
  const message = form.querySelector("textarea")!;
  const submit = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
  const copyMessage = form.querySelector<HTMLButtonElement>("#copy-message")!;
  const status = document.querySelector<HTMLOutputElement>("#contact-status")!;

  async function copy(target: HTMLAnchorElement | HTMLTextAreaElement, feedback: Element) {
    feedback.textContent = "";
    try {
      await navigator.clipboard.writeText(target === message ? message.value : email.textContent!.trim());
      feedback.textContent = pt ? "Copiado." : "Copied.";
    } catch {
      if (target === message) message.select();
      else {
        const selection = window.getSelection();
        selection?.selectAllChildren(email);
      }
      feedback.textContent = pt ? "Copie o texto selecionado." : "Copy the selected text.";
    }
  }
  const copyEmail = document.querySelector<HTMLButtonElement>("#copy")!;
  copyEmail.addEventListener("click", () =>
    copy(email, document.querySelector("#copy-status")!));
  copyEmail.hidden = false;
  copyMessage.onclick = () => copy(message, form.querySelector("#message-status")!);

  const fields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[required]"));
  for (const field of fields) {
    const error = document.createElement("span");
    error.id = field.name + "-error";
    field.after(error);
    field.oninput = () => {
      error.textContent = "";
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    };
  }
  form.noValidate = true;
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (form.matches("[aria-busy=true]")) return;
    status.replaceChildren();
    const invalid = fields.filter(field => !field.validity.valid || !field.value.trim());
    for (const field of invalid) {
      const error = document.getElementById(field.name + "-error")!;
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", error.id);
      error.textContent = field.validity.typeMismatch
        ? (pt ? "Digite um e-mail válido." : "Enter a valid email address.")
        : (pt ? "Preencha este campo." : "Complete this field.");
    }
    if (invalid.length) return invalid[0].focus();

    const data = new FormData(form);
    if (!data.get("access_key")) {
      copyMessage.hidden = false;
      status.value = pt ? "Copie a mensagem para o seu e-mail." : "Copy the message into your email.";
      email.click();
      return;
    }
    form.setAttribute("aria-busy", "true");
    submit.disabled = true;
    for (const field of fields) field.readOnly = true;
    status.value = pt ? "Enviando…" : "Sending…";
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.action, {
        method: "POST", body: data, signal: controller.signal,
      });
      if (!response.ok || (await response.json()).success !== true) throw Error();
      form.reset();
      clearProject();
      status.value = pt ? "Mensagem enviada." : "Message sent.";
    } catch {
      const feedback = controller.signal.aborted
        ? (pt ? "Não houve confirmação do envio." : "Delivery could not be confirmed.")
        : (pt ? "Falha no envio." : "Could not send.");
      const link = document.createElement("a");
      link.href = email.href;
      link.textContent = email.textContent;
      status.replaceChildren(feedback + " ", link);
    } finally {
      window.clearTimeout(timer);
      for (const field of fields) field.readOnly = false;
      submit.disabled = false;
      form.removeAttribute("aria-busy");
    }
  };
  form.hidden = false;
}
