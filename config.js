// ตั้งค่ากลางของทั้งโปรเจ็ค (แก้ที่นี่ที่เดียว ใช้กับทุกแบบทดสอบ)
window.QUIZ_CONFIG = {
  // URL ของ Web app จาก Google Apps Script (ลงท้ายด้วย /exec)
  // เว้นว่างไว้ = ตรวจคำตอบได้ตามปกติ แต่ไม่บันทึกลง Google Sheet
  sheetUrl: "https://script.google.com/macros/s/AKfycbzci7wxBe3wd6ZoIqnr5wojIvNRlg1q--i0Tv7rE2u5dnF8YlOaadAzfXqEdbzpEovB/exec",
  // ต้องตรงกับ TOKEN ใน apps-script/Code.gs (กันส่งข้อมูลมั่ว ไม่ใช่ความลับจริง)
  token: "ChemForENG",
  // ชื่อวิชา แสดงบนหน้าแรก
  courseName: "ChemForENG · เคมีสำหรับวิศวกร",
};
