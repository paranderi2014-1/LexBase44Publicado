# Arquitectura — LexIAParaguay (reconstrucción estática)

## 1. Naturaleza del sitio

La aplicación original es una SPA React + TanStack Router servida por Base44, con backend de
entidades y funciones. Esta reconstrucción la reemplaza por un **sitio multipágina estático**:

- HTML semántico por ruta, sin framework ni paso de build;
- CSS propio organizado en tokens + componentes + páginas;
- JavaScript ES Modules nativos (`type="module"`), sin bundler;
- datos en JSON, cargados con `fetch`;
- estado del usuario en `localStorage`.

Ventaja: se publica en GitHub Pages o cualquier CDN sin instalar nada. Límite: no hay servidor, por
lo que no existen autenticación real, persistencia compartida ni llamadas a modelos de IA.

## 2. Mapa de rutas

Rutas de la aplicación publicada y su equivalente en esta reconstrucción.

| Ruta publicada | Archivo | Acceso | Estado |
| --- | --- | --- | --- |
| `/` y `/login` | `index.html` | público | reconstruida |
| `/register` | `register.html` | público | reconstruida |
| `/forgot-password` | `forgot-password.html` | público | reconstruida |
| `/reset-password` | `reset-password.html` | público | reconstruida |
| `/mfa` | — | privado | no recuperable (requiere backend) |
| `/quienes-somos` | `quienes-somos.html` | público | reconstruida |
| `/contacto` | `contacto.html` | público | reconstruida |
| `/legal` | `legal.html` | público | reconstruida |
| `/dashboard` | `dashboard.html` | privado | reconstruida |
| `/ChatLeyPy` | `chat.html` | privado | reconstruida (recuperación local) |
| `/calculadora` | `calculadora.html` | privado | reconstruida (lógica completa) |
| `/diccionario` | `diccionario.html` | privado | reconstruida (datos reales) |
| `/biblioteca` | `biblioteca.html` | privado | reconstruida (datos reales) |
| `/redactor` | `redactor.html` | privado | reconstruida (plantillas) |
| `/liquidaciones` | `liquidaciones.html` | privado | reconstruida (fórmulas reales) |
| `/visor-expedientes` | `expedientes.html` | privado | reconstruida (localStorage) |
| `/visor-expedientes/$id` | `expedientes.html#<id>` | privado | reconstruida |
| `/ciudadano` | `ciudadano.html` | privado | reconstruida |
| `/ciudadano/consulta` | `ciudadano-consulta.html` | privado | reconstruida |
| `/ciudadano/ayuda` | `ciudadano-ayuda.html` | privado | reconstruida |
| `/usuarios` | `usuarios.html` | privado (admin) | reconstruida sin backend |
| `/enlaces-interes` | `enlaces-interes.html` | privado | reconstruida (datos reales) |
| `/github` | — | privado | omitida (panel interno de integración) |

## 3. Sistema de diseño

Los tokens provienen del bundle CSS publicado (variables HSL de Tailwind/`@theme`), en su variante
oscura, que es la que sirve la aplicación:

| Token | Valor (HSL) | Uso |
| --- | --- | --- |
| `--background` | `222 47% 7%` | fondo general |
| `--card` | `222 40% 11%` | tarjetas y paneles |
| `--border` | `217 33% 20%` | bordes |
| `--foreground` | `210 40% 98%` | texto principal |
| `--muted-foreground` | `215 20% 66%` | texto secundario |
| `--primary` | `210 40% 96%` | botones principales (blanco) |
| `--oro` | `43 74% 62%` | acento dorado (marca, badges) |
| `--celeste` | `205 90% 70%` | enlaces y datos |
| `--exito` | `152 48% 58%` | estados positivos |
| `--urgente` | `0 75% 63%` | alertas y plazos vencidos |
| `--radius` | `1rem` | radio base |

Tipografía: Inter (300–800), con `system-ui` como respaldo. Radios de 9–16 px, sombras suaves y
superficies con gradientes radiales en héroes y tarjetas de resultado.

## 4. Componentes compartidos

`assets/js/app.js` construye el shell en todas las páginas:

