# Recuperación del sitio publicado — inventario y límites

## 1. Método

La aplicación publicada en
`https://asistente-juridico-paraguayo-lexiapy.base44.app/` se analizó desde el exterior, sin acceso
al proyecto original de Base44:

1. **Shell y manifiesto.** Se descargó el HTML servido (`index.html`), el manifiesto PWA, el CSS
   compilado (`index-*.css`, 92 KB) y los metadatos (título, descripción, Open Graph, iconos).
2. **Grafo de módulos.** Se enumeraron los 107 módulos ES servidos en `/assets/`, con sus
   importaciones, lo que permitió identificar componentes, iconos y utilidades por nombre.
3. **Tabla de rutas.** Los caminos se extrajeron del bundle principal
   (`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/mfa`, `/dashboard`,
   `/ChatLeyPy`, `/calculadora`, `/diccionario`, `/biblioteca`, `/redactor`, `/liquidaciones`,
   `/visor-expedientes`, `/visor-expedientes/$id`, `/ciudadano`, `/ciudadano/consulta`,
   `/ciudadano/ayuda`, `/usuarios`, `/enlaces-interes`, `/github`, `/quienes-somos`, `/contacto`,
   `/legal`).
4. **Textos de interfaz.** Se extrajeron las cadenas de cada módulo para recuperar títulos,
   descripciones, estados vacíos, mensajes de error y etiquetas.
5. **Diseño.** Se leyeron las variables CSS (`:root` y `.dark`) y se capturaron las páginas públicas
   renderizadas para validar jerarquía, espaciado y color.
6. **Datos.** Se consultó la API pública de entidades de la aplicación
   (`/api/apps/6ae5d3696b202d0f26250564/entities/<Entidad>`) para obtener el contenido real.
7. **Lógica.** Se leyó el código de los módulos funcionales (calculadora, liquidación, redactor,
   enlaces) para reimplementar sus fórmulas y estructuras.

## 2. Qué se recuperó

| Elemento | Estado | Detalle |
| --- | --- | --- |
| Identidad visual | Completa | Tokens HSL, tipografía Inter, radios, sombras, tema oscuro |
| Logo y fotografías | Completa | `app_logo.png`, biblioteca jurídica, Panteón de los Héroes y dos imágenes adicionales |
| Rutas y jerarquía | Completa | 24 rutas identificadas; 22 reconstruidas |
| Textos de las páginas públicas | Completa | Quiénes somos, contacto, marco legal |
| Diccionario jurídico | Completa | 489 términos con definición, letra e índice de búsqueda |
| Biblioteca de normas | Completa | 29 normas con número, año, categoría, fuente y URL oficial |
| FAQ | Completa | 6 preguntas con categoría |
| Plantillas judiciales | Estructura completa | 10 modelos con categoría, base legal y descripción; los cuerpos se redactaron como esqueletos con campos |
| Calculadora de plazos | Lógica completa | Art. 148 CPC, feriados y asuetos 2026, hora límite 18:00, cuenta regresiva, `.ics`, Google Calendar |
| Liquidación laboral | Fórmulas completas | Arts. 87, 91, 218 y 243 CT, salario diario = mensual/30 |
| Enlaces oficiales | Completa | 9 accesos en 3 grupos con URL y descripción |
| Estructura del chat | Completa | Interfaz, sugerencias y presentación de fuentes; el motor es recuperación local |
| Reloj oficial Paraguay | Completa | `America/Asuncion`, sincronizado por zona horaria |
| Navegación, sub-navegación y pie | Completa | Incluye badge de seguridad, tema y menú móvil |
| Manifiesto PWA | Reconstruido | Nombre, colores, iconos y modo standalone |

## 3. Qué requiere el proyecto original

Estos elementos dependen del backend de Base44 y **no** pueden reproducirse desde el sitio público:

| Elemento | Motivo | Reconstrucción aplicada |
| --- | --- | --- |
| Autenticación real (correo, Google, MFA) | Requiere el proveedor de identidad y la base de usuarios | Ingreso local de demostración |
| Chat con LLM y citas verificadas | Requiere la función de servidor y las claves de IA | Recuperación local sobre diccionario y normas, con fuentes visibles |
| Análisis de expedientes y PDF | Requiere procesamiento de documentos en servidor | Alta manual de expedientes y notas |
| Persistencia de expedientes, plazos y consultas | Requiere la base de datos de la app | `localStorage` del navegador |
| Recordatorios por correo | Requiere envío de correo y tareas programadas | Guardado local y enlace de WhatsApp |
| Roles y permisos efectivos | Requiere la tabla de usuarios y reglas de acceso | Matriz de roles informativa |
| Panel `/github` | Integración interna de la plataforma | Omitido |
| Verificación de matrícula profesional | Requiere consulta a fuente externa | No implementada |
| Generación de PDF con jsPDF | Dependencia empaquetada en el bundle original | Impresión del navegador con hoja de estilo de documento |

## 4. Diferencias deliberadas

- **Navegación por archivos** (`chat.html`) en lugar de rutas de TanStack Router (`/ChatLeyPy`), para
  funcionar en cualquier hosting estático sin reescritura de URLs.
- **Sin dependencias externas** salvo la tipografía Inter de Google Fonts; los iconos son SVG
  inline, no un paquete de iconos.
- **Tema claro incluido**, aunque la aplicación publicada sirve el tema oscuro por defecto.
- **Textos legales**: se conservan íntegros los recuperados; el documento se organiza en secciones
  numeradas para facilitar el índice lateral.

## 5. Nota de uso

El contenido jurídico, las plantillas y los cálculos son **orientativos**. La propia aplicación
declara que no sustituye el criterio profesional y que todo resultado requiere revisión humana. Esta
reconstrucción conserva esa advertencia en el pie, en el chat y en cada herramienta.

Los datos personales de contacto (responsable, teléfono, correo, domicilio) provienen de las páginas
públicas del sitio y se mantienen tal cual para preservar la fidelidad del contenido.
