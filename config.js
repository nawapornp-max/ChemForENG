// ตั้งค่ากลางของทั้งโปรเจ็ค (แก้ที่นี่ที่เดียว ใช้กับทุกแบบทดสอบ)
window.QUIZ_CONFIG = {
  // URL ของ Web app จาก Google Apps Script (ลงท้ายด้วย /exec)
  // เว้นว่างไว้ = ตรวจคำตอบได้ตามปกติ แต่ไม่บันทึกลง Google Sheet
  sheetUrl: "https://script.google.com/macros/s/AKfycbyVkDK2hvSg34PO24WtrxUZSPyX0e4XUucD8MsodN1e0f3ZAvhxVug3mBo1AX1WLHs/exec",
  // ต้องตรงกับ TOKEN ใน apps-script/Code.gs (กันส่งข้อมูลมั่ว ไม่ใช่ความลับจริง)
  token: "ChemForENG",
  // ชื่อวิชา แสดงบนหน้าแรก
  courseName: "ChemForENG · เคมีสำหรับวิศวกร",
};
