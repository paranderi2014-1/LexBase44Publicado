/**
 * enlaces.js · accesos oficiales agrupados (PJ, CSJ, Catastro).
 */
import { loadJSON, escapeHtml, icon, toast } from "./app.js";

function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

async function mount() {
  const host = document.querySelector("[data-groups]");
  if (!host) return;

  let groups = [];
  try {
    groups = await loadJSON("data/enlaces.json");
  } catch (err) {
    console.error(err);
    toast("No se pudieron cargar los enlaces.", "error");
    return;
  }

  host.innerHTML = groups
    .map(
      (g) => `<section class="card card-pad stack">
        <div class="row-between">
          <p class="eyebrow">${escapeHtml(g.grupo)}</p>
          <span class="pill">${g.items.length}</span>
        </div>
        <div class="link-grid">
          ${g.items
            .map(
              (i) => `<a class="link-card" href="${i.url}" target="_blank" rel="noopener noreferrer">
                <span class="lc-icon">${icon("external")}</span>
                <span style="min-width:0">
                  <span class="t">${escapeHtml(i.nombre)}</span>
                  <span class="d">${escapeHtml(i.descripcion)}</span>
                  <span class="tiny muted mono" style="display:block;margin-top:4px">${escapeHtml(hostOf(i.url))}</span>
                </span>
              </a>`
            )
            .join("")}
        </div>
      </section>`
    )
    .join("");
}

mount();
