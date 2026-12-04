/**
 * ciudadano.js · portal ciudadano: grilla de módulos prioritarios.
 */
import { icon, escapeHtml } from "./app.js";

const MODULOS = [
  {
    titulo: "Necesito orientación",
    desc: "Consulta guiada por área legal, con preguntas simples y salida hacia el abogado cuando el caso lo requiere.",
    href: "ciudadano-consulta.html",
    icon: "compass",
    etiqueta: "Consulta guiada",
  },
  {
    titulo: "Quiero hacer un reclamo",
    desc: "Reclamos de consumo y laborales: cartas documento, notas de reclamo y cálculos indicativos.",
    href: "ciudadano-ayuda.html",
    icon: "megaphone",
    etiqueta: "Reclamos",
  },
  {
    titulo: "Necesito un documento",
    desc: "Contratos de alquiler, mutuos, poderes, prestación de servicios y acuerdos de pago.",
    href: "redactor.html",
    icon: "file",
    etiqueta: "Documentos esenciales",
  },
  {
    titulo: "Quiero hablar con un abogado",
    desc: "Derivación a un profesional matriculado con identidad y especialidad verificadas.",
    href: "contacto.html",
    icon: "user",
    etiqueta: "Derivación",
  },
  {
    titulo: "Quiero aprender mis derechos",
    desc: "Guías verificadas de derechos laborales, familia, consumo, arrendamientos, niñez, violencia y trámites.",
    href: "ciudadano-ayuda.html",
    icon: "book",
    etiqueta: "Centro de ayuda",
  },
  {
    titulo: "Necesito ayuda urgente",
    desc: "Ante riesgo actual llamá al 911 o concurrí a la comisaría más cercana. Para violencia de género hay medidas de protección.",
    href: "ciudadano-ayuda.html#violencia",
    icon: "alert",
    etiqueta: "Urgente",
  },
];

function mount() {
  const host = document.querySelector("[data-modulos]");
  if (!host) return;
  host.innerHTML = MODULOS.map(
    (m) => `<a class="tool-card" href="${m.href}">
      <span class="tc-icon">${icon(m.icon)}</span>
      <span class="eyebrow" style="font-size:9.5px">${escapeHtml(m.etiqueta)}</span>
      <h3>${escapeHtml(m.titulo)}</h3>
      <p>${escapeHtml(m.desc)}</p>
    </a>`
  ).join("");
}

mount();
