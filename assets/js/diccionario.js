/**
 * diccionario.js · 489 términos jurídicos con búsqueda y filtro por letra.
 */
import { loadJSON, escapeHtml, icon, toast } from "./app.js";

let TERMINOS = [];
let LETRA = "";
let QUERY = "";

const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function render() {
  const list = document.querySelector("[data-list]");
  const empty = document.querySelector("[data-empty]");
  const count = document.querySelector("[data-result-count]");
  if (!list) return;

  const q = norm(QUERY.trim());
  const rows = TERMINOS.filter((t) => {
    if (LETRA && (t.letra || "").toUpperCase() !== LETRA) return false;
    if (!q) return true;
    return norm(`${t.termino} ${t.definicion}`).includes(q);
  });

  if (count) {
    count.textContent = `${rows.length} de ${TERMINOS.length} términos`;
  }
  empty?.classList.toggle("hidden", rows.length > 0);

  const shown = rows.slice(0, 200);
  list.innerHTML = shown
    .map(
      (t) => `<details class="term-item">
        <summary>
          <span class="term-letter">${escapeHtml((t.letra || t.termino[0] || "?").toUpperCase())}</span>
          <span class="term-word">${escapeHtml(t.termino)}</span>
          ${icon("chevronDown")}
        </summary>
        <div class="term-def">${escapeHtml(t.definicion)}</div>
      </details>`
    )
    .join("");

  if (rows.length > shown.length) {
    list.insertAdjacentHTML(
      "beforeend",
      `<p class="small muted center" style="padding:14px 0">Mostrando ${shown.length} de ${rows.length} términos. Afiná la búsqueda para ver más.</p>`
    );
  }
}

function renderAz() {
  const host = document.querySelector("[data-az]");
  if (!host) return;
  const letters = ["Todas", ..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("")];
  host.innerHTML = letters
    .map(
      (l) =>
        `<button type="button" data-letter="${l === "Todas" ? "" : l}" aria-pressed="${(l === "Todas" && !LETRA) || l === LETRA}">${l === "Todas" ? "Todas" : l}</button>`
    )
    .join("");

  host.querySelectorAll("[data-letter]").forEach((btn) =>
    btn.addEventListener("click", () => {
      LETRA = btn.dataset.letter;
      host.querySelectorAll("[data-letter]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      render();
    })
  );
}

async function mount() {
  try {
    TERMINOS = await loadJSON("data/terminos.json");
  } catch (err) {
    console.error(err);
    toast("No se pudo cargar el diccionario.", "error");
    return;
  }

  document.querySelectorAll("[data-count]").forEach((el) => (el.textContent = TERMINOS.length));
  renderAz();
  render();

  document.querySelector("[data-search]")?.addEventListener("input", (e) => {
    QUERY = e.target.value;
    render();
  });

  document.querySelector("[data-reset]")?.addEventListener("click", () => {
    QUERY = "";
    LETRA = "";
    const input = document.querySelector("[data-search]");
    if (input) input.value = "";
    document.querySelectorAll("[data-letter]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.letter === ""))
    );
    render();
  });
}

mount();
