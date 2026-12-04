/**
 * biblioteca.js · 29 normas con categoría, año, fuente y enlace oficial.
 */
import { loadJSON, escapeHtml, toast } from "./app.js";

let NORMAS = [];
let CATEGORIA = "";
let QUERY = "";

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function render() {
  const grid = document.querySelector("[data-grid]");
  const empty = document.querySelector("[data-empty]");
  if (!grid) return;

  const q = norm(QUERY.trim());
  const rows = NORMAS.filter((n) => {
    if (CATEGORIA && n.categoria !== CATEGORIA) return false;
    if (!q) return true;
    return norm(`${n.titulo} ${n.numero} ${n.categoria} ${n.fuente}`).includes(q);
  });

  empty?.classList.toggle("hidden", rows.length > 0);

  grid.innerHTML = rows
    .map(
      (n) => `<a class="card norma-card" href="${n.url_oficial}" target="_blank" rel="noopener">
        <div class="row-between">
          <span class="norma-num">LEY ${escapeHtml(n.numero)}</span>
          ${n.verificado ? '<span class="pill pill-exito">Verificada</span>' : '<span class="pill">Sin verificar</span>'}
        </div>
        <h3>${escapeHtml(n.titulo)}</h3>
        <p>${escapeHtml(n.categoria)} · ${escapeHtml(String(n.anio || ""))}</p>
        <p class="tiny muted" style="margin-top:auto">Fuente: ${escapeHtml(n.fuente || "BACN")} ↗</p>
      </a>`
    )
    .join("");
}

function renderChips() {
  const host = document.querySelector("[data-chips]");
  if (!host) return;
  const cats = ["Todas", ...Array.from(new Set(NORMAS.map((n) => n.categoria))).sort()];
  host.innerHTML = cats
    .map(
      (c) =>
        `<button class="chip" type="button" data-cat="${c === "Todas" ? "" : escapeHtml(c)}" aria-pressed="${(c === "Todas" && !CATEGORIA) || c === CATEGORIA}">${escapeHtml(c)}</button>`
    )
    .join("");

  host.querySelectorAll("[data-cat]").forEach((btn) =>
    btn.addEventListener("click", () => {
      CATEGORIA = btn.dataset.cat;
      host.querySelectorAll("[data-cat]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      render();
    })
  );
}

async function mount() {
  try {
    NORMAS = await loadJSON("data/normas.json");
  } catch (err) {
    console.error(err);
    toast("No se pudo cargar la biblioteca.", "error");
    return;
  }
  document.querySelectorAll("[data-count]").forEach((el) => (el.textContent = NORMAS.length));
  renderChips();
  render();

  document.querySelector("[data-search]")?.addEventListener("input", (e) => {
    QUERY = e.target.value;
    render();
  });
}

mount();
