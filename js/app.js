/* =====================================================================
   RUTA DEL MATE: FUNCIONAMIENTO DEL CATÁLOGO
   ---------------------------------------------------------------------
   No hace falta tocar este archivo.
   - Datos del negocio, precios y promos: js/config.js
   - Productos: productos.json
   ===================================================================== */
(function () {
  "use strict";

  var C = window.CONFIG || {};
  var $ = function (sel) { return document.querySelector(sel); };
  var menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SALE = "cubic-bezier(.16, 1, .3, 1)";
  var SUAVE = "cubic-bezier(.25, 1, .5, 1)";
  var ENTRA_RAPIDO = "cubic-bezier(.7, 0, .84, 0)";

  var estado = {
    categoria: "todas",
    tipo: "",          // tipo dentro de la categoría (ej. "torpedos"); "" = todos
    texto: "",
    orden: "destacados",
    vista: leerGuardado("rdm-vista", "grilla"),
  };
  var productos = [];
  var nodos = new Map();   // id de producto -> <li> ya armado

  /* ---------- Utilidades ---------- */
  function leerGuardado(clave, defecto) {
    try { return localStorage.getItem(clave) || defecto; } catch (e) { return defecto; }
  }
  function guardar(clave, valor) {
    try { localStorage.setItem(clave, valor); } catch (e) { /* modo privado */ }
  }
  function normalizar(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  }
  function pesos(n) {
    return "$" + Math.round(Number(n) || 0).toLocaleString("es-AR");
  }
  function linkWhatsapp(mensaje) {
    var numero = String(C.whatsapp || "").replace(/\D/g, "");
    return "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensaje);
  }
  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function icono(id, clase) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", clase || "icono");
    svg.setAttribute("aria-hidden", "true");
    var use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#" + id);
    svg.appendChild(use);
    return svg;
  }
  function categorias() { return C.categorias || []; }
  function nombreCategoria(id) {
    var c = categorias().find(function (c) { return c.id === id; });
    return c ? c.nombre : "Todo";
  }
  function contar(id) {
    return productos.filter(function (p) { return p.categoria === id; }).length;
  }
  function textoCantidad(n) { return n === 1 ? "1 producto" : n + " productos"; }
  var flecha = function (d) {
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '"/></svg>';
  };

  /* ---------- Tipos dentro de una categoría (ej. Mates: torpedos, imperiales...) ---------- */
  function tiposDe(categoria) { return (C.tipos && C.tipos[categoria]) || []; }
  function tipoDe(p) {
    var nombre = normalizar(p.nombre), elegido = null;
    tiposDe(p.categoria).forEach(function (t) {
      var coincide = (t.palabras || []).some(function (w) { return nombre.indexOf(normalizar(w)) !== -1; });
      if (coincide && (!elegido || (t.prioridad || 0) > (elegido.prioridad || 0))) elegido = t;
    });
    if (elegido) return elegido.id;
    return tiposDe(p.categoria).length ? "otros" : "";
  }
  function nombreTipo(categoria, id) {
    if (id === "otros") return "Otros";
    var t = tiposDe(categoria).find(function (t) { return t.id === id; });
    return t ? t.nombre : "";
  }

  /* ---------- Productos: completar datos que faltan ---------- */
  // Cada producto tiene una o más "opciones" (colores o variantes), cada una con su precio y stock.
  function prepararProductos(lista) {
    var bajo = Number(C.stockBajo) || 0;
    function opcion(nombre, precio, stock, agotado, fotos) {
      var tieneStock = typeof stock === "number";
      var sinStock = !!agotado || (tieneStock && stock <= 0);
      return {
        nombre: String(nombre || "").trim(),
        fotos: Array.isArray(fotos) ? fotos : null,
        precio: Number(precio) > 0 ? Number(precio) : 0,   // 0 = precio a consultar
        agotado: sinStock,
        quedan: !sinStock && tieneStock && stock <= bajo ? stock : 0,
      };
    }
    // Con ocultarSinFoto, no se muestran los productos ni los colores que todavía no tienen foto.
    var conFotos = function (f) { return Array.isArray(f) && f.length > 0; };
    var ocultar = C.ocultarSinFoto !== false;
    var usados = {};   // para que cada producto tenga su link único
    return lista.map(function (p) {
      var opciones = (Array.isArray(p.variantes) && p.variantes.length)
        ? p.variantes
            .filter(function (v) { return !ocultar || conFotos(v.fotos) || conFotos(p.fotos); })
            .map(function (v) { return opcion(v.nombre, v.precio != null ? v.precio : p.precio, v.stock, v.agotado, v.fotos); })
        : (!ocultar || conFotos(p.fotos) ? [opcion("", p.precio, p.stock, p.agotado)] : []);
      return opciones.length ? { p: p, opciones: opciones } : null;
    }).filter(Boolean).map(function (x, i) {
      var p = x.p, opciones = x.opciones;
      var elegida = opciones.findIndex(function (o) { return !o.agotado; });
      if (elegida < 0) elegida = 0;
      var slug = normalizar(p.nombre).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "producto";
      if (usados[slug]) slug += "-" + (i + 1);
      usados[slug] = true;
      return Object.assign({}, p, {
        id: String(i),
        slug: slug,
        tipo: tipoDe(p),
        orden: i,
        opciones: opciones,
        elegida: elegida,
        agotado: opciones.every(function (o) { return o.agotado; }),
        precioOrden: opciones[elegida].precio,
        clave: normalizar(p.nombre + " " + opciones.map(function (o) { return o.nombre; }).join(" ")),
      });
    });
  }

  /* ---------- Datos del negocio en la página ---------- */
  function cargarDatosNegocio() {
    document.querySelectorAll("[data-config]").forEach(function (n) {
      var v = C[n.getAttribute("data-config")];
      if (v) n.textContent = v; else if (n.tagName === "P") n.hidden = true;
    });

    if (C.logo) {
      var img = el("img");
      img.src = C.logo; img.alt = ""; img.width = 40; img.height = 40;
      $("#marcaLogo").replaceChildren(img);
      $("#marcaLogo").hidden = false;
    }

    // Foto real del mate en la portada (si no hay, queda el dibujo)
    if (C.fotoPortada) {
      var foto = $("#portadaFoto");
      foto.src = C.fotoPortada;
      foto.alt = "Mate artesanal de " + (C.nombre || "Ruta del Mate");
      foto.hidden = false;
      $(".portada__dibujo").remove();
    }

    armarCinta();

    var consulta = linkWhatsapp(C.mensajeConsulta || "Hola!");
    ["#flotante", "#pieWhatsapp", "#cabWhatsapp", "#portadaWhatsapp"].forEach(function (s) { $(s).href = consulta; });
    if (C.instagram) {
      var usuario = C.instagram.replace("@", "");
      $("#pieInstagram").href = $("#cabInstagram").href = "https://www.instagram.com/" + usuario + "/";
      $("#pieInstagramTexto").textContent = "@" + usuario;
    } else {
      $("#pieInstagram").hidden = true; $("#cabInstagram").hidden = true;
    }

    // Envíos
    var envios = $("#tablaEnvios");
    (C.envios || []).forEach(function (e) {
      var fila = el("div");
      fila.appendChild(el("dt", null, e.zona));
      fila.appendChild(el("dd", null, e.costo));
      fila.appendChild(el("dd", null, e.tiempo));
      envios.appendChild(fila);
    });

    // Pagos
    var pagos = $("#listaPagos");
    (C.pagos || []).forEach(function (p) {
      var fila = el("div", "fila-simple");
      fila.appendChild(el("dt", null, p.medio));
      if (p.detalle) fila.appendChild(el("dd", null, p.detalle));
      pagos.appendChild(fila);
    });

    // Local
    var horarios = C.horarios || [];
    horarios.forEach(function (h) { $("#horarios").appendChild(el("p", null, h)); });
    $("#pieHorarios").textContent = horarios.join(", ");
    if (C.mapa) $("#mapa").src = C.mapa; else $(".local__mapa").hidden = true;
    $("#comoLlegar").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.direccion || "");

    // Preguntas
    var acordeon = $("#acordeon");
    (C.preguntas || []).forEach(function (q) {
      var d = el("details", "pregunta");
      d.appendChild(el("summary", null, q.p));
      d.appendChild(el("p", "pregunta__resp", q.r));
      acordeon.appendChild(d);
    });
  }

  /* ---------- Barra de avisos en movimiento ---------- */
  function armarCinta() {
    var avisos = (C.avisos || []).filter(Boolean);
    $("#avisosSello").textContent = C.sello || "";
    var cinta = $("#avisosCinta");
    if (!avisos.length) { if (!C.sello) $("#avisos").hidden = true; return; }

    // Una "vuelta" con suficientes avisos para cubrir pantallas anchas
    var vuelta = [];
    while (vuelta.length < 8) vuelta = vuelta.concat(avisos);
    var copias = menosMovimiento ? 1 : 2;   // dos vueltas iguales = loop sin saltos
    for (var c = 0; c < copias; c++) {
      vuelta.forEach(function (t) {
        var s = el("span", "avisos__item", t);
        if (c > 0) s.setAttribute("aria-hidden", "true");
        cinta.appendChild(s);
      });
    }
    cinta.style.setProperty("--duracion-cinta", (vuelta.length * 4.5) + "s");
  }

  /* ---------- Mosaico, chips y menú de categorías ---------- */
  var demoras = [260, 340, 400, 450, 490, 520];

  function armarCategorias() {
    var mosaico = $("#mosaico"), chips = $("#chips"), menu = $("#menuCategorias");
    mosaico.replaceChildren(); chips.replaceChildren(); menu.replaceChildren();

    chips.appendChild(armarChip("todas", "Todo"));

    categorias().forEach(function (cat, i) {
      var n = contar(cat.id);
      chips.appendChild(armarChip(cat.id, cat.nombre));

      // Caja del mosaico
      var li = el("li", "mosaico__item");
      li.style.setProperty("--d", (menosMovimiento ? 0 : demoras[i] || 520) + "ms");
      var a = el("a", "caja caja--" + ((i % 5) + 1) + (cat.foto ? " caja--foto" : ""));
      a.href = "#categoria-" + cat.id;
      if (cat.foto) {
        var img = el("img", "caja__foto");
        img.src = cat.foto; img.alt = ""; img.decoding = "async";
        a.appendChild(img);
      } else {
        a.appendChild(icono("i-" + cat.id, "caja__icono"));
      }
      a.appendChild(el("span", "caja__nombre", cat.nombre));
      a.appendChild(el("span", "caja__cuenta", textoCantidad(n)));
      a.addEventListener("click", function (e) { e.preventDefault(); irACategoria(cat.id); });
      li.appendChild(a); mosaico.appendChild(li);

      // Fila del menú del celular
      var mi = el("li"), ma = el("a");
      ma.href = "#categoria-" + cat.id;
      ma.appendChild(icono("i-" + cat.id));
      ma.appendChild(el("span", null, cat.nombre));
      ma.appendChild(el("small", null, String(n)));
      ma.addEventListener("click", function (e) { e.preventDefault(); cerrarMenu(); irACategoria(cat.id); });
      mi.appendChild(ma); menu.appendChild(mi);
    });
  }

  function armarChip(id, nombre) {
    var b = el("button", "chip", nombre);
    b.type = "button";
    b.dataset.cat = id;
    b.setAttribute("aria-pressed", String(id === estado.categoria));
    b.addEventListener("click", function () {
      elegirCategoria(id);
      b.scrollIntoView({ behavior: menosMovimiento ? "auto" : "smooth", block: "nearest", inline: "center" });
    });
    return b;
  }

  function irACategoria(id) {
    elegirCategoria(id, true);
    $("#catalogo").scrollIntoView({ behavior: menosMovimiento ? "auto" : "smooth" });
  }

  function elegirCategoria(id, sinAnimar) {
    estado.categoria = id;
    estado.tipo = "";
    document.querySelectorAll("#chips .chip").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.cat === id));
    });
    history.replaceState(null, "", id === "todas" ? location.pathname + location.search : "#categoria-" + id);
    armarTipos(!sinAnimar);
    mostrar({ animar: !sinAnimar });
  }

  // Segunda fila de botones: los tipos de la categoría elegida (solo si tiene)
  function armarTipos(animar) {
    var caja = $("#tipos");
    var tipos = tiposDe(estado.categoria);
    caja.replaceChildren();
    if (!tipos.length) { caja.hidden = true; return; }
    var deLaCategoria = productos.filter(function (p) { return p.categoria === estado.categoria; });
    var lista = [{ id: "", nombre: "Todos" }].concat(tipos, [{ id: "otros", nombre: "Otros" }]);
    lista.forEach(function (t) {
      var n = t.id ? deLaCategoria.filter(function (p) { return p.tipo === t.id; }).length : deLaCategoria.length;
      if (!n) return;
      var b = el("button", "chip", t.nombre);
      b.type = "button";
      b.appendChild(el("span", "chip__cuenta", String(n)));
      b.setAttribute("aria-pressed", String(t.id === estado.tipo));
      b.addEventListener("click", function () {
        estado.tipo = t.id;
        caja.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        history.replaceState(null, "", "#categoria-" + estado.categoria + (t.id ? "/" + t.id : ""));
        b.scrollIntoView({ behavior: menosMovimiento ? "auto" : "smooth", block: "nearest", inline: "center" });
        mostrar({ animar: true });
      });
      caja.appendChild(b);
    });
    var estabaOculta = caja.hidden;
    caja.hidden = false;
    if (!estado.tipo) caja.scrollLeft = 0;
    if (animar && estabaOculta && !menosMovimiento && caja.animate) {
      caja.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }],
        { duration: 260, easing: SALE });
    }
  }

  /* ---------- Menú del celular ---------- */
  var ultimoFoco = null;
  function abrirMenu() {
    var m = $("#menu");
    ultimoFoco = document.activeElement;
    m.classList.add("abierto"); m.removeAttribute("inert"); m.setAttribute("aria-hidden", "false");
    $("#abrirMenu").setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    setTimeout(function () { m.querySelector(".menu__cerrar").focus(); }, 50);
  }
  function cerrarMenu() {
    var m = $("#menu");
    if (!m.classList.contains("abierto")) return;
    m.classList.remove("abierto"); m.setAttribute("inert", ""); m.setAttribute("aria-hidden", "true");
    $("#abrirMenu").setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    if (ultimoFoco) ultimoFoco.focus({ preventScroll: true });
  }

  /* ---------- Ficha de producto ---------- */
  function armarGaleria(p, fotos) {
    var galeria = el("div", "galeria");
    if (!fotos || !fotos.length) {
      // Sin foto todavía: el dibujo de su categoría en lugar de una foto vacía
      var vacia = el("div", "galeria__foto galeria__foto--vacia");
      vacia.appendChild(icono("i-" + p.categoria, "galeria__dibujo"));
      vacia.appendChild(el("span", "galeria__aviso", "Foto en camino"));
      galeria.appendChild(vacia);
      return galeria;
    }
    var pista = el("div", "galeria__pista");
    pista.setAttribute("role", "group");
    pista.setAttribute("aria-label", "Fotos de " + p.nombre);

    fotos.forEach(function (src, i) {
      var cuadro = el("div", "galeria__foto");
      var img = el("img");
      img.src = src;
      img.alt = p.nombre + (fotos.length > 1 ? ", foto " + (i + 1) + " de " + fotos.length : "");
      img.loading = "lazy"; img.decoding = "async";
      img.width = 800; img.height = 1000;
      img.addEventListener("error", function () { img.src = "fotos/sin-foto.svg"; }, { once: true });
      cuadro.appendChild(img); pista.appendChild(cuadro);
    });
    galeria.appendChild(pista);

    if (fotos.length > 1) {
      var puntos = el("div", "galeria__puntos");
      fotos.forEach(function (_, i) { puntos.appendChild(el("span", "galeria__punto" + (i === 0 ? " activo" : ""))); });
      galeria.appendChild(puntos);

      var ant = el("button", "galeria__flecha galeria__flecha--ant");
      var sig = el("button", "galeria__flecha galeria__flecha--sig");
      ant.type = sig.type = "button";
      ant.setAttribute("aria-label", "Foto anterior de " + p.nombre);
      sig.setAttribute("aria-label", "Foto siguiente de " + p.nombre);
      ant.innerHTML = flecha("M10 3 5 8l5 5");
      sig.innerHTML = flecha("M6 3l5 5-5 5");
      ant.disabled = true;
      var mover = function (dir) {
        pista.scrollBy({ left: dir * pista.clientWidth, behavior: menosMovimiento ? "auto" : "smooth" });
      };
      ant.addEventListener("click", function () { mover(-1); });
      sig.addEventListener("click", function () { mover(1); });
      galeria.appendChild(ant); galeria.appendChild(sig);

      var pendiente = false;
      pista.addEventListener("scroll", function () {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(function () {
          pendiente = false;
          var i = Math.round(pista.scrollLeft / pista.clientWidth);
          puntos.querySelectorAll(".galeria__punto").forEach(function (pt, j) { pt.classList.toggle("activo", i === j); });
          ant.disabled = i === 0;
          sig.disabled = i >= fotos.length - 1;
        });
      }, { passive: true });
    }

    return galeria;
  }

  // El precio de productos.json es el de EFECTIVO. El de lista (tarjeta) se calcula
  // para que, al restarle el descuento, vuelva a dar exacto el precio de efectivo.
  function precioLista(monto) {
    var d = Number(C.descuento) || 0;
    return d > 0 && d < 100 ? Math.round(monto / (1 - d / 100)) : monto;
  }

  function pintarPrecio(caja, efectivo) {
    caja.replaceChildren();
    var monto = efectivo ? precioLista(efectivo) : 0;
    if (!monto) {
      caja.appendChild(el("p", "precio__final precio__final--consultar", "Precio a consultar"));
      caja.appendChild(el("p", "precio__forma", "Escribinos y te lo pasamos"));
      return;
    }
    var d = Number(C.descuento) || 0;
    if (d > 0) {
      var lista = el("p", "precio__lista");
      lista.append("Lista ");
      lista.appendChild(el("s", null, pesos(monto)));
      caja.appendChild(lista);
      caja.appendChild(el("p", "precio__final", pesos(efectivo)));
      caja.appendChild(el("p", "precio__forma", C.textoDescuento || ("con " + d + "% de descuento")));
    } else {
      caja.appendChild(el("p", "precio__final", pesos(monto)));
    }
    if (C.cuotas) caja.appendChild(el("p", "precio__cuotas", C.cuotas));
  }

  function pintarBoton(boton, nombre, o) {
    boton.replaceChildren();
    boton.className = "boton " + (o.agotado ? "boton--linea" : "boton--claro");
    if (o.agotado) {
      boton.href = linkWhatsapp("Hola! Quería saber cuándo vuelve a haber: " + nombre);
      boton.append("Consultar reposición");
      boton.setAttribute("aria-label", "Consultar reposición de " + nombre);
      return;
    }
    boton.appendChild(icono("i-chat"));
    var texto;
    if (!o.precio) {
      boton.href = linkWhatsapp("Hola! Quería consultar el precio de: " + nombre);
      texto = el("span", null, "Consultar");
      texto.appendChild(el("span", "boton__largo", " por WhatsApp"));
      boton.setAttribute("aria-label", "Consultar el precio por WhatsApp: " + nombre);
    } else {
      boton.href = linkWhatsapp("Hola! Quiero pedir: " + nombre + " - " + pesos(precioLista(o.precio)));
      texto = el("span", null, "Pedir");
      texto.appendChild(el("span", "boton__largo", " por WhatsApp"));
      boton.setAttribute("aria-label", "Pedir por WhatsApp: " + nombre);
    }
    boton.appendChild(texto);
  }

  function armarFicha(p) {
    var li = el("li", "ficha");
    li.dataset.id = p.id;
    // Cada color puede tener sus fotos; si no tiene, se usan las del producto.
    var fotosDe = function (o) { return o.fotos && o.fotos.length ? o.fotos : (p.fotos || []); };
    var fotosActuales = fotosDe(p.opciones[p.elegida]);
    var galeria = armarGaleria(p, fotosActuales);
    var etiquetas = el("div", "etiquetas");
    galeria.appendChild(etiquetas);
    li.appendChild(galeria);
    var titulo = el("h3", "ficha__nombre");
    var enlace = el("a", "ficha__link", p.nombre);
    enlace.href = "#producto/" + p.slug;
    titulo.appendChild(enlace);
    li.appendChild(titulo);
    // Tocar la foto o el nombre abre la página del producto
    li.addEventListener("click", function (e) {
      var enFoto = e.target.closest(".galeria") && !e.target.closest("button");
      if (!enFoto && !e.target.closest(".ficha__link")) return;
      e.preventDefault();
      abrirProducto(p);
    });
    if (p.descripcion) li.appendChild(el("p", "ficha__desc", p.descripcion));

    // Colores / variantes
    var botonesOpcion = [];
    var conNombre = p.opciones.some(function (o) { return o.nombre; });
    if (conNombre) {
      var grupo = el("div", "opciones");
      grupo.setAttribute("role", "group");
      grupo.setAttribute("aria-label", "Opciones de " + p.nombre);
      p.opciones.forEach(function (o, i) {
        if (p.opciones.length === 1) {
          grupo.appendChild(el("span", "opcion opcion--sola" + (o.agotado ? " opcion--agotada" : ""), o.nombre));
          return;
        }
        var b = el("button", "opcion" + (o.agotado ? " opcion--agotada" : ""), o.nombre);
        b.type = "button";
        if (o.agotado) b.setAttribute("aria-label", o.nombre + ", agotado");
        b.addEventListener("click", function () {
          if (p.elegida === i) return;
          p.elegida = i;
          pintar(true);
        });
        botonesOpcion.push(b);
        grupo.appendChild(b);
      });
      li.appendChild(grupo);
    }

    var precio = el("div", "precio");
    precio.setAttribute("aria-live", "polite");
    li.appendChild(precio);
    var boton = el("a", "boton");
    boton.target = "_blank"; boton.rel = "noopener";
    li.appendChild(boton);

    function pintar(cambio) {
      var o = p.opciones[p.elegida];
      var nombre = p.nombre + (o.nombre ? " (" + o.nombre + ")" : "");
      botonesOpcion.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === p.elegida)); });

      var fotos = fotosDe(o);
      if (fotos !== fotosActuales) {
        fotosActuales = fotos;
        var nueva = armarGaleria(p, fotos);
        nueva.querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
        nueva.appendChild(etiquetas);
        li.replaceChild(nueva, galeria);
        galeria = nueva;
        if (cambio && !menosMovimiento && nueva.animate) {
          nueva.querySelector(".galeria__pista, .galeria__foto").animate(
            [{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: SALE });
        }
      }

      etiquetas.replaceChildren();
      if (o.agotado) etiquetas.appendChild(el("span", "etiqueta etiqueta--agotado", "Agotado"));
      if (o.quedan) etiquetas.appendChild(el("span", "etiqueta etiqueta--quedan", o.quedan === 1 ? "Queda 1" : "Quedan " + o.quedan));
      if (p.nuevo && !o.agotado) etiquetas.appendChild(el("span", "etiqueta", "Nuevo"));
      if (p.hechoAMano) etiquetas.appendChild(el("span", "etiqueta etiqueta--mano", "Hecho a mano"));
      etiquetas.hidden = !etiquetas.children.length;

      li.classList.toggle("ficha--agotada", o.agotado);
      pintarPrecio(precio, o.precio);
      pintarBoton(boton, nombre, o);

      if (cambio && !menosMovimiento && precio.animate) {
        precio.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }],
          { duration: 220, easing: SALE });
        if (etiquetas.children.length) {
          etiquetas.animate([{ opacity: 0, transform: "scale(.92)" }, { opacity: 1, transform: "none" }],
            { duration: 200, easing: SALE });
        }
      }
    }
    pintar(false);
    li._pintar = pintar;   // el detalle lo usa para mantener el mismo color elegido
    return li;
  }

  /* ---------- Aparición de las fichas al deslizar ---------- */
  var pasos = [0, 70, 120, 160, 190, 210];
  var observador = null;
  if (!menosMovimiento && "IntersectionObserver" in window) {
    observador = new IntersectionObserver(function (entradas) {
      var nuevas = entradas.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) {
          return (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left);
        });
      nuevas.forEach(function (e, i) {
        var f = e.target;
        f.style.setProperty("--d", (pasos[i] != null ? pasos[i] : 220) + "ms");
        f.classList.add("visible");
        f.classList.remove("pendiente");
        observador.unobserve(f);
        setTimeout(function () { f.classList.remove("visible"); f.style.removeProperty("--d"); }, 1000);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
  }

  /* ---------- Filtrar, ordenar y mostrar ---------- */
  function calcular() {
    var texto = normalizar(estado.texto);
    var lista = productos.filter(function (p) {
      return (estado.categoria === "todas" || p.categoria === estado.categoria) &&
             (!estado.tipo || p.tipo === estado.tipo) &&
             (!texto || p.clave.indexOf(texto) !== -1);
    });
    var porOrden = function (a, b) { return a.orden - b.orden; };
    var agotadosAlFinal = function (a, b) { return (a.agotado - b.agotado); };
    var sinPrecioAlFinal = function (a, b) { return (!a.precioOrden) - (!b.precioOrden); };
    var criterios = {
      destacados: function (a, b) { return agotadosAlFinal(a, b) || porOrden(a, b); },
      menor: function (a, b) { return agotadosAlFinal(a, b) || sinPrecioAlFinal(a, b) || a.precioOrden - b.precioOrden; },
      mayor: function (a, b) { return agotadosAlFinal(a, b) || sinPrecioAlFinal(a, b) || b.precioOrden - a.precioOrden; },
      nombre: function (a, b) { return a.nombre.localeCompare(b.nombre, "es"); },
    };
    return lista.sort(criterios[estado.orden] || criterios.destacados);
  }

  function mostrar(opciones) {
    var animar = !!(opciones && opciones.animar) && !menosMovimiento && !!Element.prototype.animate;
    var primeraCarga = !!(opciones && opciones.primeraCarga);
    var grilla = $("#grilla");
    var visibles = calcular();
    var ids = new Set(visibles.map(function (p) { return p.id; }));

    // 1) Dónde está cada ficha ahora (para moverla suave a su lugar nuevo)
    var antes = new Map();
    var cajaGrilla = grilla.getBoundingClientRect();
    if (animar) {
      Array.prototype.forEach.call(grilla.children, function (n) {
        if (n.classList.contains("saliendo")) return;
        antes.set(n, n.getBoundingClientRect());
      });
    }
    Array.prototype.forEach.call(grilla.children, function (n) {
      n.getAnimations && n.getAnimations().forEach(function (a) { a.cancel(); });
      if (!primeraCarga) { n.classList.remove("pendiente"); if (observador) observador.unobserve(n); }
    });

    // 2) Las que se van dejan su lugar enseguida y se desvanecen
    Array.prototype.slice.call(grilla.children).forEach(function (n) {
      if (ids.has(n.dataset.id) && !n.classList.contains("saliendo")) return;
      if (!animar || n.classList.contains("saliendo")) { n.remove(); return; }
      var r = antes.get(n);
      n.classList.add("saliendo");
      n.style.cssText += ";position:absolute;margin:0;pointer-events:none;left:" + (r.left - cajaGrilla.left) +
        "px;top:" + (r.top - cajaGrilla.top) + "px;width:" + r.width + "px";
      n.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(.96)" }],
        { duration: 180, easing: ENTRA_RAPIDO, fill: "forwards" }).onfinish = function () { n.remove(); };
    });

    // 3) Poner las fichas en el orden nuevo
    visibles.forEach(function (p) {
      var n = nodos.get(p.id);
      if (!n || n.classList.contains("saliendo")) { n = armarFicha(p); nodos.set(p.id, n); }
      if (primeraCarga && observador) { n.classList.add("pendiente"); }
      grilla.appendChild(n);
    });
    grilla.querySelectorAll(".saliendo").forEach(function (n) { grilla.appendChild(n); });

    // 4) Mover cada ficha desde donde estaba hasta donde quedó
    if (animar) {
      visibles.forEach(function (p) {
        var n = nodos.get(p.id);
        var r0 = antes.get(n);
        if (r0) {
          var r1 = n.getBoundingClientRect();
          var dx = r0.left - r1.left, dy = r0.top - r1.top;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
            n.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }],
              { duration: 420, easing: SUAVE });
          }
        } else {
          n.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }],
            { duration: 280, delay: 80, easing: SALE, fill: "backwards" });
        }
      });
    }

    if (primeraCarga && observador) {
      grilla.querySelectorAll(".ficha.pendiente").forEach(function (f) { observador.observe(f); });
    }

    // Textos
    $("#cuenta").textContent = textoCantidad(visibles.length) +
      (estado.categoria !== "todas"
        ? " en " + (estado.tipo ? nombreTipo(estado.categoria, estado.tipo) : nombreCategoria(estado.categoria))
        : "");
    var vacio = $("#vacio");
    vacio.hidden = visibles.length > 0;
    if (!visibles.length) {
      $("#vacioTexto").textContent = estado.texto
        ? "Nada coincide con “" + estado.texto + "”. Probá con otra palabra o escribinos y te decimos si lo tenemos."
        : "Todavía no cargamos productos en esta categoría. Escribinos y te contamos qué hay en el taller.";
    }
  }

  function cambiarVista(vista) {
    estado.vista = vista;
    guardar("rdm-vista", vista);
    var grilla = $("#grilla");
    grilla.classList.toggle("grande", vista === "grande");
    document.querySelectorAll(".vista__boton").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.vista === vista));
    });
    if (!menosMovimiento && grilla.animate) {
      grilla.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
        { duration: 300, easing: SALE });
    }
  }

  /* ---------- Página de cada producto ----------
     Se abre al tocar la foto o el nombre. Tiene su propio link (#producto/nombre-del-producto),
     así se puede mandar por WhatsApp directo a un producto. */
  var detalle = { abierto: null, desdeCatalogo: false, tituloOriginal: document.title };

  function abrirProducto(p) {
    detalle.desdeCatalogo = true;
    location.hash = "producto/" + p.slug;
  }

  function productoDelLink() {
    var m = location.hash.match(/^#producto\/(.+)$/);
    if (!m) return null;
    var slug = decodeURIComponent(m[1]);
    return productos.find(function (p) { return p.slug === slug; }) || null;
  }

  function sincronizarDetalle() {
    var p = productoDelLink();
    if (p) mostrarDetalle(p);
    else if (detalle.abierto) ocultarDetalle();
  }

  function cerrarDetalle() {
    if (detalle.desdeCatalogo) { history.back(); return; }
    // Entró directo con el link del producto: lo llevamos al catálogo
    history.replaceState(null, "", location.pathname + location.search + "#catalogo");
    ocultarDetalle();
    $("#catalogo").scrollIntoView();
  }

  function textoDisponible(o) {
    if (o.agotado) return { texto: "Agotado. Consultanos cuándo vuelve.", clase: "agotado" };
    if (o.quedan) return { texto: o.quedan === 1 ? "Queda 1 unidad" : "Quedan " + o.quedan + " unidades", clase: "poco" };
    return { texto: "Disponible", clase: "" };
  }

  function mostrarDetalle(p) {
    var caja = $("#detalle");
    var yaAbierto = !!detalle.abierto;
    detalle.abierto = p;
    $("#detalleContenido").replaceChildren(armarDetalle(p));
    document.title = p.nombre + " | " + (C.nombre || "Ruta del Mate");
    if (!yaAbierto) {
      document.documentElement.classList.add("con-detalle");
      caja.hidden = false;
    }
    caja.scrollTop = 0;
    if (!yaAbierto) {
      if (!menosMovimiento && caja.animate) {
        caja.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }],
          { duration: 320, easing: SALE });
      }
      $("#detalleVolver").focus({ preventScroll: true });
    } else if (!menosMovimiento && caja.animate) {
      $("#detalleContenido").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: SUAVE });
    }
  }

  function ocultarDetalle() {
    var caja = $("#detalle");
    var p = detalle.abierto;
    detalle.abierto = null;
    detalle.desdeCatalogo = false;
    document.title = detalle.tituloOriginal;
    var terminar = function () {
      caja.hidden = true;
      document.documentElement.classList.remove("con-detalle");
      $("#detalleContenido").replaceChildren();
      var ficha = p && nodos.get(p.id);
      var link = ficha && ficha.querySelector(".ficha__link");
      if (link) link.focus({ preventScroll: true });
    };
    if (menosMovimiento || !caja.animate) { terminar(); return; }
    caja.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(10px)" }],
      { duration: 160, easing: ENTRA_RAPIDO }).onfinish = terminar;
  }

  function armarDetalle(p) {
    var cont = el("div");
    var art = el("article", "detalle__producto");
    var colFotos = el("div", "detalle__fotos");
    var colInfo = el("div", "detalle__info");
    art.appendChild(colFotos); art.appendChild(colInfo);
    cont.appendChild(art);

    var fotosDe = function (o) { return o.fotos && o.fotos.length ? o.fotos : (p.fotos || []); };
    var fotosActuales = null;

    // ----- Fotos grandes + miniaturas -----
    function pintarFotos(animar) {
      var fotos = fotosDe(p.opciones[p.elegida]);
      if (fotos === fotosActuales) return;
      fotosActuales = fotos;
      var galeria = armarGaleria(p, fotos);
      galeria.querySelectorAll("img").forEach(function (img, i) {
        img.loading = i === 0 ? "eager" : "lazy";
      });
      colFotos.replaceChildren(galeria);
      var pista = galeria.querySelector(".galeria__pista");
      if (fotos.length > 1 && pista) {
        var minis = el("div", "detalle__miniaturas");
        minis.setAttribute("role", "group");
        minis.setAttribute("aria-label", "Elegir foto");
        var botones = fotos.map(function (src, i) {
          var b = el("button", "detalle__mini");
          b.type = "button";
          b.setAttribute("aria-label", "Ver foto " + (i + 1) + " de " + fotos.length);
          b.setAttribute("aria-current", String(i === 0));
          var img = el("img"); img.src = src; img.alt = ""; img.loading = "lazy";
          b.appendChild(img);
          b.addEventListener("click", function () {
            pista.scrollTo({ left: i * pista.clientWidth, behavior: menosMovimiento ? "auto" : "smooth" });
          });
          minis.appendChild(b);
          return b;
        });
        pista.addEventListener("scroll", function () {
          var i = Math.round(pista.scrollLeft / pista.clientWidth);
          botones.forEach(function (b, j) { b.setAttribute("aria-current", String(i === j)); });
        }, { passive: true });
        colFotos.appendChild(minis);
      }
      if (animar && !menosMovimiento && galeria.animate) {
        galeria.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 240, easing: SALE });
      }
    }

    // ----- Información -----
    var tipo = p.tipo && p.tipo !== "otros" ? " · " + nombreTipo(p.categoria, p.tipo) : "";
    colInfo.appendChild(el("p", "detalle__categoria", nombreCategoria(p.categoria) + tipo));
    var h = el("h1", "detalle__nombre", p.nombre);
    h.id = "detalleNombre";
    colInfo.appendChild(h);
    var disponible = el("p", "detalle__estado");
    colInfo.appendChild(disponible);

    var botonesOpcion = [];
    var conNombre = p.opciones.some(function (o) { return o.nombre; });
    var textoColor = el("p", "detalle__rotulo");
    if (conNombre) {
      colInfo.appendChild(textoColor);
      var grupo = el("div", "opciones");
      grupo.setAttribute("role", "group");
      grupo.setAttribute("aria-label", "Color de " + p.nombre);
      p.opciones.forEach(function (o, i) {
        if (p.opciones.length === 1) {
          grupo.appendChild(el("span", "opcion opcion--sola" + (o.agotado ? " opcion--agotada" : ""), o.nombre));
          return;
        }
        var b = el("button", "opcion" + (o.agotado ? " opcion--agotada" : ""), o.nombre);
        b.type = "button";
        if (o.agotado) b.setAttribute("aria-label", o.nombre + ", agotado");
        b.addEventListener("click", function () {
          if (p.elegida === i) return;
          p.elegida = i;
          pintar(true);
          var ficha = nodos.get(p.id);
          if (ficha && ficha._pintar) ficha._pintar(false);
        });
        botonesOpcion.push(b);
        grupo.appendChild(b);
      });
      colInfo.appendChild(grupo);
    }

    var precio = el("div", "precio");
    precio.setAttribute("aria-live", "polite");
    colInfo.appendChild(precio);

    var acciones = el("div", "detalle__acciones");
    var pedir = el("a", "boton");
    pedir.target = "_blank"; pedir.rel = "noopener";
    var consulta = el("a", "boton boton--linea");
    consulta.target = "_blank"; consulta.rel = "noopener";
    consulta.textContent = "Hacer una consulta";
    acciones.appendChild(pedir); acciones.appendChild(consulta);
    colInfo.appendChild(acciones);

    if (p.descripcion) colInfo.appendChild(el("p", "detalle__desc", p.descripcion));

    // ----- Datos del producto -----
    colInfo.appendChild(el("h2", "detalle__titulo", "Detalles"));
    var datos = el("dl", "detalle__datos");
    colInfo.appendChild(datos);
    function fila(dt, dd) {
      if (!dd) return;
      var d = el("div");
      d.appendChild(el("dt", null, dt));
      d.appendChild(el("dd", null, dd));
      datos.appendChild(d);
    }

    // ----- Cuidados y preguntas que tienen que ver con este producto -----
    var temas = { mates: /mate|curo|garant/i, bombillas: /bombilla|garant/i };
    var filtro = temas[p.categoria] || /garant/i;
    var preguntas = (C.preguntas || []).filter(function (q) { return filtro.test(q.p); });
    if (preguntas.length) {
      colInfo.appendChild(el("h2", "detalle__titulo", p.categoria === "mates" ? "Cuidados" : "Bueno saber"));
      var acordeon = el("div", "acordeon");
      preguntas.forEach(function (q) {
        var d = el("details", "pregunta");
        d.appendChild(el("summary", null, q.p));
        d.appendChild(el("p", "pregunta__resp", q.r));
        acordeon.appendChild(d);
      });
      colInfo.appendChild(acordeon);
    }

    function pintar(cambio) {
      var o = p.opciones[p.elegida];
      var nombre = p.nombre + (o.nombre ? " (" + o.nombre + ")" : "");
      botonesOpcion.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === p.elegida)); });
      textoColor.textContent = (p.opciones.length > 1 ? "Color elegido: " : "Color: ") + o.nombre;

      var est = textoDisponible(o);
      disponible.textContent = est.texto;
      disponible.className = "detalle__estado" + (est.clase ? " detalle__estado--" + est.clase : "");

      pintarPrecio(precio, o.precio);
      pintarBoton(pedir, nombre, o);
      pedir.classList.add("detalle__pedir");
      consulta.href = linkWhatsapp("Hola! Tengo una consulta sobre: " + nombre);
      pintarFotos(cambio);

      // Datos (se rehacen porque cambian con el color)
      datos.replaceChildren();
      fila("Categoría", nombreCategoria(p.categoria));
      if (conNombre) fila(p.opciones.length > 1 ? "Colores" : "Color", p.opciones.map(function (x) {
        return x.nombre + (x.agotado ? " (agotado)" : "");
      }).join(" · "));
      fila("Disponibilidad", est.texto);
      if (o.precio && Number(C.descuento) > 0) {
        fila("Precio de lista", pesos(precioLista(o.precio)) + (C.cuotas ? " · " + C.cuotas.toLowerCase() + " con tarjeta" : ""));
        fila("Efectivo o transferencia", pesos(o.precio) + " (" + C.descuento + "% menos)");
      }
      var medios = (C.pagos || []).map(function (x) { return x.medio; }).join(", ");
      fila("Medios de pago", medios);
      var envio = (C.envios || []).filter(function (x) { return x.tiempo; })
        .map(function (x) { return x.zona + ": " + x.tiempo; }).join(" · ");
      fila("Envíos", envio);
      fila("Retiro", C.notaEnvios);

      if (cambio && !menosMovimiento && precio.animate) {
        precio.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }],
          { duration: 220, easing: SALE });
      }
    }
    pintar(false);

    // ----- Otros productos de la misma categoría -----
    var parecidos = productos.filter(function (x) { return x.categoria === p.categoria && x.id !== p.id && !x.agotado; })
      .slice(0, 4);
    if (parecidos.length) {
      var sec = el("section", "detalle__relacionados");
      sec.appendChild(el("h2", "detalle__titulo", "También te puede gustar"));
      var ul = el("ul", "relacionados");
      parecidos.forEach(function (x) {
        var o = x.opciones[x.elegida];
        var f = (o.fotos && o.fotos[0]) || (x.fotos || [])[0];
        var li = el("li");
        var a = el("a", "relacionado");
        a.href = "#producto/" + x.slug;
        var foto = el("div", "relacionado__foto");
        var img = el("img"); img.src = f; img.alt = ""; img.loading = "lazy";
        foto.appendChild(img);
        a.appendChild(foto);
        a.appendChild(el("span", "relacionado__nombre", x.nombre));
        a.appendChild(el("span", "relacionado__precio", o.precio ? pesos(o.precio) + " " + (C.textoDescuento || "") : "Precio a consultar"));
        // Reemplaza el producto abierto sin sumar pasos al "Volver"
        a.addEventListener("click", function (e) {
          e.preventDefault();
          history.replaceState(null, "", "#producto/" + x.slug);
          mostrarDetalle(x);
        });
        li.appendChild(a);
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      cont.appendChild(sec);
    }
    return cont;
  }

  /* ---------- Sombras al deslizar ---------- */
  function vigilarScroll() {
    var cab = $(".cabecera"), herr = $("#herramientas"), pendiente = false;
    window.addEventListener("scroll", function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () {
        pendiente = false;
        cab.classList.toggle("con-sombra", window.scrollY > 4);
        herr.classList.toggle("pegada", herr.getBoundingClientRect().top <= cab.offsetHeight + 1);
      });
    }, { passive: true });
  }

  /* ---------- Inicio ---------- */
  function leerLink() {
    // #categoria-mates  o  #categoria-mates/torpedos
    var m = location.hash.match(/^#categoria-([^/]+)(?:\/(.+))?$/);
    if (m && categorias().some(function (c) { return c.id === m[1]; })) {
      estado.categoria = m[1];
      var tipo = m[2] || "";
      estado.tipo = (tipo === "otros" || tiposDe(m[1]).some(function (t) { return t.id === tipo; })) ? tipo : "";
      document.querySelectorAll("#chips .chip").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.cat === m[1]));
      });
      armarTipos(false);
      return true;
    }
    return false;
  }

  function iniciar() {
    cargarDatosNegocio();
    cambiarVista(estado.vista);
    vigilarScroll();

    $("#abrirMenu").addEventListener("click", abrirMenu);
    document.querySelectorAll("[data-cerrar-menu]").forEach(function (n) { n.addEventListener("click", cerrarMenu); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (detalle.abierto) cerrarDetalle(); else cerrarMenu();
    });
    $("#detalleVolver").addEventListener("click", cerrarDetalle);

    var espera;
    $("#buscador").addEventListener("input", function (e) {
      clearTimeout(espera);
      espera = setTimeout(function () { estado.texto = e.target.value; mostrar({ animar: true }); }, 140);
    });
    $("#orden").addEventListener("change", function (e) { estado.orden = e.target.value; mostrar({ animar: true }); });
    document.querySelectorAll(".vista__boton").forEach(function (b) {
      b.addEventListener("click", function () { cambiarVista(b.dataset.vista); });
    });
    $("#verTodo").addEventListener("click", function () {
      $("#buscador").value = ""; estado.texto = "";
      elegirCategoria("todas");
    });
    window.addEventListener("hashchange", function () {
      var antes = estado.categoria + "/" + estado.tipo;
      sincronizarDetalle();
      if (leerLink() && estado.categoria + "/" + estado.tipo !== antes) mostrar({ animar: true });
    });

    // "no-cache": así los cambios de precio y stock se ven apenas los subís
    fetch("productos.json", { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("No se encontró productos.json");
        return r.json();
      })
      .then(function (datos) {
        productos = prepararProductos(Array.isArray(datos) ? datos : []);
        armarCategorias();
        var conLink = leerLink();
        mostrar({ primeraCarga: true });
        if (conLink) setTimeout(function () { $("#catalogo").scrollIntoView(); }, 60);
        sincronizarDetalle();   // si entraron con el link de un producto
      })
      .catch(function (err) {
        console.error(err);
        armarCategorias();
        $("#cuenta").textContent = "";
        $("#grilla").replaceChildren(el("li", "vacio",
          "No pudimos cargar los productos. Si recién cambiaste productos.json, revisá que no falte una coma o una comilla. Mientras tanto, escribinos por WhatsApp."));
      });
  }

  iniciar();
})();
