/**
 * redactor.js · plantillas judiciales con campos {{placeholder}} autocompletables.
 */
import { loadJSON, escapeHtml, download, toast, capitalize } from "./app.js";

let PLANTILLAS = [];
let ACTUAL = null;
let QUERY = "";

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function placeholders(cuerpo) {
  return Array.from(new Set(cuerpo.match(/\{\{([^}]+)\}\}/g) || [])).map((m) =>
    m.replace(/[{}]/g, "")
  );
}

function humanize(key) {
  return capitalize(key.replace(/_/g, " "));
}

function renderList() {
  const host = document.querySelector("[data-tpl-list]");
  if (!host) return;
  const q = norm(QUERY.trim());
  const rows = PLANTILLAS.filter(
    (p) => !q || norm(`${p.titulo} ${p.categoria} ${p.descripcion}`).includes(q)
  );
  host.innerHTML = rows
    .map(
      (p) => `<button class="tpl-card" type="button" data-id="${p.id}" aria-pressed="${ACTUAL?.id === p.id}">
        <span class="c">${escapeHtml(p.categoria)}</span>
        <span class="t">${escapeHtml(p.titulo)}</span>
        <span class="tiny muted">${escapeHtml(p.base)}</span>
      </button>`
    )
    .join("");

  host.querySelectorAll("[data-id]").forEach((btn) =>
    btn.addEventListener("click", () => seleccionar(btn.dataset.id))
  );
}

function seleccionar(id) {
  ACTUAL = PLANTILLAS.find((p) => p.id === id);
  if (!ACTUAL) return;

  document.querySelector("[data-tpl-title]").textContent = ACTUAL.titulo;
  document.querySelector("[data-tpl-meta]").textContent = `${ACTUAL.categoria} · ${ACTUAL.base} · ${ACTUAL.descripcion}`;

  const keys = placeholders(ACTUAL.cuerpo);
  const host = document.querySelector("[data-fields]");
  host.innerHTML = keys
    .map(
      (k) => `<div class="field">
        <label for="f-${k}">${escapeHtml(humanize(k))}</label>
        <input class="input" id="f-${k}" data-key="${k}" type="text" placeholder="${escapeHtml(humanize(k))}" />
      </div>`
    )
    .join("");

  host.querySelectorAll("[data-key]").forEach((input) =>
    input.addEventListener("input", pintar)
  );

  renderList();
  pintar();
}

function pintar() {
  if (!ACTUAL) return;
  const values = {};
  document.querySelectorAll("[data-key]").forEach((input) => {
    values[input.dataset.key] = input.value.trim();
  });
  const doc = ACTUAL.cuerpo.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
    return values[key] || `[${humanize(key)}]`;
  });
  document.querySelector("[data-doc]").value = doc;
}

async function mount() {
  const host = document.querySelector("[data-tpl-list]");
  if (!host) return;

  try {
    PLANTILLAS = await loadJSON("data/plantillas.json");
  } catch (err) {
    console.error(err);
    toast("No se pudieron cargar las plantillas.", "error");
    return;
  }

  document.querySelectorAll("[data-count]").forEach((el) => (el.textContent = PLANTILLAS.length));
  renderList();
  seleccionar(PLANTILLAS[0].id);

  document.querySelector("[data-search]")?.addEventListener("input", (e) => {
    QUERY = e.target.value;
    renderList();
  });

  document.querySelector("[data-copy]")?.addEventListener("click", async () => {
    const text = document.querySelector("[data-doc]").value;
    try {
      await navigator.clipboard.writeText(text);
      toast("Escrito copiado al portapapeles.", "ok");
    } catch {
      toast("No se pudo copiar. Seleccioná el texto manualmente.", "error");
    }
  });

  document.querySelector("[data-print]")?.addEventListener("click", () => {
    const text = document.querySelector("[data-doc]").value;
    const w = window.open("", "_blank");
    if (!w) {
      toast("Habilitá las ventanas emergentes para imprimir.", "error");
      return;
    }
    w.document.write(
      `<pre style="font:12pt/1.7 Georgia,serif;white-space:pre-wrap;padding:40px;max-width:720px;margin:auto">${escapeHtml(text)}</pre>`
    );
    w.document.close();
    w.focus();
    w.print();
  });

  document.querySelector("[data-download]")?.addEventListener("click", () => {
    if (!ACTUAL) return;
    const text = document.querySelector("[data-doc]").value;
    download(`${ACTUAL.id}.txt`, text);
  });
}

mount();
