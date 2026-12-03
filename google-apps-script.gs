/**
 * CUBO_robotics · Receptor de postulaciones en Google Sheets
 *
 * Pega este archivo en Extensiones → Apps Script de la hoja de cálculo
 * y despliega como "Aplicación web" (ver README.md).
 */

const SHEET_NAME = "Postulaciones";

// Orden de columnas en la hoja. [encabezado, clave enviada por el formulario]
const COLUMNS = [
  ["Fecha de envío", "enviado"],
  ["Código", "codigo"],
  ["Nombres", "nombre"],
  ["Apellidos", "apellido"],
  ["Correo", "email"],
  ["Teléfono", "telefono"],
  ["Fecha de nacimiento", "nacimiento"],
  ["Edad", "_edad"],
  ["Documento", "documento"],
  ["Género", "genero"],
  ["Departamento", "departamento"],
  ["Municipio", "municipio"],
  ["Fuera de AMSS", "_regional"],
  ["Ruta de admisión", "ruta"],
  ["Institución / empresa", "institucion"],
  ["Carrera / puesto", "carrera"],
  ["Nominador (empresa)", "nominador"],
  ["Nivel de programación", "programacion"],
  ["Experiencia previa", "exp"],
  ["Motivación", "motivacion"],
  ["Problema a resolver", "problema"],
  ["Enlace", "enlace"],
  ["Acepta compromisos", "_compromisos"],
  ["Duplicado (correo o documento)", "_duplicado"],
  ["Estado", "_estado"],
];

const RUTAS = {
  cubo_ai: "Egresado/a CUBO_ai",
  tecnico: "Bachillerato técnico / instituto tecnológico",
  universidad: "Estudiante de ingeniería",
  empresa: "Nominado por empresa ancla",
  otro: "Otro perfil",
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    // Honeypot anti-spam: los humanos nunca llenan este campo.
    if (data.website) return json_({ ok: true });

    // Validación mínima en servidor
    const required = ["nombre", "apellido", "email", "telefono", "nacimiento", "documento", "departamento", "ruta", "institucion", "motivacion"];
    const missing = required.filter(k => !String(data[k] || "").trim());
    if (missing.length) return json_({ ok: false, error: "Faltan campos: " + missing.join(", ") });

    const edad = age_(data.nacimiento);
    if (edad < 18) return json_({ ok: false, error: "Edad mínima: 18 años." });

    const compromisos = ["c_horario", "c_perfil", "c_seguridad", "c_datos"].every(k => data[k]);
    if (!compromisos) return json_({ ok: false, error: "Debe aceptar los compromisos." });

    const sheet = sheet_();
    const email = String(data.email).trim().toLowerCase();
    const doc = String(data.documento).replace(/\D/g, "");

    // Duplicados por correo o documento
    let duplicado = "";
    const last = sheet.getLastRow();
    if (last > 1) {
      const emailCol = colIndex_("email"), docCol = colIndex_("documento");
      const rows = sheet.getRange(2, 1, last - 1, COLUMNS.length).getValues();
      const hit = rows.find(r =>
        String(r[emailCol]).trim().toLowerCase() === email ||
        (doc && String(r[docCol]).replace(/\D/g, "") === doc));
      if (hit) duplicado = "Sí (" + hit[colIndex_("codigo")] + ")";
    }

    const extra = {
      _edad: edad,
      _regional: data.departamento === "San Salvador" ? "No" : "Sí",
      _compromisos: "Sí",
      _duplicado: duplicado,
      _estado: "Recibida",
      ruta: RUTAS[data.ruta] || data.ruta,
      email: email,
      enviado: new Date(),
    };

    const row = COLUMNS.map(([, key]) => {
      let v = key in extra ? extra[key] : data[key];
      if (Array.isArray(v)) v = v.join(", ");
      if (v === undefined || v === null) v = "";
      // Evita inyección de fórmulas en la hoja
      if (typeof v === "string" && /^[=+\-@]/.test(v)) v = "'" + v;
      return v;
    });
    sheet.appendRow(row);

    return json_({ ok: true, codigo: data.codigo });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Permite comprobar en el navegador que la URL del despliegue funciona.
function doGet() {
  return json_({ ok: true, servicio: "CUBO_robotics postulaciones" });
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLUMNS.map(c => c[0]));
    sh.getRange(1, 1, 1, COLUMNS.length)
      .setFontWeight("bold").setBackground("#1c1e4d").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  }
  return sh;
}

function colIndex_(key) {
  return COLUMNS.findIndex(c => c[1] === key);
}

function age_(iso) {
  const b = new Date(iso + "T00:00:00");
  if (isNaN(b)) return -1;
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
  return a;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
