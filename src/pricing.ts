export const end = Date.parse("2027-01-07T03:00:00Z");

export function prices(lang: "pt" | "en", now: number): [string, string, string] {
  if (lang === "pt") return now < end
    ? ["R$ 190", "R$ 540", "R$ 1.360"]
    : ["R$ 350", "Sob consulta", "Sob consulta"];
  return now < end
    ? ["US$ 50", "US$ 140", "US$ 360"]
    : ["US$ 90", "Request a quote", "Request a quote"];
}

export function initPricing(): void {
  const offers = document.querySelectorAll<HTMLElement>("[data-offer]");
  if (!offers.length) return;
  const lang = document.documentElement.lang.startsWith("pt") ? "pt" : "en";
  let timer: number;
  function refresh() {
    window.clearTimeout(timer);
    const now = Date.now();
    const rates = prices(lang, now);
    document.querySelectorAll<HTMLElement>("[data-rate]").forEach(el => {
      el.textContent = rates[Number(el.dataset.rate)];
    });
    offers.forEach(el => el.hidden = now >= end);
    if (now < end) timer = window.setTimeout(refresh, Math.min(end - now, 86400000));
  }
  refresh();
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", refresh);
}
