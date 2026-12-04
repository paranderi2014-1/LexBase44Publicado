/**
 * ciudadano-ayuda.js · guías legales para el ciudadano.
 */
import { escapeHtml, icon } from "./app.js";

const GUIAS = [
  {
    id: "laboral",
    titulo: "Trabajo y despidos",
    puntos: [
      "Todo despido injustificado genera preaviso, indemnización por antigüedad, vacaciones y aguinaldo proporcionales.",
      "El empleador debe notificar por escrito y fundar la causa si alega despido justificado.",
      "Guardá contratos, recibos de salario, mensajes y registros de asistencia: son prueba esencial.",
      "Podés reclamar ante el Ministerio del Trabajo o en la vía judicial dentro de los plazos legales.",
    ],
  },
  {
    id: "familia",
    titulo: "Familia",
    titulo2: "",
    items: [
      "La cuota alimentaria es proporcional a las necesidades del niño/a y a la capacidad del obligado.",
      "Se puede pedir una cuota provisoria al iniciar la demanda y descuento directo sobre haberes.",
      "Los acuerdos de tenencia y régimen de comunicación deben priorizar el interés superior del niño.",
    ],
  },
  {
    id: "consumo",
    titulo: "Consumo",
    items: [
      "Tiene derecho a reclamar por productos defectuosos, cobros indebidos y publicidad engañosa.",
      "El primer paso es el reclamo escrito al proveedor; conserve número de gestión y respuestas.",
      "Puede presentar la denuncia ante la Secretaría de Defensa del Consumidor (SEDECO).",
    ],
  },
  {
    id: "arrendamientos",
    titulo: "Arrendamientos",
    items: [
      "El contrato debe constar por escrito e incluir plazo, precio, reajuste y depósito.",
      "Ante falta de pago, el camino es la intimación fehaciente y luego el juicio de desalojo.",
      "Documente el estado del inmueble al ingresar y al salir con fotos fechadas.",
    ],
  },
  {
    id: "ninez",
    titulo: "Niñez y adolescencia",
    items: [
      "El interés superior del niño rige toda decisión; el fuero especializado interviene siempre.",
      "Situaciones de riesgo se denuncian ante el Juzgado de Niñez y Adolescencia o la CODENI.",
    ],
  },
  {
    id: "violencia",
    titulo: "Violencia",
    items: [
      "Ante riesgo actual, llame al 911 o concurra a la comisaría más cercana de inmediato.",
      "Puede pedir medidas de protección ante el Juzgado de Paz o de Familia sin abogado.",
      "Guarde constancias médicas, denuncias previas y testimonios: son prueba esencial.",
    ],
  },
  {
    id: "tramites",
    titulo: "Trámites estatales",
    items: [
      "Certificados, antecedentes y legalizaciones se solicitan en el portal del organismo emisor.",
      "Verifique siempre el requisito vigente en la web oficial antes de pagar tasas.",
      "Los plazos de cada trámite los informa únicamente el organismo competente.",
    ],
  },
];

function mount() {
  const host = document.querySelector("[data-guides]");
  if (!host) return;
  host.innerHTML = GUIAS.map(
    (g) => `<details class="faq-item" id="${g.id}">
      <summary class="faq-q">
        <span>${escapeHtml(g.titulo)}</span>
        ${icon("chevronDown")}
      </summary>
      <div class="faq-a">
        <ul class="check-list">
          ${(g.items || []).map((i) => `<li>${escapeHtml(i)}</li>`).join("")}
        </ul>
        <div class="row wrap" style="margin-top:10px;gap:8px">
          <a class="btn btn-outline btn-sm" href="ciudadano-consulta.html">Consulta guiada</a>
          <a class="btn btn-outline btn-sm" href="chat.html">Preguntar a LexIA</a>
        </div>
      </div>
    </details>`
  ).join("");

  const target = location.hash.replace("#", "");
  if (target) {
    const el = document.getElementById(target);
    if (el && el.tagName === "DETAILS") el.open = true;
  }
}

mount();
