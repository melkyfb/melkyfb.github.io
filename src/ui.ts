import { initBooking } from "./booking";
import { initContactLinks } from "./contact-links";
import { initPricing } from "./pricing";
import { initServices } from "./service-map";
import { initLanguage } from "./language";
import { initContact } from "./contact";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initNavigation } from "./navigation";
import { initProjectLinks } from "./project-context";
initNavigation();
initProjectLinks();
const form = document.querySelector("form");
initLanguage(form);
initServices();
initPricing();
initBooking();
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
}
const time = document.querySelector("time");
if (time) {
  const tick = () => {
    time.textContent = new Date().toLocaleTimeString(pt ? "pt-BR" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "America/Sao_Paulo",
    });
  };
  tick();
  setInterval(tick, 30000);
}
const map = document.querySelector<HTMLButtonElement>("#map");
if (map) {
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
}
if (form) initContact(form);
initContactLinks();
