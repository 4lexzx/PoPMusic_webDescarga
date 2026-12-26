/* PoP Music: web de descarga */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Barra y menú */
  const barra = $(".barra");
  const abre = $(".abre-menu");
  const menu = (si) => {
    barra.classList.toggle("abierta", si);
    abre.setAttribute("aria-expanded", String(si));
    abre.setAttribute("aria-label", si ? "Cerrar menú" : "Abrir menú");
  };
  abre.addEventListener("click", () => menu(!barra.classList.contains("abierta")));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => menu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && menu(false));
  const alBajar = () => barra.classList.toggle("baja", scrollY > 8);
  addEventListener("scroll", alBajar, { passive: true });
  alBajar();

  /* Letra de demostración: una palabra cada vez */
  const letras = $(".letras");
  const lineas = $$(".lineas li");
  const PASO = 330; // ms por palabra
  const PAUSA = 520; // ms entre líneas
  let total = 0;
  const tiempos = lineas.map((li) => {
    const palabras = $$("span", li);
    const inicio = total;
    total += palabras.length * PASO + PAUSA;
    return { li, palabras, inicio, fin: total };
  });
  const avance = $(".avance");
  const tocar = $(".tocar");
  let t = 0;
  let antes = 0;
  let cuadro = 0;
  let visible = false;
  let parada = false;

  const pinta = () => {
    avance.style.setProperty("--va", (t / total).toFixed(4));
    for (const l of tiempos) {
      const ahora = t >= l.inicio && t < l.fin;
      l.li.classList.toggle("ahora", ahora);
      if (ahora) l.palabras.forEach((p, i) => p.classList.toggle("on", t >= l.inicio + i * PASO));
    }
  };
  const anda = (ms) => {
    t += Math.min(ms - antes, 100);
    antes = ms;
    if (t >= total) {
      t = 0;
      letras.dataset.tono = String((Number(letras.dataset.tono) + 1) % 3);
    }
    pinta();
    cuadro = requestAnimationFrame(anda);
  };
  const ajusta = () => {
    const suena = visible && !parada;
    letras.classList.toggle("parada", !suena);
    tocar.setAttribute("aria-label", parada ? "Reproducir la demostración" : "Pausar la demostración");
    cancelAnimationFrame(cuadro);
    if (suena) {
      antes = performance.now();
      cuadro = requestAnimationFrame(anda);
    }
  };
  tocar.addEventListener("click", () => {
    parada = !parada;
    ajusta();
  });
  tiempos.forEach((l) =>
    $("button", l.li).addEventListener("click", () => {
      t = l.inicio;
      parada = false;
      pinta();
      ajusta();
    })
  );
  parada = quieto;
  if (quieto) t = tiempos[1].inicio - PAUSA;
  pinta();
  ajusta();
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    ajusta();
  }).observe(letras);

  /* Galería: flechas y arrastre con el ratón */
  const galeria = $(".galeria");
  const flechas = $$("[data-mueve]");
  const topes = () => {
    flechas[0].disabled = galeria.scrollLeft < 4;
    flechas[1].disabled = galeria.scrollLeft > galeria.scrollWidth - galeria.clientWidth - 4;
  };
  const ancho = () => galeria.children[1].offsetLeft - galeria.children[0].offsetLeft;
  flechas.forEach((b) =>
    b.addEventListener("click", () =>
      galeria.scrollBy({ left: Number(b.dataset.mueve) * ancho() * Math.max(1, Math.floor(innerWidth / ancho()) - 2), behavior: quieto ? "auto" : "smooth" })
    )
  );
  galeria.addEventListener("scroll", topes, { passive: true });
  addEventListener("resize", topes);
  topes();
  let desde = null;
  galeria.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button === 0) desde = { x: e.clientX, s: galeria.scrollLeft };
  });
  addEventListener("pointermove", (e) => {
    if (!desde) return;
    galeria.classList.add("arrastra");
    galeria.scrollLeft = desde.s - (e.clientX - desde.x);
  });
  const suelta = () => {
    if (!desde) return;
    desde = null;
    if (!galeria.classList.contains("arrastra")) return;
    const i = Math.round(galeria.scrollLeft / ancho());
    galeria.scrollTo({ left: i * ancho(), behavior: quieto ? "auto" : "smooth" });
    setTimeout(() => !desde && galeria.classList.remove("arrastra"), 450);
  };
  addEventListener("pointerup", suelta);
  addEventListener("pointercancel", suelta);

  /* Las cosas aparecen al llegar a ellas */
  if (!quieto) {
    const grupo = (sel, paso = 0, estilo = {}) =>
      $$(sel).forEach((el, i) => {
        el.classList.add("ve");
        el.style.setProperty("--d", (i * paso) + "ms");
        for (const k in estilo) el.style.setProperty(k, estilo[k]);
      });
    grupo(".letras .texto > *", 90, { "--dx": "-40px", "--dy": "0px" });
    grupo(".lineas li", 80, { "--dx": "60px", "--dy": "0px" });
    grupo(".cabeza > *, #funciones h2, #descargar h2, #descargar .entrada", 0);
    grupo(".shot", 0, { "--dx": "90px", "--dy": "0px", "--es": ".94" });
    $$(".shot").forEach((el, i) => el.style.setProperty("--d", Math.min(i, 6) * 80 + "ms"));
    grupo(".funciones li", 0, { "--dy": "56px" });
    $$(".funciones li").forEach((el, i) => el.style.setProperty("--d", (i % 3) * 90 + "ms"));
    grupo(".tarjeta", 120, { "--dy": "70px", "--es": ".96" });
    grupo("#funciones .nota", 0, { "--dy": "20px" });
    const ojo = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const lista = e.target.matches(".galeria") ? $$(".shot") : [e.target];
          lista.forEach((el) => el.classList.add("ya"));
          ojo.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -9% 0px" }
    );
    $$(".ve:not(.shot)").forEach((el) => ojo.observe(el));
    ojo.observe(galeria);
    document.documentElement.classList.add("anima");
  }

  /* Pestañas de la versión de PC */
  const pestanas = $$("[role=tab]");
  let actual = 0;
  const bola = $(".burbuja");
  const burbuja = () => {
    bola.style.setProperty("--x", pestanas[actual].offsetLeft + "px");
    bola.style.setProperty("--w", pestanas[actual].offsetWidth + "px");
  };
  new ResizeObserver(burbuja).observe(bola.parentElement);
  document.fonts?.ready.then(burbuja);
  burbuja();
  const elige = (n, foco) => {
    actual = n;
    burbuja();
    pestanas.forEach((p, i) => {
      p.setAttribute("aria-selected", String(i === n));
      p.tabIndex = i === n ? 0 : -1;
      const v = $("#" + p.getAttribute("aria-controls"));
      v.classList.toggle("activa", i === n);
    });
    if (foco) pestanas[n].focus();
  };
  pestanas.forEach((p, i) => {
    p.addEventListener("click", () => elige(i));
    p.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) elige((i + d + pestanas.length) % pestanas.length, true);
    });
  });

  /* Versión y tamaño reales de lo último publicado */
  fetch("/api/version")
    .then((r) => (r.ok ? r.json() : {}))
    .then((d) =>
      $$("[data-version]").forEach((p) => {
        const v = d[p.dataset.version];
        if (v) p.textContent = `Versión ${v.version}, ${(v.size / 1048576).toFixed(1).replace(".", ",")} MB`;
      })
    )
    .catch(() => {});

  /* Aviso al descargar */
  const aviso = $(".aviso");
  let reloj = 0;
  $$('a[href^="/api/download"]').forEach((a) =>
    a.addEventListener("click", () => {
      aviso.textContent = a.href.includes("windows") ? "Descargando el instalador para Windows" : "Descargando PoP Music para Android";
      aviso.classList.add("ver");
      clearTimeout(reloj);
      reloj = setTimeout(() => aviso.classList.remove("ver"), 4000);
    })
  );
})();
