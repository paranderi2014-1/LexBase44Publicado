/**
 * dashboard.js · panel principal: saludo, contadores, vencimientos guardados,
 * actividad reciente y FAQ funcional con búsqueda.
 */
import { loadJSON, escapeHtml, formatDate, icon, auth } from "./app.js";

const STORE_DUE = "lexia.vencimientos";
const STORE_EXP = "lexia.expedientes";

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("es-PY", {
      timeZone: "America/Asuncion",
      hour: "2-digit",
      hour12: false,
    }).format(new Date())
  );
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

function readStore(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

function renderDue() {
  const host = document.querySelector("[data-vencimientos]");
  if (!host) return;
  const items = readStore(STORE_DUE)
    .filter((v) => v && v.fecha)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  if (!items.length) {
    host.innerHTML = `<p class="small muted">Analizá un expediente o cargá la fecha de próximo vencimiento para verlo acá.</p>`;
    return;
  }

  host.innerHTML = items
    .slice(0, 5)
    .map((v) => {
      const d = new Date(`${v.fecha}T12:00:00Z`);
      const dias = Math.ceil((d - new Date()) / 86400000);
      const tone = dias < 0 ? "pill-urgente" : dias <= 2 ? "pill-urgente" : dias <= 5 ? "pill-oro" : "pill-exito";
      const label = dias < 0 ? "Vencido" : dias === 0 ? "Vence hoy" : `En ${dias} día${dias === 1 ? "" : "s"}`;
      return `<div class="due-item">
        <div class="due-date">
          <div class="d">${String(d.getUTCDate()).padStart(2, "0")}</div>
          <div class="m">${new Intl.DateTimeFormat("es-PY", { month: "short" }).format(d).replace(".", "")}</div>
        </div>
        <div style="flex:1;min-width:0">
          <p class="small" style="font-weight:700">${escapeHtml(v.referencia || "Plazo procesal")}</p>
          <p class="tiny muted">${formatDate(v.fecha)} · 18:00 hs</p>
        </div>
        <span class="pill ${tone}">${label}</span>
      </div>`;
    })
    .join("");
}

function renderActivity() {
  const host = document.querySelector("[data-actividad]");
  if (!host) return;
  const exp = readStore(STORE_EXP);
  const movs = exp
    .flatMap((e) =>
      (e.movimientos || []).map((m) => ({ ...m, expediente: e.caratula, id: e.id }))
    )
    .sort((a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0));

  if (!movs.length) {
    host.innerHTML = `<p class="small muted">Aún no hay movimientos registrados en tus expedientes.</p>`;
    return;
  }

  host.innerHTML = movs
    .slice(0, 5)
    .map(
      (m) => `<div class="list-item">
        <span class="li-icon">${icon("file")}</span>
        <div class="li-main">
          <p class="li-title">${escapeHtml(m.descripcion || "Movimiento")}</p>
          <p class="li-sub">${escapeHtml(m.expediente || "")} · ${formatDate(m.fecha)}</p>
        </div>
      </div>`
    )
    .join("");
}

function renderFaq(faq) {
  const host = document.querySelector("[data-faq-list]");
  const search = document.querySelector("[data-faq-search]");
  const empty = document.querySelector("[data-faq-empty]");
  if (!host) return;

  const paint = (term = "") => {
    const q = term.trim().toLowerCase();
    const rows = faq.filter(
      (f) =>
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        (f.category || "").toLowerCase().includes(q)
    );
    host.innerHTML = rows
      .map(
        (f) => `<details class="faq-item">
          <summary class="faq-q">
            <span>${escapeHtml(f.question)}</span>
            ${icon("chevronDown")}
          </summary>
          <div class="faq-a">${escapeHtml(f.answer)}
            <div style="margin-top:8px"><span class="pill">${escapeHtml(f.category || "General")}</span></div>
          </div>
        </details>`
      )
      .join("");
    if (empty) {
      empty.classList.toggle("hidden", rows.length > 0);
      empty.textContent = rows.length ? "" : `No encontramos preguntas con «${term}».`;
    }
  };

  paint();
  search?.addEventListener("input", (e) => paint(e.target.value));
}

async function mount() {
  const title = document.querySelector("[data-greeting]");
  if (title) title.textContent = `${greeting()}, ${auth.displayName()}`;

  renderDue();
  renderActivity();

  const exp = readStore(STORE_EXP);
  document.querySelectorAll("[data-count-expedientes]").forEach((el) => (el.textContent = exp.length));

  try {
    const [terminos, normas, faq, plantillas] = await Promise.all([
      loadJSON("data/terminos.json"),
      loadJSON("data/normas.json"),
      loadJSON("data/faq.json"),
      loadJSON("data/plantillas.json"),
    ]);
    document.querySelectorAll("[data-count-terminos]").forEach((el) => (el.textContent = terminos.length));
    document.querySelectorAll("[data-count-normas]").forEach((el) => (el.textContent = normas.length));
    document.querySelectorAll("[data-count-plantillas]").forEach((el) => (el.textContent = plantillas.length));
    renderFaq(faq);
  } catch (err) {
    console.error(err);
  }
}

mount();
