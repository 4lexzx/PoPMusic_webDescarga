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

  /* Las cosas aparecen al llegar a ellas, cada vez que se baja */
  if (!quieto) {
    const alto = 0.78; // altura de la pantalla en la que empiezan a aparecer
    const pares = []; // [lo que se vigila, lo que aparece]
    const grupo = (sel, turno, estilo) =>
      $$(sel).forEach((el, i) => {
        el.classList.add("ve");
        el.style.setProperty("--d", turno(i) + "ms");
        for (const k in estilo) el.style.setProperty(k, estilo[k]);
      });
    // Títulos palabra por palabra, como la letra
    $$("main h2").forEach((h) => {
      const palabras = h.textContent.trim().split(/\s+/);
      h.setAttribute("aria-label", palabras.join(" "));
      h.innerHTML = palabras.map((p, i) => `<span class="ve" aria-hidden="true" style="--d:${i * 90}ms;--dy:.7em">${p}</span>`).join(" ");
      pares.push([h, $$("span", h)]);
    });
    grupo(".letras .texto p, .mando", (i) => 200 + i * 140, { "--dx": "-90px", "--dy": "0px" });
    grupo(".lineas li", (i) => i * 110, { "--dx": "140px", "--dy": "0px" });
    grupo(".cabeza p, #descargar .entrada", () => 220, { "--dy": "40px" });
    grupo(".pestanas", () => 320, { "--dy": "40px", "--es": ".9" });
    grupo(".shot figure", (i) => Math.min(i, 7) * 110, { "--dx": "200px", "--dy": "0px", "--es": ".86" });
    grupo(".funciones li", (i) => (innerWidth > 680 ? (i % 3) * 130 : 0), { "--dy": "90px" });
    grupo(".tarjeta", (i) => i * 160, { "--dy": "120px", "--es": ".92" });
    grupo(".tarjeta li", (i) => 350 + (i % 3) * 120, { "--dx": "40px", "--dy": "0px" });
    grupo("#funciones .nota", () => 0, { "--dy": "40px" });
    pares.push([galeria, $$(".shot figure")]);
    pares.push([$(".letras .texto"), $$(".letras .texto p, .mando")]);
    pares.push([$(".lineas"), $$(".lineas li")]);
    if (innerWidth > 820) pares.push([$(".tarjetas"), $$(".tarjeta, .tarjeta li")]);
    else $$(".tarjeta").forEach((t) => pares.push([t, [t, ...$$("li", t)]]));
    const enGrupo = new Set(pares.flatMap((p) => p[1]));
    $$(".ve").forEach((el) => enGrupo.has(el) || pares.push([el, [el]]));

    const de = new Map(pares);
    const pon = (el, si) => de.get(el).forEach((x) => x.classList.toggle("ya", si));
    // Entra al pasar la línea; se guarda otra vez solo cuando ya salió por abajo
    const entra = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && pon(e.target, true)), {
      rootMargin: `99999px 0px -${Math.round((1 - alto) * 100)}% 0px`,
    });
    const sale = new IntersectionObserver((es) => es.forEach((e) => !e.isIntersecting && pon(e.target, false)), {
      rootMargin: "99999px 0px 0px 0px",
    });
    de.forEach((_, el) => {
      entra.observe(el);
      sale.observe(el);
    });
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

  /* Las capturas se preparan de una en una, antes de llegar a ellas */
  addEventListener("load", async () => {
    for (const img of $$('img[loading="lazy"]')) {
      img.loading = "eager";
      await img.decode().catch(() => {});
    }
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
