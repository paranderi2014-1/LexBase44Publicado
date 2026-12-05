/**
 * calculadora.js · vencimientos procesales (art. 148 CPC).
 *
 * Reglas implementadas a partir del bundle publicado:
 *  - el cómputo comienza el día hábil siguiente a la notificación;
 *  - en días hábiles se excluyen sábados, domingos, feriados y asuetos;
 *  - el vencimiento opera a las 18:00 hs (America/Asunción);
 *  - días corridos suman días calendario;
 *  - el plazo en horas se computa dentro de la jornada judicial 07:00–18:00.
 */
import { loadJSON, escapeHtml, formatDate, download, toast, icon } from "./app.js";

const HORA_LIMITE = 18;
const HORA_INICIO = 7;
const STORE_DUE = "lexia.vencimientos";

let FERIADOS = [];
let TIPO = "habiles";
let ULTIMO = null;

const toISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const fromISO = (iso) => new Date(`${iso}T12:00:00`);

function esNoHabil(d) {
  const dow = d.getDay();
  if (dow === 0 || dow === 6) return true;
  return FERIADOS.some((f) => f.fecha === toISO(d));
}

function sumarDiasHabiles(inicio, cantidad) {
  const d = new Date(inicio);
  let restantes = cantidad;
  let guard = 0;
  while (restantes > 0 && guard < 2000) {
    d.setDate(d.getDate() + 1);
    guard += 1;
    if (!esNoHabil(d)) restantes -= 1;
  }
  return d;
}

function sumarDiasCorridos(inicio, cantidad) {
  const d = new Date(inicio);
  d.setDate(d.getDate() + cantidad);
  return d;
}

function sumarHorasHabiles(inicio, horas) {
  let cursor = new Date(inicio);
  // Arranca en el siguiente tramo hábil a las 07:00 si la notificación fue fuera de horario.
  if (esNoHabil(cursor) || cursor.getHours() >= HORA_LIMITE) {
    cursor.setDate(cursor.getDate() + 1);
    while (esNoHabil(cursor)) cursor.setDate(cursor.getDate() + 1);
  }
  cursor.setHours(HORA_INICIO, 0, 0, 0);

  let restantes = horas;
  let guard = 0;
  while (restantes > 0 && guard < 5000) {
    guard += 1;
    const finJornada = new Date(cursor);
    finJornada.setHours(HORA_LIMITE, 0, 0, 0);
    const disponibles = (finJornada - cursor) / 3600000;
    if (restantes <= disponibles) {
      cursor = new Date(cursor.getTime() + restantes * 3600000);
      restantes = 0;
    } else {
      restantes -= disponibles;
      cursor.setDate(cursor.getDate() + 1);
      while (esNoHabil(cursor)) cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(HORA_INICIO, 0, 0, 0);
    }
  }
  return cursor;
}

function calcular() {
  const form = document.querySelector("[data-calc-form]");
  const fechaISO = form.fecha.value;
  const dias = Number(form.dias.value);
  const referencia = form.referencia.value.trim();
  if (!fechaISO || !dias) {
    toast("Ingresá la fecha de notificación y la cantidad de días.", "error");
    return;
  }

  const inicio = fromISO(fechaISO);
  let vencimiento;

  if (TIPO === "habiles") {
    const v = sumarDiasHabiles(inicio, dias);
    v.setHours(HORA_LIMITE, 0, 0, 0);
    vencimiento = v;
  } else if (TIPO === "corridos") {
    const v = sumarDiasCorridos(inicio, dias);
    v.setHours(HORA_LIMITE, 0, 0, 0);
    vencimiento = v;
  } else {
    const notif = new Date(inicio);
    notif.setHours(HORA_INICIO, 0, 0, 0);
    vencimiento = sumarHorasHabiles(notif, dias);
  }

  ULTIMO = { fecha: toISO(vencimiento), referencia, tipo: TIPO, dias };

  const host = document.querySelector("[data-result]");
  host.querySelector("[data-result-date]").textContent = formatDate(vencimiento, {
    weekday: "long",
  });
  host.querySelector("[data-result-detail]").textContent =
    `${TIPO === "habiles" ? "Días hábiles" : TIPO === "corridos" ? "Días corridos" : "Horas hábiles"} · ` +
    `${dias} ${TIPO === "horas" ? "hora(s)" : "día(s)"} · hora límite ${HORA_LIMITE}:00 hs · ` +
    `notificación ${formatDate(inicio)}`;
  host.querySelector("[data-result-actions]").removeAttribute("hidden");
  host.querySelector("[data-countdown]").removeAttribute("hidden");

  actualizarCountdown();
  actualizarUrgencia(vencimiento);
  actualizarLinks(vencimiento, referencia);
  pintarMisVencimientos();
}

function actualizarUrgencia(vencimiento) {
  const pill = document.querySelector("[data-urgencia]");
  if (!pill) return;
  const diff = vencimiento - new Date();
  if (diff < 0) {
    pill.className = "pill pill-urgente";
    pill.textContent = "Plazo vencido";
  } else if (diff < 48 * 3600000) {
    pill.className = "pill pill-urgente";
    pill.textContent = "Plazo urgente · menos de 48 hs";
  } else {
    pill.className = "pill pill-exito";
    pill.textContent = "Plazo en término · más de 48 hs";
  }
}

function actualizarCountdown() {
  if (!ULTIMO) return;
  const target = new Date(`${ULTIMO.fecha}T${String(HORA_LIMITE).padStart(2, "0")}:00:00`);
  const diff = target - new Date();
  const abs = Math.abs(diff);
  const d = Math.floor(abs / 86400000);
  const h = Math.floor((abs % 86400000) / 3600000);
  const m = Math.floor((abs % 3600000) / 60000);
  const s = Math.floor((abs % 60000) / 1000);
  const set = (sel, val) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = val;
  };
  set("[data-cd-d]", d);
  set("[data-cd-h]", String(h).padStart(2, "0"));
  set("[data-cd-m]", String(m).padStart(2, "0"));
  set("[data-cd-s]", String(s).padStart(2, "0"));
  actualizarUrgencia(target);
}

