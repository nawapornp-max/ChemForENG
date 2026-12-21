// ตรวจไฟล์แบบทดสอบก่อนอัปโหลด: node tools/validate.js
// (GitHub Actions รันให้อัตโนมัติทุกครั้งที่ push)
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "..", "quizzes");
let errors = 0;
const err = (f, m) => { console.error("✗ " + f + ": " + m); errors++; };

const index = JSON.parse(fs.readFileSync(path.join(dir, "index.json"), "utf8"));
const listed = new Set(index.map(x => x.id));
const files = fs.readdirSync(dir).filter(f => f.endsWith(".json") && f !== "index.json");

index.forEach(x => { if (!files.includes(x.id + ".json")) err("index.json", "มี id '" + x.id + "' แต่ไม่พบไฟล์ " + x.id + ".json"); });

files.forEach(f => {
  let q;
  try { q = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch (e) { return err(f, "JSON ไม่ถูกต้อง: " + e.message); }
  const id = f.replace(/\.json$/, "");
  if (q.id !== id) err(f, "id ในไฟล์ ('" + q.id + "') ต้องตรงกับชื่อไฟล์ ('" + id + "')");
  if (!/^[A-Za-z0-9_-]+$/.test(q.id || "")) err(f, "id ใช้ได้เฉพาะ a-z A-Z 0-9 - _");
  if (!listed.has(id)) err(f, "ยังไม่ได้เพิ่มใน quizzes/index.json");
  if (!q.title) err(f, "ไม่มี title");
  if (!Array.isArray(q.sections) || !q.sections.length) return err(f, "ไม่มี sections");
  let n = 0;
  q.sections.forEach(s => (s.questions || []).forEach(x => {
    n++; const w = "ข้อ " + n;
    if (x.type === "choice") {
      if (!x.text) err(f, w + ": ไม่มี text");
      if (!Array.isArray(x.options) || x.options.length < 2) err(f, w + ": options ต้องมีอย่างน้อย 2 ตัวเลือก");
      else if (!Number.isInteger(x.answer) || x.answer < 0 || x.answer >= x.options.length) err(f, w + ": answer ต้องเป็นลำดับตัวเลือก (เริ่มที่ 0) ที่มีอยู่จริง");
    } else if (x.type === "num" || x.type === "ox" || x.type === "sci") {
      if (!x.text) err(f, w + ": ไม่มี text");
      else if ((x.text.split("{}").length - 1) > 1) err(f, w + ": ข้อแบบคำนวณมีช่อง {} ได้ไม่เกิน 1 ช่อง");
      if (typeof x.answer !== "number" || !isFinite(x.answer)) err(f, w + ": answer ต้องเป็นตัวเลข");
      if (x.type === "num" && x.tol != null && typeof x.tol !== "number") err(f, w + ": tol ต้องเป็นตัวเลข");
      if (x.type === "sci" && x.rel != null && typeof x.rel !== "number") err(f, w + ": rel ต้องเป็นตัวเลข");
    } else if (x.type === "fill") {
      const blanks = (x.text || "").split("{}").length - 1;
      if (blanks < 1) err(f, w + ": text ต้องมี {} อย่างน้อย 1 ช่อง");
      if (!Array.isArray(x.answers)) err(f, w + ": ไม่มี answers");
      else if (x.anyOrder ? x.answers.length < blanks : x.answers.length !== blanks)
        err(f, w + ": มี {} " + blanks + " ช่อง แต่ answers มี " + x.answers.length + " ชุด" + (x.anyOrder ? " (anyOrder ต้องมีไม่น้อยกว่าจำนวนช่อง)" : ""));
      else x.answers.forEach((a, k) => { if (!Array.isArray(a) || !a.length || a.some(v => typeof v !== "string" || !v.trim())) err(f, w + ": answers ช่องที่ " + (k + 1) + " ต้องเป็นรายการคำตอบที่ยอมรับ (ข้อความไม่ว่าง)"); });
    } else err(f, w + ": type ต้องเป็น 'fill', 'choice', 'num', 'ox' หรือ 'sci'");
  }));
  if (!n) err(f, "ไม่มีคำถาม");
  if (q.passScore && q.passScore > n) err(f, "passScore (" + q.passScore + ") มากกว่าจำนวนข้อ (" + n + ")");
  if (!errors) console.log("✓ " + f + " (" + n + " ข้อ)");
});
if (errors) { console.error("\nพบข้อผิดพลาด " + errors + " จุด"); process.exit(1); }
console.log("\nผ่านทั้งหมด");
