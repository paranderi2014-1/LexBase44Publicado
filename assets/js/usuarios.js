/**
 * usuarios.js · cuenta actual, invitaciones locales y roles.
 */
import { auth, escapeHtml, icon, toast, formatDate } from "./app.js";

const STORE = "lexia.invitaciones";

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

function pintar() {
  const host = document.querySelector("[data-users]");
  if (!host) return;
  const me = auth.get();
  const invites = leer();

  const iniciales = (name) =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("");

  host.innerHTML = `
    ${
      me
        ? `<div class="user-row">
            <span class="user-avatar">${escapeHtml(iniciales(me.nombre || me.email))}</span>
            <div style="flex:1;min-width:0">
              <p class="small" style="font-weight:700">${escapeHtml(me.nombre || me.email)}</p>
              <p class="tiny muted">${escapeHtml(me.email)} · ${escapeHtml(me.rol || "abogado")}</p>
            </div>
            <span class="pill pill-exito">Vos</span>
          </div>`
        : ""
    }
    ${
      invites.length
        ? invites
            .map(
              (i) => `<div class="user-row">
                <span class="user-avatar">${escapeHtml(iniciales(i.email))}</span>
                <div style="flex:1;min-width:0">
                  <p class="small" style="font-weight:700">${escapeHtml(i.email)}</p>
                  <p class="tiny muted">${escapeHtml(i.rol)} · invitado ${formatDate(i.fecha)}</p>
                </div>
                <span class="pill pill-oro">Invitación enviada</span>
                <button class="icon-btn" type="button" data-del="${escapeHtml(i.email)}" aria-label="Quitar">${icon("trash")}</button>
              </div>`
            )
            .join("")
        : `<p class="small muted" style="padding-top:10px">Todavía no hay usuarios registrados.</p>`
    }`;

  host.querySelectorAll("[data-del]").forEach((btn) =>
    btn.addEventListener("click", () => {
      guardar(leer().filter((i) => i.email !== btn.dataset.del));
      pintar();
    })
  );
}

function mount() {
  const form = document.querySelector("[data-invite-form]");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast("Ingrese un correo electrónico válido.", "error");
      return;
    }
    const list = leer().filter((i) => i.email !== email);
    list.unshift({ email, rol: form.rol.value, fecha: new Date().toISOString() });
    guardar(list);
    form.reset();
    pintar();
    toast(`Invitación registrada para ${email}.`, "ok");
  });

  pintar();
}

mount();
