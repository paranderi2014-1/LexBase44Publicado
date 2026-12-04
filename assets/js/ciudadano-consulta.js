/**
 * ciudadano-consulta.js · cuestionario guiado con resumen y camino recomendado.
 */
import { escapeHtml, icon, toast } from "./app.js";

const STORE = "lexia.consultas";

const AREA_INFO = {
  Laboral: {
    guia: "Revisá la liquidación que corresponde y conservá recibos de salario y contrato.",
    href: "liquidaciones.html",
    cta: "Calcular mi liquidación",
  },
  Familia: {
    guia: "Las cuestiones de familia tramitan en el fuero especializado. Si hay niños involucrados se puede pedir cuota provisoria.",
    href: "redactor.html",
    cta: "Ver modelo de demanda de alimentos",
  },
  Consumo: {
    guia: "El primer paso es el reclamo escrito al proveedor. Conservá número de gestión y respuestas para denunciar ante SEDECO.",
    href: "ciudadano-ayuda.html#consumo",
    cta: "Leer la guía de consumo",
  },
  Arrendamientos: {
    guia: "Revisá plazo, precio, reajuste y depósito del contrato. Ante falta de pago corresponde intimación fehaciente y luego desalojo.",
    href: "ciudadano-ayuda.html#arrendamientos",
    cta: "Leer la guía de alquileres",
  },
  "Niñez y adolescencia": {
    guia: "Rige el interés superior del niño. Las situaciones de riesgo se denuncian ante el Juzgado de Niñez o la CODENI.",
    href: "ciudadano-ayuda.html#ninez",
    cta: "Leer la guía de niñez",
  },
  Violencia: {
    guia: "Ante riesgo actual llamá al 911 de inmediato. Podés pedir medidas de protección sin abogado.",
    href: "ciudadano-ayuda.html#violencia",
    cta: "Leer la guía de violencia",
  },
  Trámites: {
    guia: "Verificá el requisito oficial en la web del organismo emisor antes de pagar tasas.",
    href: "ciudadano-ayuda.html#tramites",
    cta: "Leer la guía de trámites",
  },
};

const info = (area) =>
  AREA_INFO[area] || {
    guia: "Revisá el centro de ayuda legal para orientarte sobre el área y los pasos iniciales.",
    href: "ciudadano-ayuda.html",
    cta: "Ver centro de ayuda",
  };

const valor = (host) =>
  host.querySelector('[data-value][aria-pressed="true"]')?.dataset.value || "";

function mount() {
  const form = document.querySelector("[data-consulta-form]");
  if (!form) return;

  const areas = form.querySelector("[data-areas]");
  const situaciones = form.querySelector("[data-situaciones]");

  [areas, situaciones].forEach((host) =>
    host.querySelectorAll("[data-value]").forEach((btn) =>
      btn.addEventListener("click", () => {
        host
          .querySelectorAll("[data-value]")
          .forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      })
    )
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const area = valor(areas);
    const situacion = valor(situaciones);
    const relato = form.relato.value.trim();

    if (!area) {
      toast("Elegí el área de tu problema para continuar.", "error");
      return;
    }

    try {
      const list = JSON.parse(localStorage.getItem(STORE) || "[]");
      list.unshift({ area, situacion, relato, fecha: new Date().toISOString() });
      localStorage.setItem(STORE, JSON.stringify(list.slice(0, 50)));
    } catch {
      /* almacenamiento no disponible */
    }

    const urgente = area === "Violencia" || /violencia|urgente|amenaza|riesgo|peligro/i.test(relato);
    const camino = urgente
      ? {
          titulo: "Consulta con abogado",
          desc: "Por la urgencia o la naturaleza del caso conviene una consulta profesional antes de presentar cualquier escrito.",
        }
      : {
          titulo: "Orientación gratuita",
          desc: "Podés empezar con la guía del área y las herramientas de la plataforma; si el caso lo requiere, derivalo a un abogado.",
        };

    const data = info(area);
    const result = document.querySelector("[data-result]");
    result.classList.remove("hidden");
    result.querySelector("[data-result-area]").textContent = area;
    result.querySelector("[data-result-body]").innerHTML = `
      <div class="stack">
        <p class="small"><strong>Situación:</strong> ${escapeHtml(situacion || "No especificada")}</p>
        <p class="small"><strong>Tu relato:</strong> ${escapeHtml(relato || "—")}</p>
        <div class="alert">${icon("info")}<span>${escapeHtml(data.guia)}</span></div>
        <div class="card card-pad" style="background:hsl(var(--muted)/.4)">
          <p class="eyebrow">Camino recomendado</p>
          <p style="font-weight:700;margin-top:4px">${escapeHtml(camino.titulo)}</p>
          <p class="small muted" style="margin-top:4px">${escapeHtml(camino.desc)}</p>
        </div>
        <div class="row wrap">
          <a class="btn btn-primary" href="${data.href}">${escapeHtml(data.cta)}</a>
          <a class="btn btn-outline" href="chat.html">Preguntar a LexIA</a>
          <a class="btn btn-wa" href="https://wa.me/595983649896" target="_blank" rel="noopener">Hablar con un abogado</a>
        </div>
        <p class="tiny muted">Consulta guardada solo en este navegador.</p>
      </div>`;

    result.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

mount();