function actualizarLinks(vencimiento, referencia) {
  const fecha = toISO(vencimiento);
  const titulo = encodeURIComponent(referencia || "Vencimiento de plazo procesal");
  const wa = document.querySelector("[data-wa]");
  if (wa) {
    const texto = encodeURIComponent(
      `Recordatorio LexIAParaguay: mi plazo ${referencia ? `(${referencia}) ` : ""}vence el ${formatDate(vencimiento)} a las 18:00 hs.`
    );
    wa.href = `https://wa.me/?text=${texto}`;
  }
  const gcal = document.querySelector("[data-gcal]");
  if (gcal) {
    const start = `${fecha.replace(/-/g, "")}T180000`;
    const end = `${fecha.replace(/-/g, "")}T190000`;
    gcal.href =
      `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${titulo}` +
      `&dates=${start}/${end}&details=${encodeURIComponent("Calculado según art. 148 CPC con feriados oficiales CSJ — LexIAParaguay. Hora límite 18:00 hs.")}` +
      `&ctz=America%2FAsuncion`;
  }
}

function guardar() {
  if (!ULTIMO) return;
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(STORE_DUE) || "[]");
  } catch {
    list = [];
  }
  list = list.filter((v) => v.fecha !== ULTIMO.fecha || v.referencia !== ULTIMO.referencia);
  list.push({ ...ULTIMO, creado: new Date().toISOString() });
  localStorage.setItem(STORE_DUE, JSON.stringify(list));
  toast("Vencimiento guardado. Lo vas a ver en tu panel.", "ok");
  pintarMisVencimientos();
}

function descargarICS() {
  if (!ULTIMO) return;
  const fecha = ULTIMO.fecha.replace(/-/g, "");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//LexIAParaguay//Plazos//ES",
    "BEGIN:VEVENT",
    `UID:plazo-${Date.now()}@lexiaparaguay`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${fecha}T180000`,
    `DTEND:${fecha}T190000`,
    `SUMMARY:Vencimiento de plazo procesal (18:00 hs)`,
    `DESCRIPTION:Calculado según art. 148 CPC con feriados oficiales CSJ - LexIAParaguay`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  download(`vencimiento-${ULTIMO.fecha}.ics`, ics, "text/calendar;charset=utf-8");
}

function pintarFeriados() {
  const host = document.querySelector("[data-feriados]");
  const count = document.querySelector("[data-count-feriados]");
  if (!host) return;
  if (count) count.textContent = `${FERIADOS.length} días`;
  host.innerHTML = FERIADOS.map(
    (f) => `<div class="holiday-row">
      <span>${escapeHtml(f.nombre)}</span>
      <span class="row" style="gap:8px">
        <span class="holiday-date">${f.fecha}</span>
        <span class="pill ${f.tipo === "asueto" ? "pill-oro" : ""}">${f.tipo}</span>
      </span>
    </div>`
  ).join("");
}

function pintarMisVencimientos() {
  const host = document.querySelector("[data-mis-vencimientos]");
  if (!host) return;
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(STORE_DUE) || "[]");
  } catch {
    list = [];
  }
  if (!list.length) {
    host.innerHTML = `<div class="empty">${icon("calendar")}<span>Todavía no guardaste vencimientos.</span></div>`;
    return;
  }
  host.innerHTML = list
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map(
      (v) => `<div class="list-item">
        <span class="li-icon">${icon("calendar")}</span>
        <div class="li-main">
          <p class="li-title">${escapeHtml(v.referencia || "Plazo procesal")}</p>
          <p class="li-sub">${formatDate(v.fecha)} · 18:00 hs</p>
        </div>
        <button class="icon-btn" type="button" data-quitar="${escapeHtml(v.fecha)}" aria-label="Quitar">${icon("trash")}</button>
      </div>`
    )
    .join("");

  host.querySelectorAll("[data-quitar]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const fecha = btn.dataset.quitar;
      const rest = list.filter((v) => v.fecha !== fecha);
      localStorage.setItem(STORE_DUE, JSON.stringify(rest));
      pintarMisVencimientos();
    })
  );
}

async function mount() {
  const form = document.querySelector("[data-calc-form]");
  if (!form) return;

  try {
    const data = await loadJSON("data/feriados.json");
    FERIADOS = data.dias || [];
  } catch (err) {
    console.error(err);
  }
  pintarFeriados();
  pintarMisVencimientos();

  // Fecha por defecto: hoy en Paraguay.
  const hoy = new Date();
  form.fecha.value = toISO(hoy);
  form.fecha.max = "2026-12-31";

  document.querySelectorAll("[data-tipo]").forEach((btn) =>
    btn.addEventListener("click", () => {
      TIPO = btn.dataset.tipo;
      document.querySelectorAll("[data-tipo]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      const label = form.dias.closest(".field").querySelector("label");
      if (label) label.textContent = TIPO === "horas" ? "Cantidad de horas" : "Cantidad de días";
      form.dias.max = TIPO === "horas" ? "72" : "365";
      if (TIPO === "horas" && Number(form.dias.value) > 72) form.dias.value = 24;
    })
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    calcular();
  });

  document.querySelector("[data-save]")?.addEventListener("click", guardar);
  document.querySelector("[data-ics]")?.addEventListener("click", descargarICS);

  setInterval(actualizarCountdown, 1000);
  calcular();
}

mount();
