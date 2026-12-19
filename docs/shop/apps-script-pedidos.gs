/**
 * BADDER — Pedidos del shop (Google Apps Script)
 *
 * La planilla ES el panel de producción: solo la ven quienes la tengan compartida.
 * La web solo puede AGREGAR pedidos y cancelar el propio (con su clave secreta); no puede leer nada.
 *
 * Una fila por prenda. Columnas:
 *  A Fecha · B Código · C Estado · D Nombre · E Contacto · F Entrega · G Dirección · H Pago · I Comentario
 *  J Modelo · K Color · L Talle · M Cantidad · N Precio unit. · O Subtotal · P Clave (oculta)
 */
const AVISO_MAIL = 'estudiobadder@gmail.com'; // a dónde llega el aviso de cada pedido
const ESTADOS = ['Pendiente', 'Confirmado', 'Pagado', 'Entregado', 'Cancelado'];
const HEAD = ['Fecha', 'Código', 'Estado', 'Nombre', 'Contacto', 'Entrega', 'Dirección', 'Pago', 'Comentario', 'Modelo', 'Color', 'Talle', 'Cantidad', 'Precio unit.', 'Subtotal', 'Clave'];
const COL = { codigo: 1, estado: 2, clave: 15 }; // índices base 0

/** Abrir la URL /exec en el navegador: confirma que el endpoint está publicado. No muestra ningún dato. */
function doGet() {
  return json_({ ok: true, servicio: 'BADDER pedidos', mensaje: 'El endpoint está funcionando. Los pedidos entran por POST desde el shop.' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const sh = hoja_();

    // --- Cancelar: solo con el código Y la clave del pedido, y si todavía no fue entregado ---
    if (d.action === 'cancel') {
      const v = sh.getDataRange().getValues();
      let n = 0;
      for (let r = 1; r < v.length; r++) {
        if (v[r][COL.codigo] === d.code && v[r][COL.clave] === d.token && v[r][COL.estado] !== 'Entregado') {
          sh.getRange(r + 1, COL.estado + 1).setValue('Cancelado');
          n++;
        }
      }
      if (n) MailApp.sendEmail(AVISO_MAIL, 'Pedido cancelado ' + d.code, 'El cliente canceló el pedido ' + d.code + '.');
      return json_({ ok: n > 0 });
    }

    // --- Pedido nuevo ---
    if (!d.name || !d.contact || !Array.isArray(d.items) || !d.items.length || d.items.length > 30) {
      return json_({ ok: false, error: 'Pedido incompleto' });
    }
    const props = PropertiesService.getScriptProperties();
    const num = Number(props.getProperty('ultimo') || 1000) + 1;
    props.setProperty('ultimo', String(num));
    const code = 'BDR-' + num;
    const token = Utilities.getUuid();
    const now = new Date();

    const rows = d.items.map(function (i) {
      const q = Math.min(Math.max(Number(i.q) || 1, 1), 10);
      const p = Number(i.p) || 0;
      return [now, code, 'Pendiente', txt_(d.name), txt_(d.contact), txt_(d.ent), txt_(d.addr), txt_(d.pay), txt_(d.obs),
        txt_(i.n), txt_(i.c), txt_(i.s), q, p || 'A confirmar', p ? p * q : 'A confirmar', token];
    });
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);

    const total = rows.reduce(function (a, r) { return a + (typeof r[14] === 'number' ? r[14] : 0); }, 0);
    const pendiente = rows.some(function (r) { return typeof r[14] !== 'number'; });
    MailApp.sendEmail(AVISO_MAIL, 'Pedido nuevo ' + code,
      txt_(d.name) + ' — ' + txt_(d.contact) + '\n\n' +
      rows.map(function (r) { return r[9] + ' · ' + r[10] + ' · ' + r[11] + ' · x' + r[12]; }).join('\n') + '\n\n' +
      'Entrega: ' + txt_(d.ent) + (d.addr ? ' (' + txt_(d.addr) + ')' : '') + '\nPago: ' + txt_(d.pay) +
      '\nTotal: ' + (total ? '$' + total : 'a confirmar') + (pendiente && total ? ' + precios a confirmar' : '') +
      (d.obs ? '\nComentario: ' + txt_(d.obs) : ''));

    return json_({ ok: true, code: code, token: token });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Correr UNA vez desde el editor (botón Ejecutar) para crear las hojas "Pedidos" y "Produccion". */
function configurar() {
  const sh = hoja_();
  const ss = SpreadsheetApp.getActive();
  const p = ss.getSheetByName('Produccion') || ss.insertSheet('Produccion');
  p.clear();
  // Cuántas hacer por modelo y color, abiertas por talle. No cuenta los cancelados.
  p.getRange('A1').setFormula(
    '=QUERY(Pedidos!A:P,"select J, K, sum(M) where C <> \'Cancelado\' and J is not null group by J, K pivot L label J \'Modelo\', K \'Color\'",1)');
  sh.hideColumns(COL.clave + 1); // oculta la columna Clave
}

/** Opcional: crea un pedido de prueba para ver que la planilla y el mail funcionan. Borrá la fila después. */
function probar() {
  const r = doPost({ postData: { contents: JSON.stringify({
    name: 'PRUEBA', contact: '@prueba', ent: 'Retiro en La Plata', addr: '', pay: 'Transferencia', obs: 'borrar',
    items: [{ n: 'HORSES TEE', c: 'Negra', s: 'M', q: 1, p: 25000 }] }) } });
  Logger.log(r.getContent());
}

function hoja_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName('Pedidos');
  if (!sh) {
    sh = ss.insertSheet('Pedidos');
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
    sh.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS).build());
    sh.getRange('A2:A').setNumberFormat('dd/mm/yyyy hh:mm');
  }
  return sh;
}

/** Texto seguro: corta el largo y evita que Sheets lo interprete como fórmula (=, +, -, @). */
function txt_(v) {
  let s = String(v == null ? '' : v).slice(0, 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
