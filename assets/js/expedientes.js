/**
 * expedientes.js · cartera de expedientes con persistencia local.
 * La versión publicada guardaba los expedientes en la entidad «Expediente» del
 * backend; esta reconstrucción los guarda en localStorage del navegador.
 */
import { escapeHtml, formatDate, icon, toast } from "./app.js";

const STORE = "lexia.expedientes";
const ESTADOS = ["En trámite", "Audiencia", "Archivado"];

function leer() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "[]");
  } catch {
    return [];
  }
}

function guardar(list) {
  localStorage.setItem(STORE, JSON.stringify(list));
}

function diasHasta(fecha) {
  if (!fecha) return null;
  const d = new Date(`${fecha}T12:00:00`);
  return Math.ceil((d - new Date()) / 86400000);
}

function pintarLista() {
  const list = leer();
  const host = document.querySelector("[data-list]");
  const empty = document.querySelector("[data-empty]");
  if (!host) return;

  empty?.classList.toggle("hidden", list.length > 0);

  host.innerHTML = list
    .map((e) => {
      const dias = diasHasta(e.vencimiento);
      const tone = dias === null ? "" : dias < 0 ? "pill-urgente" : dias <= 5 ? "pill-oro" : "pill-exito";
      const label = dias === null ? "" : dias < 0 ? "Vencido" : `En ${dias} d.`;
      return `<article class="card exp-card">
        <div class="row-between">
          <span class="pill">${escapeHtml(e.fuero)}</span>
          ${label ? `<span class="pill ${tone}">${label}</span>` : ""}
        </div>
        <h3>${escapeHtml(e.caratula)}</h3>
        <p class="tiny muted">${escapeHtml(e.juzgado || "Sin juzgado")} · ${escapeHtml(e.numero || "sin número")}</p>
        <div class="exp-meta">
          <span class="pill">${escapeHtml(e.estado)}</span>
          ${e.cliente ? `<span class="pill">${escapeHtml(e.cliente)}</span>` : ""}
        </div>
        <div class="row" style="margin-top:auto;gap:8px">
          <button class="btn btn-outline btn-sm" type="button" data-open="${e.id}">Abrir</button>
          <span class="tiny muted">${formatDate(e.vencimiento)}</span>
        </div>
      </article>`;
    })
    .join("");

  host.querySelectorAll("[data-open]").forEach((btn) =>
    btn.addEventListener("click", () => abrir(btn.dataset.open))
  );
}

