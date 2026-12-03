# CUBO_robotics · Página de postulación

Página pública del programa CUBO_robotics (ANIA). Es un único archivo, `index.html`, sin dependencias de build. Las postulaciones se guardan en una hoja de Google Sheets mediante Google Apps Script.

## Branding

La página sigue el sistema de diseño de innovacion.ania.gob.sv:
- **Fuentes:** Satoshi (Fontshare), Work Sans y Roboto Mono.
- **Fondo y acentos:** fondo `#0a0a0a`, secciones claras `#f4f4f2`, punto naranja en las etiquetas.
- **Componentes:** navegación flotante en píldora y botones de vidrio.

Sobre esa base usa la sub-marca **CUBO_robotics**:
- **Colores:** amarillo `#ffd60a`, crema `#fffbea` y fondo `#0d0c06`.
- **Fuentes:** Tektur para el logotipo y los titulares de marca; Geist y Geist Mono para el texto.
- **Botones y anillo:** botones de esquinas rectas y un anillo amarillo luminoso.

### Logos oficiales (pendiente)

Copia estos archivos del sitio de innovación a la carpeta `assets/`:

| Archivo en `assets/` | Origen |
|---|---|
| `ania-wordmark-white.svg` | Ya incluido: recreado en SVG a partir del logo (Λ N I Λ). Reemplázalo por el oficial si lo tienes. |
| `cubo-robotics-wordmark-cream.svg` | `/brands/logos/cubo-robotics-wordmark-transparent-cream.svg` |
| `cubo-robotics-arm.webp` | `/ania/photos/cubo-robotics-arm.webp` |

Mientras falten, la página muestra versiones tipográficas de los logotipos y un marcador en lugar de la foto.

## Conectar el formulario a Google Sheets (10 minutos)

1. Crea una hoja nueva en Google Sheets, por ejemplo **CUBO_robotics · Postulaciones 2027**. Hazlo con la cuenta institucional que será dueña de los datos.
2. En la hoja, abre **Extensiones → Apps Script**.
3. Borra el contenido de `Código.gs` y pega todo el contenido de [`google-apps-script.gs`](google-apps-script.gs). Guarda.
4. Haz clic en **Implementar → Nueva implementación**.
   - Tipo: **Aplicación web**
   - Ejecutar como: **Yo** (la cuenta dueña de la hoja)
   - Quién tiene acceso: **Cualquier persona**
5. Autoriza los permisos que pide Google. Solo es acceso a esta hoja.
6. Copia la **URL de la aplicación web**, que termina en `/exec`.
7. En `index.html`, pega esa URL aquí:
   ```html
   <script>window.CUBO_CONFIG = { FORM_ENDPOINT: "https://script.google.com/macros/s/XXXX/exec" };</script>
   ```
8. Prueba la conexión: abre la URL `/exec` en el navegador. Debe responder `{"ok":true,"servicio":"CUBO_robotics postulaciones"}`.

La primera postulación crea automáticamente la pestaña **Postulaciones** con sus encabezados.

> Si editas el script después, usa **Implementar → Gestionar implementaciones → Editar → Nueva versión**. Así la URL `/exec` no cambia.

## Qué guarda cada fila

- Datos personales, ruta de admisión, formación, motivación y enlace del portafolio.
- Columnas calculadas para la selección:
  - **Edad**
  - **Fuera de AMSS**: Sí cuando el departamento no es San Salvador, para la cuota de nodos regionales.
  - **Duplicado**: marca una postulación que repite el correo o el documento de una anterior.
  - **Estado**: empieza en "Recibida". El equipo de selección la puede cambiar.

## Protecciones incluidas

- Validación en el navegador y otra vez en el servidor: campos obligatorios, edad de 18 años o más y los cuatro compromisos.
- Campo trampa (honeypot) contra bots.
- Bloqueo de escritura simultánea (`LockService`).
- Neutraliza valores que empiezan con `=`, `+`, `-` o `@`, para evitar inyección de fórmulas en la hoja.

## Privacidad

La hoja contiene datos personales (DUI, fecha de nacimiento, teléfono). Compártela solo con el equipo de selección. No la publiques en la web.

## Ver localmente

```bash
python3 -m http.server 5195 --directory ~/Desktop/cubo-robotics
```
