# LexIAParaguay — Asistente Jurídico Paraguayo

Reconstrucción estática del sitio publicado
[asistente-juridico-paraguayo-lexiapy.base44.app](https://asistente-juridico-paraguayo-lexiapy.base44.app/),
preparada para subirse directamente a GitHub y servirse sin build, sin backend y sin depender de
la plataforma original.

El sitio reproduce el diseño (tema oscuro, tipografía, tarjetas, navegación y jerarquía visual) y
las funcionalidades que no dependen de un servidor: diccionario jurídico, biblioteca de legislación,
calculadora de plazos del art. 148 CPC, liquidación laboral, redactor con plantillas, visor de
expedientes, chat con recuperación local de fuentes y portal ciudadano.

## Estructura

```
index.html                  Ingreso (login)
register.html               Crear cuenta
forgot-password.html        Recuperar contraseña
reset-password.html         Nueva contraseña
quienes-somos.html          Acerca de LexIAParaguay
contacto.html               Datos de contacto y reloj oficial
legal.html                  Marco legal integral (privacidad, IA, términos)

dashboard.html              Panel principal
chat.html                   Chat Ley Py
calculadora.html            Calculadora de Plazos 2026 (art. 148 CPC)
diccionario.html            Diccionario jurídico (489 términos)
biblioteca.html             Biblioteca de legislación (29 normas)
redactor.html               Redactor judicial (10 plantillas)
liquidaciones.html          Liquidación laboral
expedientes.html            Visor de expedientes
ciudadano.html              Espacio ciudadano
ciudadano-consulta.html     Consulta guiada
ciudadano-ayuda.html        Centro de ayuda legal
usuarios.html               Usuarios y roles
enlaces-interes.html        Accesos oficiales (PJ, CSJ, Catastro)

assets/css/base.css         Tokens de diseño, layout y componentes
assets/css/pages.css        Estilos por pantalla
assets/js/app.js            Shell: cabecera, sub-navegación, pie, tema, reloj, sesión
assets/js/auth.js           Ingreso, registro y recuperación locales
assets/js/*.js              Un módulo por herramienta
assets/img/                 Logo y fotografías recuperadas del sitio publicado
data/terminos.json          489 términos jurídicos
data/normas.json            29 normas con fuente y enlace oficial
data/faq.json               6 preguntas frecuentes
data/plantillas.json        10 plantillas de escritos
data/enlaces.json           Accesos oficiales agrupados
data/feriados.json          Feriados y asuetos 2026

docs/ARQUITECTURA.md        Arquitectura, rutas, componentes y modelo de datos
docs/RECUPERACION.md        Qué se recuperó, cómo y qué no es recuperable
```

## Cómo verlo

Sin dependencias: cualquier servidor estático sirve.

```bash
python3 -m http.server 8000
# abrir http://localhost:8000/
```

En GitHub Pages: activar Pages sobre la raíz del repositorio (`/`). Todos los enlaces son relativos.

## Acceso

La aplicación publicada exige una cuenta. Esta reconstrucción no tiene backend, por lo que el
ingreso es **local y de demostración**: cualquier correo válido y una contraseña de 4 caracteres o
más abren el panel. La sesión se guarda en `localStorage` (`lexia.session`) y el botón de salir la
borra. El registro, la recuperación de contraseña, las invitaciones y las consultas ciudadanas
también se guardan solo en el navegador.

## Datos

Los datasets se extrajeron de la API pública de entidades de la aplicación publicada
(`/api/apps/<app_id>/entities/<Entidad>`) y se guardan como JSON independientes. Las fotografías y
el logo provienen del CDN de la aplicación.

## Alcance y límites

- **Sin backend:** el chat responde con recuperación local sobre el diccionario y la biblioteca; no
  es un modelo de lenguaje.
- **Sin autenticación real:** no hay cuentas, roles ni permisos efectivos.
- **Sin envío de correo:** los recordatorios de vencimientos se guardan en el navegador.
- **Contenido normativo:** los textos legales y las plantillas son orientativos y requieren
  verificación profesional.

Ver `docs/RECUPERACION.md` para el detalle de lo recuperado y lo que solo existe en el proyecto
original de Base44.