function abrir(id) {
  const exp = leer().find((e) => e.id === id);
  if (!exp) return;
  document.querySelector("[data-list-section]").classList.add("hidden");
  const detail = document.querySelector("[data-detail]");
  detail.classList.remove("hidden");
  detail.dataset.id = id;

  const movs = exp.movimientos || [];
  detail.querySelector("[data-detail-body]").innerHTML = `
    <div class="row-between wrap">
      <div>
        <p class="eyebrow">${escapeHtml(exp.fuero)} · ${escapeHtml(exp.numero || "sin número")}</p>
        <h2 style="font-size:1.25rem;margin-top:4px">${escapeHtml(exp.caratula)}</h2>
      </div>
      <span class="pill">${escapeHtml(exp.estado)}</span>
    </div>
    <dl>
      <div class="kv"><dt>Juzgado</dt><dd>${escapeHtml(exp.juzgado || "—")}</dd></div>
      <div class="kv"><dt>Cliente</dt><dd>${escapeHtml(exp.cliente || "—")}</dd></div>
      <div class="kv"><dt>Próximo vencimiento</dt><dd>${formatDate(exp.vencimiento)}</dd></div>
      <div class="kv"><dt>Creado</dt><dd>${formatDate(exp.creado)}</dd></div>
    </dl>
    ${exp.notas ? `<div><p class="eyebrow">Análisis</p><p class="small" style="margin-top:6px;white-space:pre-wrap">${escapeHtml(exp.notas)}</p></div>` : ""}
    <div>
      <div class="row-between">
        <p class="eyebrow">Movimientos</p>
        <span class="tiny muted">${movs.length} registrado(s)</span>
      </div>
      <div data-movs style="margin-top:8px">
        ${
          movs.length
            ? movs
                .map(
                  (m) => `<div class="list-item">
                    <span class="li-icon">${icon("clipboard")}</span>
                    <div class="li-main">
                      <p class="li-title">${escapeHtml(m.descripcion)}</p>
                      <p class="li-sub">${formatDate(m.fecha)}</p>
                    </div>
                  </div>`
                )
                .join("")
            : `<p class="small muted">Aún no hay movimientos registrados en este expediente.</p>`
        }
      </div>
      <form class="row wrap" data-mov-form style="margin-top:10px;gap:8px">
        <input class="input" name="descripcion" placeholder="Nuevo movimiento (ej. Contestación de traslado)" style="flex:1;min-width:200px" required />
        <input class="input" name="fecha" type="date" style="max-width:170px" required />
        <button class="btn btn-outline btn-sm" type="submit">Agregar</button>
      </form>
    </div>
    <div class="row wrap">
      <button class="btn btn-outline btn-sm" type="button" data-estado>Cambiar estado</button>
      <a class="btn btn-outline btn-sm" href="calculadora.html">Calcular plazo</a>
      <a class="btn btn-outline btn-sm" href="redactor.html">Redactar escrito</a>
    </div>`;

  const form = detail.querySelector("[data-mov-form]");
  form.fecha.value = new Date().toISOString().slice(0, 10);
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const list = leer();
    const target = list.find((e) => e.id === id);
    target.movimientos = target.movimientos || [];
    target.movimientos.unshift({
      descripcion: form.descripcion.value.trim(),
      fecha: form.fecha.value,
    });
    guardar(list);
    toast("Movimiento agregado.", "ok");
    abrir(id);
  });

  detail.querySelector("[data-estado]").addEventListener("click", () => {
    const list = leer();
    const target = list.find((e) => e.id === id);
    const idx = ESTADOS.indexOf(target.estado);
    target.estado = ESTADOS[(idx + 1) % ESTADOS.length];
    guardar(list);
    abrir(id);
  });
}

function volver() {
  document.querySelector("[data-detail]").classList.add("hidden");
  document.querySelector("[data-list-section]").classList.remove("hidden");
  pintarLista();
}

function mount() {
  const formCard = document.querySelector("[data-form-card]");
  const form = document.querySelector("[data-exp-form]");
  if (!form) return;

  const abrirForm = (open) => formCard.classList.toggle("hidden", !open);
  document.querySelector("[data-nuevo]").addEventListener("click", () => abrirForm(true));
  document.querySelector("[data-cerrar]").addEventListener("click", () => abrirForm(false));
  document.querySelector("[data-cancelar]").addEventListener("click", () => abrirForm(false));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const list = leer();
    list.unshift({
      id: `exp-${Date.now()}`,
      caratula: form.caratula.value.trim(),
      numero: form.numero.value.trim(),
      juzgado: form.juzgado.value.trim(),
      fuero: form.fuero.value,
      cliente: form.cliente.value.trim(),
      vencimiento: form.vencimiento.value,
      notas: form.notas.value.trim(),
      estado: "En trámite",
      movimientos: [],
      creado: new Date().toISOString(),
    });
    guardar(list);
    form.reset();
    abrirForm(false);
    pintarLista();
    toast("Expediente guardado.", "ok");
  });

  document.querySelector("[data-volver]").addEventListener("click", volver);

  document.querySelector("[data-eliminar]").addEventListener("click", () => {
    const id = document.querySelector("[data-detail]").dataset.id;
    if (!id) return;
    guardar(leer().filter((e) => e.id !== id));
    toast("Expediente eliminado.", "ok");
    volver();
  });

  pintarLista();

  const hash = location.hash.replace("#", "");
  if (hash) abrir(hash);
}

mount();
