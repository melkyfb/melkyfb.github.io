import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initNavigation } from "./navigation";
initNavigation();
const pt = document.documentElement.lang.startsWith("pt");
const header = document.querySelector("header")!;
function pin() {
  header.classList.toggle("pinned", scrollY > 25);
}
addEventListener("scroll", pin, { passive: true });
pin();
if (document.querySelector(".hero")) {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".intro", { opacity: 0, y: 16, duration: 0.6 });
    gsap.to(".hero img", {
      yPercent: 8,
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }
  const time = document.querySelector("time")!;
  function tick() {
    time.textContent = new Date().toLocaleTimeString(pt ? "pt-BR" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    });
  }
  tick();
  setInterval(tick, 30000);
  const map = document.querySelector<HTMLButtonElement>("#map")!;
  const initial = map.innerText;
  map.onclick = () => {
    const city = map.parentElement!;
    const frame = city.querySelector("iframe");
    if (frame) frame.remove();
    else {
      const iframe = document.createElement("iframe");
      iframe.title = "Goiânia";
      iframe.src =
        "https://www.openstreetmap.org/export/embed.html?bbox=-49.31,-16.73,-49.21,-16.62&layer=mapnik";
      city.prepend(iframe);
    }
    map.setAttribute("aria-pressed", String(!frame));
    map.innerText = frame ? initial : pt ? "Voltar à foto" : "Back to photo";
  };
  const email = document.querySelector("#email")!.textContent!;
  const copy = document.querySelector<HTMLButtonElement>("#copy")!;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      copy.textContent = pt ? "Copiado" : "Copied";
    } catch {
      window.prompt("E-mail", email);
    }
    setTimeout(() => (copy.textContent = pt ? "Copiar" : "Copy"), 1900);
  };
  const form = document.querySelector("form")!;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (!fd.get("access_key")) {
      location.href =
        "mailto:" +
        email +
        "?subject=Melky.tech&body=" +
        encodeURIComponent(
          [fd.get("name"), fd.get("email"), fd.get("message")].join("\n"),
        );
      return;
    }
    const b = form.querySelector("button")!,
      out = form.querySelector("output")!;
    b.disabled = true;
    try {
      const r = await fetch(form.action, { method: "POST", body: fd });
      if (!(await r.json()).success) throw Error();
      form.reset();
      out.value = pt ? "Mensagem enviada." : "Message sent.";
    } catch {
      out.value = pt
        ? "Falha no envio. Use o e-mail ao lado."
        : "Could not send. Please email me directly.";
    } finally {
      b.disabled = false;
    }
  };
}
