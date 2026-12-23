// Interações e animações do site Aurélio Campinas
const WHATSAPP = "5519981118181";
const $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = matchMedia("(max-width: 820px), (pointer: coarse)").matches;

if (WHATSAPP) $$("[data-contato]").forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Olá, Aurélio! Vim pelo site e quero um orçamento.")}`;
});
document.documentElement.classList.add("js");

const observe = (elements, callback, threshold=.15) => {
  if (!("IntersectionObserver" in window) || reduce) {
    elements.forEach(el => callback(el));
    return;
  }
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    callback(entry.target);
    io.unobserve(entry.target);
  }), {threshold, rootMargin:"0px 0px -5% 0px"});
  elements.forEach(el => io.observe(el));
};

// Entradas suaves por scroll com atraso progressivo nos grupos.
observe($$(".reveal"), el => el.classList.add("in"), .12);
observe($$(".circuits li"), (el, index) => el.classList.add("on"), .12);
const stats = $$(".stats>div");
stats.forEach((el,i)=>el.style.transitionDelay = reduce ? "0ms" : `${i*100}ms`);
observe(stats, el => el.classList.add("in"), .18);
const footer = document.querySelector("footer");
if (footer) observe([footer], el => el.classList.add("footer-in"), .08);

// Contadores entram em cena quando os números chegam à área visível.
observe($$("[data-count]"), el => {
  if (reduce) return;
  const end=+el.dataset.count, dec=+(el.dataset.dec||0), start=performance.now(), duration=1350;
  const tick=now=>{
    const p=Math.min(1,(now-start)/duration), eased=1-Math.pow(1-p,3);
    el.textContent=(end*eased).toFixed(dec).replace(".",",");
    if(p<1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}, .6);

// Comparador: permanece estável e responde ao toque/arraste.
const box=document.querySelector(".compare"), range=box?.querySelector('input[type="range"]');
if(box && range){
  const beforeLabel=box.querySelector(".lbl.a"), afterLabel=box.querySelector(".lbl.d");
  const setPos=v=>{
    box.style.setProperty("--pos",v+"%");
    beforeLabel?.classList.toggle("is-hidden",Number(v)<22);
    afterLabel?.classList.toggle("is-hidden",Number(v)>78);
  };
  setPos(range.value);
  range.addEventListener("input",()=>setPos(range.value));
}

// Faixa contínua, progresso de leitura e parallax sutil em telas grandes.
const bar=document.querySelector(".progress i"), par=$$("[data-parallax]");
let queued=false;
const onScroll=()=>{
  queued=false;
  const max=document.documentElement.scrollHeight-innerHeight;
  if(bar) bar.style.transform=`scaleX(${max?scrollY/max:0})`;
  if(reduce || mobile){par.forEach(img=>img.style.translate="0 0");return;}
  par.forEach(img=>{
    const r=img.parentElement.getBoundingClientRect();
    const d=(r.top+r.height/2-innerHeight/2)*-(+img.dataset.parallax||.05);
    img.style.translate=`0 ${Math.max(-r.height*.045,Math.min(r.height*.045,d))}px`;
  });
};
addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}},{passive:true});
addEventListener("resize",onScroll,{passive:true});
onScroll();

// Status de atendimento no fuso de Campinas.
const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",hour:"numeric",hourCycle:"h23"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
const isOpen=!("Sat Sun".split(" ").includes(parts.weekday)) && +parts.hour>=8 && +parts.hour<17;
const status=document.getElementById("status");
if(status){status.textContent=isOpen?"Em horário de atendimento":"Fora do horário: deixe sua mensagem";status.classList.toggle("open",isOpen);}


// Navegação fixa com estado visual ao rolar.
const header=document.querySelector(".top");
const syncHeader=()=>{
  if(!header)return;
  header.classList.toggle("scrolled",window.scrollY>18);
};
syncHeader();
addEventListener("scroll",syncHeader,{passive:true});

// Mensagens de orçamento contextualizadas para cada serviço.
$$(".circuits li").forEach(card=>{
  const title=card.querySelector("h3")?.textContent?.trim();
  const link=card.querySelector(".service-cta");
  if(link && title){
    const message=`Olá, Aurélio! Gostaria de saber mais sobre: ${title}.`;
    link.href=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
    link.setAttribute("aria-label",`Consultar sobre ${title} pelo WhatsApp`);
  }
});

// Entrada escalonada dos serviços: cada cartão ganha vida ao entrar no viewport.
if("IntersectionObserver" in window && !reduce){
  const serviceObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        const card=entry.target;
        const index=$$(".circuits li").indexOf(card);
        card.style.transitionDelay=`${Math.max(0,index%2)*100}ms`;
        card.classList.add("on");
        serviceObserver.unobserve(card);
      }
    });
  },{threshold:.16,rootMargin:"0px 0px -4% 0px"});
  $$(".circuits li").forEach(card=>serviceObserver.observe(card));
}


// Menu clássico de três linhas: abre, fecha e recolhe ao navegar.
const menuButton=document.querySelector(".menu-toggle");
const siteNav=document.querySelector("#site-nav");
if(menuButton && siteNav){
  const closeMenu=()=>{
    header?.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded","false");
    menuButton.setAttribute("aria-label","Abrir menu");
  };
  menuButton.addEventListener("click",()=>{
    const open=menuButton.getAttribute("aria-expanded")!=="true";
    header?.classList.toggle("menu-open",open);
    menuButton.setAttribute("aria-expanded",String(open));
    menuButton.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");
  });
  siteNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu()});
  document.addEventListener("click",event=>{
    if(!header?.contains(event.target))closeMenu();
  });
}
