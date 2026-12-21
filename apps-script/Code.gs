/**
 * รับคำตอบจากแบบทดสอบทุกชุดในโปรเจ็คนี้ แล้วบันทึกลง Google Sheet
 * - แบบทดสอบแต่ละชุดจะได้แท็บของตัวเอง (ตั้งชื่อตาม id) สร้างให้อัตโนมัติ
 * - ไม่ต้องแก้สคริปต์เมื่อเพิ่มแบบทดสอบใหม่ ไม่ว่ามีกี่ข้อ
 */

// ต้องตรงกับ token ใน config.js
var TOKEN = 'ChemForENG';
// ใช้ตรวจว่า deploy โค้ดเวอร์ชันไหนอยู่ เปิดลิงก์ /exec ในเบราว์เซอร์แล้วดูค่านี้
var VERSION = 'sec-v2';

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents);
    if (d.token !== TOKEN) return out_({ ok: false, error: 'token ไม่ถูกต้อง' });
    if (!d.name || !d.studentId) return out_({ ok: false, error: 'ไม่มีชื่อหรือรหัสนักศึกษา' });
    if (!/^[A-Za-z0-9_-]{1,60}$/.test(String(d.quiz))) return out_({ ok: false, error: 'รหัสแบบทดสอบไม่ถูกต้อง' });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(d.quiz) || ss.insertSheet(d.quiz);
    var items = (d.items || []).slice(0, 200);

    if (sh.getLastRow() === 0) {
      var head = ['เวลา', 'ครั้งที่', 'ชื่อ-นามสกุล', 'รหัสนักศึกษา', 'Sec', 'คะแนน', 'เต็ม', 'ผ่านเกณฑ์', 'ข้อที่ควรทบทวน', 'session'];
      items.forEach(function (it) { head.push('ข้อ ' + it.n + ' คำตอบ', 'ข้อ ' + it.n + ' ถูก(1/0)'); });
      sh.appendRow(head);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#F5EEFB');
    }

    var row = [
      new Date(), num_(d.attempt), safe_(d.name), safe_(d.studentId), safe_(d.sec),
      num_(d.score), num_(d.total),
      d.passed === null ? '-' : (d.passed ? 'ผ่าน' : 'ยังไม่ผ่าน'),
      (d.review || []).join(', '), safe_(d.session)
    ];
    items.forEach(function (it) {
      row.push(safe_((it.answers || []).join(' | ')), it.correct ? 1 : 0);
    });
    sh.appendRow(row);
    return out_({ ok: true, version: VERSION });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

// เปิดลิงก์ /exec ในเบราว์เซอร์เพื่อทดสอบว่า deploy แล้ว
function doGet() { return out_({ ok: true, version: VERSION, message: 'พร้อมรับคำตอบ' }); }

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function num_(v) { var n = Number(v); return isNaN(n) ? '' : n; }
// กันสูตรใน Sheet: ข้อความที่ขึ้นต้นด้วย = + - @ จะถูกเติม ' นำหน้า และจำกัดความยาว
function safe_(v) {
  var s = String(v == null ? '' : v).slice(0, 500);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}
