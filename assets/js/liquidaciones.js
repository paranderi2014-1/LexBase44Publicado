/**
 * liquidaciones.js · liquidación laboral (arts. 87, 91, 218 y 243 CT).
 * Fórmulas tomadas del módulo publicado de la aplicación.
 */
import { escapeHtml, toast } from "./app.js";

const gs = new Intl.NumberFormat("es-PY", {
  style: "currency",
  currency: "PYG",
  maximumFractionDigits: 0,
});

const money = (n) => gs.format(Number.isFinite(n) ? n : 0);

const diasVacaciones = (anios) => (anios > 10 ? 30 : anios > 5 ? 18 : 12);
const diasPreaviso = (anios) => (anios >= 10 ? 90 : anios >= 5 ? 60 : anios >= 1 ? 45 : 30);

let ULTIMO = null;

function calcular({ salario, ingreso, egreso, motivo }) {
  const monto = Number(salario);
  const ini = new Date(`${ingreso}T00:00:00`);
  const fin = new Date(`${egreso}T00:00:00`);
  if (!monto || monto <= 0 || Number.isNaN(ini.getTime()) || Number.isNaN(fin.getTime()) || fin <= ini) {
    return null;
  }

  let meses = (fin.getFullYear() - ini.getFullYear()) * 12 + (fin.getMonth() - ini.getMonth());
  if (fin.getDate() < ini.getDate()) meses -= 1;
  meses = Math.max(meses, 0);

  const anios = Math.floor(meses / 12);
  const mesesResto = meses % 12;
  const salarioDiario = monto / 30;

  const inicioAnio = new Date(fin.getFullYear(), 0, 1);
  const desde = ini > inicioAnio ? ini : inicioAnio;
  const diasDevengados = Math.max(1, Math.round((fin - desde) / 86400000) + 1);
  const mesesAnio = Math.min(12, diasDevengados / 30.4);

  const items = [];

  if (motivo === "despido") {
    const aniosIndemnizables = anios + (mesesResto > 6 ? 1 : 0);
    items.push({
      concepto: "Indemnización por despido injustificado",
      detalle: `${aniosIndemnizables} año(s) indemnizable(s) × 15 salarios diarios`,
      monto: aniosIndemnizables * 15 * salarioDiario,
      articulo: "Art. 91 CT",
    });
    items.push({
      concepto: "Preaviso no otorgado",
      detalle: `${diasPreaviso(anios)} días según antigüedad`,
      monto: diasPreaviso(anios) * salarioDiario,
      articulo: "Art. 87 CT",
    });
  }

  const diasVac = diasVacaciones(anios) * (mesesAnio / 12);
  items.push({
    concepto: "Vacaciones proporcionales no gozadas",
    detalle: `${diasVac.toFixed(1)} días hábiles`,
    monto: diasVac * salarioDiario,
    articulo: "Art. 218 CT",
  });
  items.push({
    concepto: "Aguinaldo proporcional",
    detalle: `${mesesAnio.toFixed(1)} de 12 meses devengados en el año`,
    monto: (mesesAnio / 12) * monto,
    articulo: "Art. 243 CT",
  });

  return {
    anios,
    mesesResto,
    antiguedad: `${anios} año(s) y ${mesesResto} mes(es)`,
    salarioDiario,
    mesesAnio,
    items,
    total: items.reduce((acc, i) => acc + i.monto, 0),
  };
}

function pintar(res) {
  const host = document.querySelector("[data-items]");
  const antig = document.querySelector("[data-antiguedad]");
  if (!host) return;

  if (!res) {
    host.innerHTML = `<div class="empty"><span>Sin datos para calcular.</span></div>`;
    if (antig) antig.textContent = "Completá salario y fechas para ver la liquidación.";
    return;
  }

  ULTIMO = res;
  if (antig) {
    antig.textContent = `Antigüedad: ${res.antiguedad} · Salario diario: ${money(res.salarioDiario)}`;
  }

  host.innerHTML = `
    ${res.items
      .map(
        (i) => `<div class="list-item" style="align-items:flex-start">
          <div class="li-main">
            <p class="li-title">${escapeHtml(i.concepto)}</p>
            <p class="li-sub">${escapeHtml(i.detalle)} · <span class="mono tiny">${escapeHtml(i.articulo)}</span></p>
          </div>
          <span class="mono small" style="font-weight:700;white-space:nowrap">${money(i.monto)}</span>
        </div>`
      )
      .join("")}
    <div class="liq-total" style="margin-top:14px">
      <p class="eyebrow">Total estimado</p>
      <p class="n">${money(res.total)}</p>
    </div>`;
}

function imprimir() {
  if (!ULTIMO) {
    toast("Primero calculá la liquidación.", "error");
    return;
  }
  const w = window.open("", "_blank");
  if (!w) {
    toast("Habilitá las ventanas emergentes para descargar.", "error");
    return;
  }
  const rows = ULTIMO.items
    .map(
      (i) =>
        `<tr><td>${escapeHtml(i.concepto)}<br /><small>${escapeHtml(i.detalle)} · ${escapeHtml(i.articulo)}</small></td><td style="text-align:right">${money(i.monto)}</td></tr>`
    )
    .join("");
  w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8" /><title>Liquidación laboral</title>
    <style>body{font:12pt/1.6 Georgia,serif;max-width:720px;margin:40px auto;padding:0 24px;color:#111}
    h1{font-size:18pt}table{width:100%;border-collapse:collapse;margin-top:18px}
    td{padding:8px 0;border-bottom:1px solid #ddd;vertical-align:top}small{color:#555}
    tfoot td{font-weight:700;border-top:2px solid #111;border-bottom:0;padding-top:12px}</style></head><body>
    <h1>Liquidación laboral estimada</h1>
    <p>Antigüedad: ${escapeHtml(ULTIMO.antiguedad)} · Salario diario: ${money(ULTIMO.salarioDiario)}</p>
    <table><tbody>${rows}</tbody>
    <tfoot><tr><td>Total estimado</td><td style="text-align:right">${money(ULTIMO.total)}</td></tr></tfoot></table>
    <p style="margin-top:28px;font-size:10pt;color:#555">Documento orientativo generado por LexIAParaguay. No incluye salarios adeudados, comisiones ni adicionales. Requiere verificación profesional.</p>
    </body></html>`);
  w.document.close();
  w.focus();
  w.print();
}

function mount() {
  const form = document.querySelector("[data-liq-form]");
  if (!form) return;

  const update = () => {
    pintar(
      calcular({
        salario: form.salario.value,
        ingreso: form.ingreso.value,
        egreso: form.egreso.value,
        motivo: form.motivo.value,
      })
    );
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    update();
  });
  form.addEventListener("input", update);
  form.querySelector("[data-pdf]")?.addEventListener("click", imprimir);
  document.querySelector("[data-pdf]")?.addEventListener("click", imprimir);

  update();
}

mount();
