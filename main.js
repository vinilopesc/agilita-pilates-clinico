// Agilità Pilates Clínico — interações da home

// Header com sombra ao rolar
const header = document.querySelector("[data-header]");
const heroMedia = document.querySelector(".hero-media");
const whatsFloat = document.querySelector(".whats-float");
const mobile = window.matchMedia("(max-width: 860px)");
const onScroll = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
  // No mobile, o botão flutuante só aparece depois da primeira dobra
  const inHero = heroMedia.getBoundingClientRect().bottom > window.innerHeight * 0.6;
  whatsFloat.classList.toggle("is-hidden", mobile.matches && inHero);
  updateFloatTheme();
};

// Botão do WhatsApp troca de cor conforme o fundo da seção que está atrás dele
function updateFloatTheme() {
  const r = whatsFloat.getBoundingClientRect();
  const behind = document
    .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    .find((el) => !whatsFloat.contains(el));
  whatsFloat.classList.toggle("on-dark", Boolean(behind && behind.closest(".team, .contact, .site-footer") && !behind.closest(".map-frame")));
}
mobile.addEventListener("change", onScroll);
window.addEventListener("resize", onScroll, { passive: true });
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Menu mobile
const toggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const setMenu = (open) => {
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
};
toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

// Revelar elementos ao entrar na tela
const items = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  items.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
    io.observe(el);
  });
} else {
  items.forEach((el) => el.classList.add("is-visible"));
}

// Carrossel do espaço
document.querySelectorAll("[data-carousel]").forEach((root) => {
  const track = root.querySelector("[data-carousel-track]");
  const slides = [...track.children];
  const prev = root.querySelector("[data-carousel-prev]");
  const next = root.querySelector("[data-carousel-next]");
  const dotsWrap = root.querySelector("[data-carousel-dots]");
  const offset = (i) => slides[i].offsetLeft - slides[0].offsetLeft;
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  let dots = [];
  // Um ponto por posição de rolagem: depende de quantas fotos cabem na tela
  const build = () => {
    const perView = Math.max(1, Math.round(track.clientWidth / slides[0].getBoundingClientRect().width));
    const pages = Math.max(1, slides.length - perView + 1);
    if (dots.length === pages) return;
    dotsWrap.replaceChildren();
    dots = Array.from({ length: pages }, (_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "carousel-dot";
      b.setAttribute("aria-label", `Ir para a foto ${i + 1}`);
      b.addEventListener("click", () => track.scrollTo({ left: offset(i), behavior: "smooth" }));
      dotsWrap.appendChild(b);
      return b;
    });
  };
  const current = () => {
    if (track.scrollLeft >= maxScroll() - 2) return dots.length - 1;
    let best = 0;
    for (let i = 1; i < dots.length; i++) {
      if (Math.abs(offset(i) - track.scrollLeft) < Math.abs(offset(best) - track.scrollLeft)) best = i;
    }
    return best;
  };
  const update = () => {
    build();
    const c = current();
    dots.forEach((d, i) => (i === c ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll() - 2;
  };
  const step = (dir) => track.scrollBy({ left: dir * (slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0)), behavior: "smooth" });
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });
  track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
});

// Ano no rodapé
document.querySelector("[data-year]").textContent = new Date().getFullYear();
