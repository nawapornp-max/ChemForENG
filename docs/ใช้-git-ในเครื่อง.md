# ใช้ git ในเครื่อง (ทางเลือก สำหรับคนที่อยากแก้ไฟล์ในคอมพิวเตอร์)

ไม่จำเป็นสำหรับการใช้งานทั่วไป ใช้เมื่ออัปโหลดผ่านหน้าเว็บไม่สะดวก (เช่น ลากโฟลเดอร์ `.github` ไม่ได้)

```bash
# ครั้งแรก: ดึง repo ลงเครื่อง (ใช้ URL จากปุ่ม Code สีเขียวใน repo ของคุณ)
git clone https://github.com/<ชื่อผู้ใช้>/ChemForENG.git
cd ChemForENG

# คัดลอกไฟล์โปรเจ็คนี้ทั้งหมด (รวมโฟลเดอร์ซ่อน) ลงมาในโฟลเดอร์นี้ แล้ว
git add -A
git commit -m "เพิ่มโปรเจ็คแบบทดสอบ"
git push
```

ทุกครั้งที่เพิ่มแบบทดสอบใหม่:

```bash
git pull                        # เอาการแก้ไขล่าสุดจาก GitHub มาก่อน
# สร้างไฟล์ quizzes/week7-gas.json และแก้ quizzes/index.json
node tools/validate.js          # ตรวจก่อน
git add -A
git commit -m "เพิ่มแบบทดสอบสัปดาห์ 7"
git push
```

ถ้าติดปัญหาเรื่องสิทธิ์ตอน push ให้ติดตั้ง [GitHub Desktop](https://desktop.github.com) ซึ่งทำสิ่งเดียวกันผ่านปุ่มกด
