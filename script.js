const phone="5519981118181";
document.querySelectorAll("[data-whatsapp]").forEach(link=>{
 const service=link.dataset.service;
 const message=service ? "Olá, Aurélio! Gostaria de solicitar um orçamento para: "+service+"." : "Olá, Aurélio! Vim pelo site e gostaria de solicitar um orçamento.";
 link.href="https://wa.me/"+phone+"?text="+encodeURIComponent(message);
 link.target="_blank";link.rel="noopener";
});
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector("#nav");
if(toggle&&nav){
 toggle.addEventListener("click",()=>{
  const open=toggle.getAttribute("aria-expanded")!=="true";
  toggle.setAttribute("aria-expanded",String(open));
  toggle.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");
  nav.classList.toggle("open",open);
 });
 nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Abrir menu");}));
}