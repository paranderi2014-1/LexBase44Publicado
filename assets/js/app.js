/**
 * LexIAParaguay — reconstrucción estática
 * app.js · shell compartido: iconos, cabecera, sub-navegación, pie, tema,
 * reloj oficial de Paraguay, sesión local y utilidades comunes.
 */

/* ---------------- Iconos (lucide, trazo 2) ---------------- */
const ICONS = {
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  pen: '<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  compass: '<path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/><circle cx="12" cy="12" r="10"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  whatsapp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.5 9.5a3 3 0 0 0 5 3.5"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
  mapPin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  print: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3h12v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  bookMarked: '<path d="M10 2v8l3-3 3 3V2"/><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>',
  fileSearch: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><circle cx="11.5" cy="14.5" r="2.5"/><path d="M13.3 16.3 15 18"/>',
  landmark: '<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="m12 2 8 5H4z"/>',
  gitBranch: '<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
};

export function icon(name, size) {
  const path = ICONS[name] || ICONS.info;
  const s = size ? ` width="${size}" height="${size}"` : "";
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${s}>${path}</svg>`;
}

/* ---------------- Modelo de navegación ---------------- */
export const TOOLS = [
  { href: "dashboard.html", label: "Dashboard", icon: "grid" },
  { href: "chat.html", label: "Chat Ley Py", icon: "message" },
  { href: "expedientes.html", label: "Visor de Expedientes", icon: "file" },
  { href: "redactor.html", label: "Redactor Judicial", icon: "pen" },
  { href: "biblioteca.html", label: "Biblioteca", icon: "book" },
  { href: "diccionario.html", label: "Diccionario", icon: "search" },
  { href: "liquidaciones.html", label: "Liquidación Laboral", icon: "wallet" },
  { href: "calculadora.html", label: "Calculadora de Plazos", icon: "calendar" },
  { href: "enlaces-interes.html", label: "Enlaces", icon: "link" },
  { href: "ciudadano.html", label: "Portal Ciudadano", icon: "user" },
];

const PRIMARY_NAV = [
  { href: "index.html", label: "Principal" },
  { href: "dashboard.html", label: "Dashboard" },
  { href: "chat.html", label: "Chat Ley Py" },
  { href: "expedientes.html", label: "Visor de Expedientes" },
];

/* ---------------- Sesión local (demo) ---------------- */
const SESSION_KEY = "lexia.session";

export const auth = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  },
  set(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem(SESSION_KEY);
  },
  displayName() {
    const u = this.get();
    if (!u) return "Invitado";
    return u.nombre || u.email.split("@")[0];
  },
};

/* ---------------- Shell ---------------- */
const LOGO = "assets/img/app_logo.png";

function currentPage() {
  const file = location.pathname.split("/").pop() || "index.html";
  return file === "" ? "index.html" : file;
}

function buildHeader() {
  const page = currentPage();
  const user = auth.get();

  const navLinks = PRIMARY_NAV.map(
    (n) => `<a href="${n.href}"${n.href === page ? ' aria-current="page"' : ""}>${n.label}</a>`
  ).join("");

  const account = user
    ? `<a class="btn btn-outline btn-sm" href="dashboard.html">${icon("user")} ${escapeHtml(auth.displayName())}</a>
       <button class="icon-btn" type="button" data-logout title="Cerrar sesión" aria-label="Cerrar sesión">${icon("logout")}</button>`
    : `<a class="btn btn-primary btn-sm" href="index.html">Ingresar</a>`;

  const mobileItems = TOOLS.map(
    (t) => `<a href="${t.href}">${icon(t.icon)} ${t.label}</a>`
  ).join("");

  return `
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="index.html" aria-label="LexIAParaguay — inicio">
        <img class="brand-logo" src="${LOGO}" alt="LexIAParaguay" />
        <span>
          <span class="brand-name">LexIAPy</span>
          <span class="brand-sub">Inteligencia Jurídica · ${escapeHtml(auth.displayName())}</span>
        </span>
      </a>
      <nav class="header-nav" aria-label="Navegación principal">${navLinks}</nav>
      <div class="header-right">
        <span class="badge-seguro">${icon("shield", 12)} Seguro</span>
        <button class="icon-btn" type="button" data-theme-toggle title="Cambiar tema" aria-label="Cambiar tema">${icon("moon")}</button>
        ${account}
        <button class="icon-btn" type="button" data-menu-toggle aria-expanded="false" aria-label="Abrir menú">${icon("menu")}</button>
      </div>
    </div>
    <div class="subnav">
      <div class="subnav-inner" aria-label="Herramientas">
        ${TOOLS.map(
          (t) =>
            `<a href="${t.href}"${t.href === page ? ' aria-current="page"' : ""}>${icon(t.icon)} ${t.label}</a>`
        ).join("")}
      </div>
    </div>
    <div class="mobile-menu" data-menu hidden>
      ${mobileItems}
      <div class="divider"></div>
      <a href="quienes-somos.html">${icon("compass")} Quiénes somos</a>
      <a href="contacto.html">${icon("phone")} Contacto</a>
      <a href="legal.html">${icon("shield")} Legal y privacidad</a>
      <a href="usuarios.html">${icon("users")} Usuarios</a>
    </div>
  </header>`;
}

function buildFooter() {
  return `
  <footer class="site-footer">
    <div class="footer-inner">
      <div>
        <h4>Sede central y despacho Asunción</h4>
        <p>Félix Trujillo 6737 c/ San Ramón, Asunción, Paraguay.</p>
        <p style="margin-top:8px"><a href="mailto:abgparanderi1@gmail.com">abgparanderi1@gmail.com</a></p>
        <p><a href="tel:+595983649896">0983 649 896 · (+595 983 649 896)</a></p>
        <p class="tiny" style="margin-top:10px">Lunes a Viernes 08:00 a 18:00 hs · Sábados 08:00 a 12:00 hs<br />Guardia de urgencias 24/7 para el Fuero Penal y Niñez.</p>
      </div>
      <div>
        <h4>Herramientas</h4>
        <ul>
          ${TOOLS.slice(0, 6)
            .map((t) => `<li><a href="${t.href}">${t.label}</a></li>`)
            .join("")}
        </ul>
      </div>
      <div>
        <h4>Plataforma</h4>
        <ul>
          <li><a href="quienes-somos.html">Quiénes somos</a></li>
          <li><a href="contacto.html">Contacto</a></li>
          <li><a href="legal.html">Términos y privacidad</a></li>
          <li><a href="usuarios.html">Usuarios y roles</a></li>
          <li><a href="ciudadano.html">Portal ciudadano</a></li>
        </ul>
        <h4 style="margin-top:16px">Hora oficial Paraguay</h4>
        <p class="clock-live" data-clock>--:--:--</p>
        <p class="tiny" data-clock-date>America/Asunción</p>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} LexIAParaguay · Abg. Cristhian Paranderi</span>
      <span>Reconstrucción estática del sitio publicado · sin dependencia de la plataforma original</span>
    </div>
  </footer>`;
}

/* ---------------- Reloj oficial Paraguay ---------------- */
const timeFmt = new Intl.DateTimeFormat("es-PY", {
  timeZone: "America/Asuncion",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
const dateFmt = new Intl.DateTimeFormat("es-PY", {
  timeZone: "America/Asuncion",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function startClock() {
  const tick = () => {
    const now = new Date();
    document.querySelectorAll("[data-clock]").forEach((el) => {
      el.textContent = timeFmt.format(now);
    });
    document.querySelectorAll("[data-clock-date]").forEach((el) => {
      el.textContent = capitalize(dateFmt.format(now));
    });
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------------- Utilidades ---------------- */
export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatDate(value, opts) {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("es-PY", {
    timeZone: "America/Asuncion",
    day: "2-digit",
    month: "long",
    year: "numeric",
    ...opts,
  }).format(d);
}

export function toast(message, kind = "info") {
  let host = document.querySelector("[data-toast-host]");
  if (!host) {
    host = document.createElement("div");
    host.setAttribute("data-toast-host", "");
    host.style.cssText =
      "position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:200;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none";
    document.body.appendChild(host);
  }
  const el = document.createElement("div");
  const tone =
    kind === "error"
      ? "border-color:hsl(var(--urgente)/.5);color:hsl(var(--urgente))"
      : kind === "ok"
        ? "border-color:hsl(var(--exito)/.5);color:hsl(var(--exito))"
        : "";
  el.setAttribute("role", "status");
  el.style.cssText = `background:hsl(var(--card));border:1px solid hsl(var(--border));${tone};border-radius:12px;padding:11px 16px;font-size:12.5px;font-weight:600;box-shadow:var(--shadow-float);max-width:min(92vw,420px)`;
  el.textContent = message;
  host.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity .3s, transform .3s";
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    setTimeout(() => el.remove(), 320);
  }, 2600);
}

export async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error(`No se pudo cargar ${path}`);
  return res.json();
}

export function download(filename, text, type = "text/plain;charset=utf-8") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ---------------- Tema ---------------- */
function applyTheme(theme) {
  const dark = theme !== "light";
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem("lexia.theme", dark ? "dark" : "light");
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.innerHTML = dark ? icon("sun") : icon("moon");
  });
}

/* ---------------- Arranque ---------------- */
function mount() {
  const headerHost = document.querySelector("[data-header]");
  const footerHost = document.querySelector("[data-footer]");
  if (headerHost) headerHost.innerHTML = buildHeader();
  if (footerHost) footerHost.innerHTML = buildFooter();

  applyTheme(localStorage.getItem("lexia.theme") || "dark");
  startClock();

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) =>
    btn.addEventListener("click", () =>
      applyTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")
    )
  );

  document.querySelectorAll("[data-menu-toggle]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const menu = document.querySelector("[data-menu]");
      if (!menu) return;
      const open = menu.hasAttribute("hidden");
      menu.toggleAttribute("hidden", !open);
      btn.setAttribute("aria-expanded", String(open));
      btn.innerHTML = open ? icon("x") : icon("menu");
    })
  );

  document.querySelectorAll("[data-logout]").forEach((btn) =>
    btn.addEventListener("click", () => {
      auth.clear();
      location.href = "index.html";
    })
  );

  // Guardia de sesión para páginas privadas.
  const guarded = document.body.dataset.requiresAuth === "true";
  if (guarded && !auth.get()) {
    location.replace("index.html");
    return;
  }

  // Marca de año en curso en cualquier [data-year].
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mount);
} else {
  mount();
}
