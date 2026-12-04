/**
 * LexIAParaguay — reconstrucción estática
 * auth.js · inicio de sesión, registro y recuperación de contraseña locales.
 * La app original autenticaba contra el backend de Base44; aquí la sesión se
 * guarda en localStorage para que la reconstrucción funcione sin servidor.
 */
import { auth, icon, toast } from "./app.js";

const DEMO_NOTE =
  "Reconstrucción sin backend: ingresá con cualquier correo y una contraseña de 4 caracteres o más.";

function setHint(form, text, kind) {
  const hint = form.querySelector("[data-auth-msg]");
  if (!hint) return;
  hint.textContent = text;
  hint.className =
    kind === "error"
      ? "alert alert-urgente"
      : kind === "ok"
        ? "alert alert-exito"
        : "alert";
}

function initLogin() {
  const form = document.querySelector("[data-login-form]");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const pass = form.password.value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setHint(form, "Ingresá un correo electrónico válido.", "error");
      return;
    }
    if (pass.length < 4) {
      setHint(form, "La contraseña debe tener al menos 4 caracteres.", "error");
      return;
    }
    const nombre = email.split("@")[0].replace(/[._-]+/g, " ");
    auth.set({
      email,
      nombre: nombre.charAt(0).toUpperCase() + nombre.slice(1),
      rol: email.includes("ciudadano") ? "ciudadano" : "abogado",
      desde: new Date().toISOString(),
    });
    setHint(form, "Sesión iniciada. Abriendo tu panel jurídico…", "ok");
    location.href = "dashboard.html";
  });

  document.querySelectorAll("[data-google]").forEach((btn) =>
    btn.addEventListener("click", () =>
      toast("El acceso con Google requiere el backend original de la aplicación.", "error")
    )
  );

  const install = document.querySelector("[data-install]");
  if (install) {
    install.addEventListener("click", async () => {
      if (!window.deferredPrompt) {
        toast("Para instalar, usá el menú del navegador → «Instalar aplicación».");
        return;
      }
      window.deferredPrompt.prompt();
      window.deferredPrompt = null;
    });
  }
}

function initRegister() {
  const form = document.querySelector("[data-register-form]");
  if (!form) return;

  const tabs = document.querySelectorAll("[data-tab]");
  const panels = document.querySelectorAll("[data-panel]");
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      panels.forEach((p) => p.classList.toggle("hidden", p.dataset.panel !== tab.dataset.tab));
    })
  );

  document.querySelectorAll("[data-rol]").forEach((btn) =>
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-rol]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      const nota = document.querySelector("[data-rol-nota]");
      if (nota) {
        nota.textContent =
          btn.dataset.rol === "abogado"
            ? "Portal profesional con expedientes, redactor judicial y biblioteca."
            : "Consultas simples, guías y calculadora de plazos en lenguaje claro.";
      }
    })
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const pass = form.password.value;
    const pass2 = form.password2.value;
    const terms = form.terms.checked;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setHint(form, "Ingresá un correo electrónico válido.", "error");
      return;
    }
    if (pass.length < 6) {
      setHint(form, "La contraseña debe tener al menos 6 caracteres.", "error");
      return;
    }
    if (pass !== pass2) {
      setHint(form, "Las contraseñas no coinciden.", "error");
      return;
    }
    if (!terms) {
      setHint(form, "Necesitás aceptar el Acuerdo de Privacidad para crear la cuenta.", "error");
      return;
    }
    const rol =
      document.querySelector('[data-rol][aria-pressed="true"]')?.dataset.rol || "abogado";
    const nombre = email.split("@")[0].replace(/[._-]+/g, " ");
    auth.set({
      email,
      nombre: nombre.charAt(0).toUpperCase() + nombre.slice(1),
      rol,
      desde: new Date().toISOString(),
    });
    setHint(form, "Cuenta creada. Abriendo tu panel…", "ok");
    location.href = "dashboard.html";
  });

  document.querySelectorAll("[data-google]").forEach((btn) =>
    btn.addEventListener("click", () =>
      toast("El registro con Google requiere el backend original de la aplicación.", "error")
    )
  );
}

function initRecovery() {
  const forgot = document.querySelector("[data-forgot-form]");
  if (forgot) {
    forgot.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = forgot.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setHint(forgot, "Ingresá un correo electrónico válido.", "error");
        return;
      }
      setHint(
        forgot,
        "Si el correo está registrado, te enviamos el enlace de recuperación. En esta reconstrucción no hay envío de correo: continuá con el enlace simulado.",
        "ok"
      );
      setTimeout(() => {
        location.href = `reset-password.html?email=${encodeURIComponent(email)}`;
      }, 1600);
    });
  }

  const reset = document.querySelector("[data-reset-form]");
  if (reset) {
    const params = new URLSearchParams(location.search);
    if (params.get("email") && reset.email) reset.email.value = params.get("email");
    reset.addEventListener("submit", (e) => {
      e.preventDefault();
      if (reset.password.value.length < 6) {
        setHint(reset, "La contraseña debe tener al menos 6 caracteres.", "error");
        return;
      }
      if (reset.password.value !== reset.password2.value) {
        setHint(reset, "Las contraseñas no coinciden.", "error");
        return;
      }
      setHint(reset, "Contraseña actualizada. Redirigiendo al ingreso…", "ok");
      setTimeout(() => (location.href = "index.html"), 1400);
    });
  }
}

function paintInstallButton() {
  const btn = document.querySelector("[data-install]");
  if (btn && !btn.querySelector("svg")) btn.insertAdjacentHTML("afterbegin", icon("download"));
}

function mount() {
  paintInstallButton();
  initLogin();
  initRegister();
  initRecovery();
  document.querySelectorAll("[data-demo-note]").forEach((el) => (el.textContent = DEMO_NOTE));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mount);
} else {
  mount();
}
