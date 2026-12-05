/**
 * chat.js · asistente local del Chat Ley Py.
 *
 * La versión publicada consultaba un modelo de lenguaje a través del backend de
 * Base44. Esta reconstrucción no tiene backend: responde con recuperación local
 * sobre el diccionario jurídico (489 términos) y la biblioteca de normas (29
 * leyes), mostrando siempre las fuentes encontradas.
 */
import { loadJSON, escapeHtml, icon, toast } from "./app.js";

const STOP = new Set([
  "que", "qué", "como", "cómo", "cual", "cuál", "cuando", "cuándo", "donde", "dónde",
  "para", "por", "con", "sin", "los", "las", "del", "una", "uno", "unos", "unas", "porque",
  "sobre", "entre", "este", "esta", "esto", "esos", "esas", "hay", "ser", "son", "está",
  "puedo", "debo", "hacer", "tengo", "aplica", "aplicar", "caso", "legal", "ley", "derecho",
  "quiero", "necesito", "saber", "dime", "decir", "explica", "explicar", "significa",
]);

const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ");

function tokens(text) {
  return norm(text)
    .split(/\s+/)
    .filter((t) => t.length > 3 && !STOP.has(t));
}

let DATA = { terminos: [], normas: [] };

function searchTerms(q, limit = 3) {
  const words = tokens(q);
  if (!words.length) return [];
  const scored = DATA.terminos
    .map((t) => {
      const hay = norm(`${t.termino} ${t.definicion}`);
      let score = 0;
      words.forEach((w) => {
        if (norm(t.termino).includes(w)) score += 6;
        else if (hay.includes(w)) score += 2;
      });
      return { t, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.t);
}

function searchNormas(q, limit = 3) {
  const words = tokens(q);
  if (!words.length) return [];
  return DATA.normas
    .map((n) => {
      const hay = norm(`${n.titulo} ${n.categoria} ${n.numero}`);
      let score = 0;
      words.forEach((w) => {
        if (norm(n.titulo).includes(w)) score += 5;
        else if (hay.includes(w)) score += 1;
      });
      return { n, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.n);
}

const INTENTS = [
  {
    test: /^(hola|buenas|buen d[ií]a|buenas tardes|buenas noches|hey|qu[eé] tal)/i,
    reply: () =>
      "Buen día. Soy el asistente de LexIAParaguay. Puedo ayudarte con definiciones del diccionario jurídico, con la referencia normativa de la biblioteca y con el cálculo de plazos procesales del art. 148 CPC. ¿Sobre qué tema necesitás orientación?",
    chips: ["plazos procesales", "prescripción", "despido laboral", "alimentos"],
  },
  {
    test: /(plazo|art[ií]culo 148|art\. 148|d[ií]as h[aá]biles)/i,
    reply: () =>
      "Los plazos procesales del <strong>art. 148 del Código Procesal Civil</strong> se computan en días hábiles: se excluyen sábados, domingos, feriados nacionales y asuetos de la Corte Suprema de Justicia. El vencimiento opera a las <strong>18:00 hs</strong> del último día hábil.\n\nPodés calcularlo con la herramienta dedicada, que ya incluye el calendario de feriados 2026.",
    chips: ["abrir calculadora", "feriados 2026"],
    action: { label: "Abrir calculadora de plazos", href: "calculadora.html" },
  },
  {
    test: /(despido|indemnizaci[oó]n|preaviso|aguinaldo|vacaciones|laboral)/i,
    reply: () =>
      "En materia laboral rige el <strong>Código del Trabajo (Ley 213/93)</strong>. El despido injustificado genera derecho a preaviso (art. 87), indemnización por antigüedad (art. 91), vacaciones proporcionales y aguinaldo proporcional. El despido justificado debe fundarse en las causales del art. 81 y notificarse por escrito.\n\nLa liquidación completa se puede estimar en la herramienta de liquidación laboral.",
    chips: ["calcular liquidación", "plazo para reclamar"],
    action: { label: "Abrir liquidación laboral", href: "liquidaciones.html" },
  },
  {
    test: /(alimento|cuota alimentaria|tenencia|r[eé]gimen de comunicaci[oó]n)/i,
    reply: () =>
      "La prestación alimentaria se rige por la <strong>Ley 1680/01 (Código de la Niñez y la Adolescencia)</strong>, arts. 94 y siguientes. Se puede pedir una <strong>cuota provisoria</strong> al iniciar la demanda, y el juez puede disponer descuento directo sobre haberes. La obligación es proporcional a las necesidades del niño/a y a la capacidad económica del obligado.",
    chips: ["modelo de demanda de alimentos", "documentos necesarios"],
    action: { label: "Ver plantilla de alimentos", href: "redactor.html" },
  },
];

function buildAnswer(question) {
  const intent = INTENTS.find((i) => i.test.test(question));
  const terms = searchTerms(question);
  const normas = searchNormas(question);

  const parts = [];
  if (intent) parts.push(intent.reply());

  if (terms.length) {
    parts.push(
      `<strong>Definiciones del diccionario jurídico</strong>\n` +
        terms
          .map((t) => `• <strong>${escapeHtml(t.termino)}:</strong> ${escapeHtml(t.definicion)}`)
          .join("\n")
    );
  }

  if (!parts.length) {
    parts.push(
      "No encontré una coincidencia directa en el diccionario ni en la biblioteca para esa consulta. Probá con un término jurídico puntual (por ejemplo «usucapión», «amparo», «prescripción») o revisá la biblioteca de normas."
    );
  }

  parts.push(
    "<em>Respuesta orientativa generada por recuperación local sobre las fuentes de la plataforma. Requiere verificación profesional.</em>"
  );

  return {
    html: parts.join("\n\n"),
    sources: [
      ...terms.map((t) => ({ label: t.termino, href: "diccionario.html" })),
      ...normas.map((n) => ({
        label: `Ley ${n.numero}`,
        href: n.url_oficial || "biblioteca.html",
      })),
    ],
    chips: intent?.chips || [],
    action: intent?.action,
  };
}

function bubble(msg, who) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${who}`;
  const body = msg.html
    .split("\n\n")
    .map((p) => `<p>${p.replace(/\n/g, "<br />")}</p>`)
    .join("");
  const sources = msg.sources?.length
    ? `<div class="sources">${msg.sources
        .map(
          (s) =>
            `<a href="${s.href}"${s.href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${escapeHtml(s.label)}</a>`
        )
        .join("")}</div>`
    : "";
  const action = msg.action
    ? `<div style="margin-top:10px"><a class="btn btn-outline btn-sm" href="${msg.action.href}">${escapeHtml(msg.action.label)}</a></div>`
    : "";
  wrap.innerHTML = `<div class="bubble">${who === "bot" ? '<div class="who">LexIA</div>' : ""}${body}${action}${sources}</div>`;
  return wrap;
}

function scrollLog(log) {
  log.scrollTop = log.scrollHeight;
}

function renderChips(chips) {
  const host = document.querySelector("[data-suggestions]");
  if (!host) return;
  host.innerHTML = chips.map((c) => `<button type="button">${escapeHtml(c)}</button>`).join("");
  bindChips();
}

function bindChips() {
  document.querySelectorAll("[data-suggestions] button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.textContent.trim();
      if (/^abrir calculadora/i.test(text)) {
        location.href = "calculadora.html";
        return;
      }
      if (/^calcular liquidaci/i.test(text)) {
        location.href = "liquidaciones.html";
        return;
      }
      if (/^modelo de demanda/i.test(text)) {
        location.href = "redactor.html";
        return;
      }
      const form = document.querySelector("[data-chat-form]");
      if (!form) return;
      form.q.value = text;
      form.requestSubmit();
    });
  });
}

function ask(question) {
  const log = document.querySelector("[data-chat-log]");
  if (!log || !question.trim()) return;

  log.appendChild(bubble({ html: escapeHtml(question) }, "user"));
  scrollLog(log);

  const typing = document.createElement("div");
  typing.className = "msg bot";
  typing.innerHTML = `<div class="bubble"><span class="typing"><span></span><span></span><span></span></span></div>`;
  log.appendChild(typing);
  scrollLog(log);

  setTimeout(() => {
    typing.remove();
    const answer = buildAnswer(question);
    log.appendChild(bubble(answer, "bot"));
    scrollLog(log);
    if (answer.chips?.length) renderChips(answer.chips);
  }, 520);
}

async function mount() {
  const log = document.querySelector("[data-chat-log]");
  if (!log) return;

  log.appendChild(
    bubble(
      {
        html:
          "Buen día. Soy <strong>LexIA</strong>, el asistente jurídico de LexIAParaguay.\n\nPuedo buscar definiciones en el diccionario, indicarte la norma aplicable y ayudarte con plazos y liquidaciones. Contame tu consulta.",
        sources: [],
      },
      "bot"
    )
  );

  const form = document.querySelector("[data-chat-form]");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = form.q.value;
    if (!value.trim()) return;
    form.q.value = "";
    form.q.style.height = "auto";
    ask(value);
  });

  form?.q?.addEventListener("input", (e) => {
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
  });

  form?.q?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  bindChips();

  try {
    const [terminos, normas] = await Promise.all([
      loadJSON("data/terminos.json"),
      loadJSON("data/normas.json"),
    ]);
    DATA = { terminos, normas };
  } catch (err) {
    console.error(err);
    toast("No se pudieron cargar las fuentes locales.", "error");
  }
}

mount();