- **Cabecera fija** (`[data-header]`): marca `LexIAPy` con logo circular, navegación principal
  (Principal, Dashboard, Chat Ley Py, Visor de Expedientes), badge «Seguro», conmutador de tema,
  acceso a cuenta/ingreso y menú móvil.
- **Sub-navegación** de herramientas con iconos, desplazable horizontalmente en móvil.
- **Pie** (`[data-footer]`): sede y despacho, contacto, horarios, enlaces y reloj oficial de
  Paraguay (`America/Asuncion`).
- **Reloj**: `Intl.DateTimeFormat` con zona `America/Asuncion`, actualizado cada segundo.
- **Tema**: oscuro por defecto, con alternativa clara persistida en `lexia.theme`.
- **Sesión**: `lexia.session` en `localStorage`; las páginas con `data-requires-auth="true"`
  redirigen al ingreso si no hay sesión.
- **Utilidades**: `escapeHtml`, `formatDate`, `toast`, `download`, `loadJSON`, iconos SVG inline
  (lucide) para evitar dependencias externas.

## 5. Módulos funcionales

### 5.1 Calculadora de plazos (`calculadora.js`)

Implementa las reglas del art. 148 CPC tal como aparecen en el módulo publicado:

- el cómputo empieza el día hábil siguiente a la notificación;
- días hábiles: se excluyen sábados, domingos, feriados y asuetos del `data/feriados.json`;
- vencimiento a las 18:00 hs (`America/Asuncion`);
- días corridos: suma calendario;
- plazo en horas: se computa dentro de la jornada 07:00–18:00.

Salidas: fecha de vencimiento, cuenta regresiva en vivo, clasificación (vencido / urgente <48 h /
en término), guardado en el panel, descarga `.ics`, enlace a Google Calendar y recordatorio por
WhatsApp.

## 5. Datos

| Archivo | Registros | Origen |
| --- | --- | --- |
| `data/terminos.json` | 489 | entidad `TerminoJuridico` |
| `data/normas.json` | 29 | entidad `NormaJuridica` |
| `data/faq.json` | 6 | entidad `Faq` |
| `data/plantillas.json` | 10 | módulo `modelos` del bundle |
| `data/enlaces.json` | 9 enlaces / 3 grupos | módulo `enlaces-interes` |
| `data/feriados.json` | 12 feriados + 2 asuetos | módulo `CalculadoraPlazos` |

Campos de `terminos.json`: `termino`, `definicion`, `letra`, `indice`.
Campos de `normas.json`: `titulo`, `numero`, `anio`, `categoria`, `url_oficial`, `fuente`,
`verificado`, `orden`.

## 6. Módulos de herramienta

| Módulo | Responsabilidad |
| --- | --- |
| `auth.js` | ingreso/registro/recuperación locales y validaciones |
| `dashboard.js` | saludo, contadores, vencimientos, actividad, FAQ con búsqueda |
| `chat.js` | recuperación local por palabras clave sobre diccionario y normas, con fuentes |
| `calculadora.js` | cómputo de plazos y exportaciones |
| `diccionario.js` | búsqueda normalizada (sin acentos) y filtro A–Z |
| `biblioteca.js` | filtro por categoría y búsqueda |
| `redactor.js` | detección de `{{placeholders}}`, formulario dinámico y documento |
| `liquidaciones.js` | arts. 87, 91, 218 y 243 CT |
| `expedientes.js` | alta, detalle, movimientos, estado y baja en `localStorage` |
| `ciudadano.js` | grilla de módulos del espacio ciudadano |
| `ciudadano-consulta.js` | cuestionario guiado y camino recomendado |
| `ciudadano-ayuda.js` | guías por área |
| `usuarios.js` | cuenta actual, invitaciones locales y matriz de roles |
| `enlaces.js` | accesos oficiales agrupados |

## 7. Comportamiento responsive

Puntos de corte en 1024, 960, 860 y 640 px. La sub-navegación se desplaza horizontalmente, la
cabecera colapsa a menú, las grillas pasan a una columna y el registro del chat reduce su altura
máxima. No se usa scroll horizontal en el documento.
