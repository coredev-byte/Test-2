// Quando tiver o WhatsApp, preencha com DDI+DDD (ex.: "5519999999999")
const WHATSAPP = "";

const $$ = s => document.querySelectorAll(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (WHATSAPP) $$("[data-contato]").forEach(a => a.href =
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá, Aurélio! Vim pelo site e quero um orçamento.")}`);

document.documentElement.classList.add("js");

const once = (els, cls, fn, threshold = .2) => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add(cls); fn?.(e.target); io.unobserve(e.target);
  }), { threshold });
  els.forEach(el => io.observe(el));
};

once($$(".reveal"), "in", null, .15);
once($$(".circuits li"), "on", null, .7);

once($$("[data-count]"), "counted", el => {
  if (reduce) return;
  const end = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = performance.now();
  const tick = t => {
    const p = Math.min(1, (t - t0) / 1400);
    el.textContent = (end * (1 - (1 - p) ** 3)).toFixed(dec).replace(".", ",");
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, .6);

// antes e depois: faz uma demonstração e para assim que a pessoa tocar
const box = document.querySelector(".compare"), range = box.querySelector("input");
let touched = false;
const setPos = v => box.style.setProperty("--pos", v + "%");
range.addEventListener("input", () => { touched = true; setPos(range.value); });
range.addEventListener("pointerdown", () => touched = true);
once([box], "seen", () => {
  if (reduce) return;
  const t0 = performance.now();
  const demo = t => {
    if (touched) return;
    const p = Math.min(1, (t - t0) / 2400), v = 50 + Math.sin(p * Math.PI * 2) * 32;
    setPos(v); range.value = v;
    if (p < 1) requestAnimationFrame(demo);
  };
  requestAnimationFrame(demo);
}, .6);

// barra de progresso + parallax das fotos
const bar = document.querySelector(".progress i"), par = $$("[data-parallax]");
let queued = false;
const onScroll = () => {
  queued = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  if (reduce) return;
  par.forEach(img => {
    const r = img.parentElement.getBoundingClientRect();
    const d = (r.top + r.height / 2 - innerHeight / 2) * -img.dataset.parallax;
    img.style.translate = `0 ${Math.max(-r.height * .05, Math.min(r.height * .05, d))}px`;
  });
};
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// status pelo horário de Campinas
const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", hourCycle: "h23" })
  .formatToParts(new Date()).map(x => [x.type, x.value]));
const open = !["Sat", "Sun"].includes(p.weekday) && +p.hour >= 8 && +p.hour < 17;
const st = document.getElementById("status");
st.textContent = open ? "Em horário de atendimento" : "Fora do horário: deixe sua mensagem";
st.classList.toggle("open", open);
