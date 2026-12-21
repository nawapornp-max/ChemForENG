// ตั้งค่ากลางของทั้งโปรเจ็ค (แก้ที่นี่ที่เดียว ใช้กับทุกแบบทดสอบ)
window.QUIZ_CONFIG = {
  // URL ของ Web app จาก Google Apps Script (ลงท้ายด้วย /exec)
  // เว้นว่างไว้ = ตรวจคำตอบได้ตามปกติ แต่ไม่บันทึกลง Google Sheet
  sheetUrl: "https://script.google.com/macros/s/AKfycbxlCvcR8iQiKiJcs0iobHIlnBu0CAZf1s6PTK9-ZAJK3FHydBoAFNrbpAKWkDP-tdBM/exec",
  // ต้องตรงกับ TOKEN ใน apps-script/Code.gs (กันส่งข้อมูลมั่ว ไม่ใช่ความลับจริง)
  token: "change-me",
  // ชื่อวิชา แสดงบนหน้าแรก
  courseName: "ChemForENG · เคมีสำหรับวิศวกร",
};
