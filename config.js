// ตั้งค่ากลางของทั้งโปรเจ็ค (แก้ที่นี่ที่เดียว ใช้กับทุกแบบทดสอบ)
window.QUIZ_CONFIG = {
  // URL ของ Web app จาก Google Apps Script (ลงท้ายด้วย /exec)
  // เว้นว่างไว้ = ตรวจคำตอบได้ตามปกติ แต่ไม่บันทึกลง Google Sheet
  sheetUrl: "https://script.google.com/macros/s/AKfycbx8GE_RW_wN34at4TNIvGD_tyrfcQn4s6WDHIJKmxCWh5Uz3P0orgLgHRfgkfC94HnA/exec",
  // ต้องตรงกับ TOKEN ใน apps-script/Code.gs (กันส่งข้อมูลมั่ว ไม่ใช่ความลับจริง)
  token: "week6-solid-liquid",
  // ชื่อวิชา แสดงบนหน้าแรก
  courseName: "ChemForENG · เคมีสำหรับวิศวกร",
};
