// ตัวเรนเดอร์แบบทดสอบ: อ่านไฟล์ quizzes/<id>.json แล้วสร้างหน้าให้ ไม่ต้องแก้ไฟล์นี้เมื่อเพิ่มแบบทดสอบใหม่
(function () {
  const CFG = window.QUIZ_CONFIG || {};
  const $app = document.getElementById("app");
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // ตัดช่องว่าง เครื่องหมาย และตัวพิมพ์เล็ก/ใหญ่ก่อนเทียบคำตอบ
  const norm = s => (s || "").toLowerCase().replace(/[\s\-–.…_,()]/g, "").replace(/ํา/g, "ำ");

  const id = new URLSearchParams(location.search).get("q");
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) { $app.textContent = "ไม่พบแบบทดสอบ — กลับไปเลือกจากหน้าแรก"; return; }

  fetch("quizzes/" + id + ".json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(start)
    .catch(() => { $app.textContent = "โหลดแบบทดสอบไม่สำเร็จ (ถ้าเปิดไฟล์โดยตรงจากเครื่อง ให้รันเซิร์ฟเวอร์ในเครื่องตาม README)"; });

  function start(quiz) {
    document.title = quiz.title;
    const pass = quiz.passScore || 0;
    const sheetOn = !!CFG.sheetUrl;
    const session = Math.random().toString(36).slice(2, 10);
    let attempt = 0;
    const rows = [];

    $app.textContent = "";
    const back = el("a", "back noprint", "← แบบทดสอบทั้งหมด"); back.href = "index.html"; $app.appendChild(back);
    const hero = el("header", "hero"); hero.append(el("h1", "", quiz.title)); if (quiz.subtitle) hero.append(el("p", "", quiz.subtitle)); $app.appendChild(hero);

    const info = el("div", "info");
    info.innerHTML = '<div><label for="nm">ชื่อ–นามสกุล' + (sheetOn ? " (จำเป็น)" : "") + '</label><input id="nm" type="text"></div><div><label for="sid">รหัสนักศึกษา' + (sheetOn ? " (จำเป็น)" : "") + '</label><input id="sid" type="text"></div>';
    $app.appendChild(info);

    const total = quiz.sections.reduce((n, s) => n + s.questions.length, 0);
    const note = el("div", "note");
    note.append(el("b", "", "คำชี้แจง: "));
    note.append(document.createTextNode((quiz.instructions || "") + " ทั้งหมด " + total + " ข้อ ข้อละ 1 คะแนน กด “ตรวจคำตอบ” เมื่อทำเสร็จ ระบบจะบอกคะแนนและหน้าสไลด์ที่ควรกลับไปอ่าน" + (sheetOn ? " และบันทึกคำตอบส่งให้ผู้สอนโดยอัตโนมัติ (บันทึกทุกครั้งที่กดตรวจ)" : "")));
    $app.appendChild(note);

    let n = 0;
    quiz.sections.forEach(sec => {
      $app.appendChild(el("h2", "", sec.title));
      sec.questions.forEach(q => { n++; const r = build(q, n); rows.push(r); $app.appendChild(r.d); });
    });

    const result = el("div"); result.id = "result"; result.setAttribute("role", "status"); result.setAttribute("aria-live", "polite"); $app.appendChild(result);

    const bar = el("div", "bar noprint");
    const bCheck = el("button", "main", "ตรวจคำตอบ"), bKey = el("button", "", "แสดง/ซ่อนเฉลย"), bReset = el("button", "", "ล้างคำตอบ"), bPrint = el("button", "", "พิมพ์");
    bKey.style.display = "none"; bar.append(bCheck, bKey, bReset, bPrint); $app.appendChild(bar);
    $app.appendChild(el("p", "small noprint", "หมายเหตุ: การตรวจคำตอบทำในเครื่องของผู้ทำเอง" + (sheetOn ? " ข้อมูลที่ส่งไปบันทึกมีเพียงชื่อ รหัส คำตอบ และคะแนน" : "") + " เฉลยฝังอยู่ในไฟล์ จึงเหมาะกับการทบทวนด้วยตนเอง ไม่เหมาะกับข้อสอบที่นับคะแนนจริง เลขหน้าที่แสดงคือเลขหน้าของเอกสารประกอบการเรียน"));

    function build(q, i) {
      const d = el("div", "q"), num = el("div", "n", i), t = el("div", "t");
      const inputs = [];
      if (q.type === "choice") {
        t.append(el("div", "", q.text));
        const ul = el("ul", "opts");
        q.options.forEach((o, k) => {
          const li = el("li"), lab = el("label"), rb = document.createElement("input");
          rb.type = "radio"; rb.name = "q" + i; rb.value = k;
          lab.append(rb, document.createTextNode(o)); li.append(lab); ul.append(li); inputs.push(rb);
        });
        t.append(ul);
      } else {
        const parts = q.text.split("{}");
        parts.forEach((p, j) => {
          t.append(document.createTextNode(p));
          if (j < parts.length - 1) {
            const inp = document.createElement("input");
            inp.type = "text"; inp.className = "b"; inp.autocomplete = "off"; inp.spellcheck = false;
            inp.setAttribute("aria-label", "ข้อ " + i + " ช่องที่ " + (j + 1)); inputs.push(inp); t.append(inp);
          }
        });
      }
      const fb = el("span", "fb"), key = el("span", "key", "เฉลย: " + (q.key || "") + (q.ref ? " · " + q.ref : ""));
      t.append(fb, key); d.append(num, t);
      return { q, d, inputs, fb };
    }

    // คืนค่า {flags: ถูก/ผิดรายช่อง, answers: คำตอบที่ผู้เรียนกรอก}
    function grade(r) {
      const q = r.q;
      if (q.type === "choice") {
        const sel = r.inputs.findIndex(x => x.checked);
        return { flags: [sel === q.answer], answers: [sel >= 0 ? q.options[sel] : ""] };
      }
      const vals = r.inputs.map(x => norm(x.value));
      const acc = q.answers.map(l => l.map(norm));
      let flags;
      if (q.anyOrder) {
        const pool = acc.flat();
        flags = vals.map(v => !!v && pool.includes(v));
        if (flags.every(Boolean) && new Set(vals).size < vals.length) flags = flags.map((f, k) => k === 0); // กรอกคำเดียวกันซ้ำไม่ได้
      } else flags = vals.map((v, k) => !!v && acc[k].includes(v));
      return { flags, answers: r.inputs.map(x => x.value.trim()) };
    }

    function setSync(msg, cls) { const e = $("sync"); if (e) { e.textContent = msg; e.className = cls || ""; } }
    async function send(payload) {
      if (!sheetOn) return;
      setSync("กำลังบันทึกคำตอบ…");
      try {
        const r = await fetch(CFG.sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
        const j = await r.json();
        if (j && j.ok) setSync("บันทึกคำตอบของคุณเรียบร้อยแล้ว (ครั้งที่ " + payload.attempt + ")", "ok");
        else setSync("บันทึกไม่สำเร็จ: " + ((j && j.error) || "ไม่ทราบสาเหตุ") + " — กดตรวจคำตอบอีกครั้ง หรือแจ้งผู้สอน", "warn");
      } catch (e) { setSync("ไม่แน่ใจว่าบันทึกสำเร็จหรือไม่ (ตรวจสอบอินเทอร์เน็ต) — กดตรวจคำตอบอีกครั้ง หรือแจ้งผู้สอน", "warn"); }
    }

    bCheck.onclick = () => {
      const name = $("nm").value.trim(), sid = $("sid").value.trim();
      if (sheetOn && (!name || !sid)) { alert("กรุณากรอกชื่อ–นามสกุลและรหัสนักศึกษาก่อนตรวจคำตอบ"); (name ? $("sid") : $("nm")).focus(); return; }
      let score = 0; const redo = [], items = [];
      rows.forEach((r, i) => {
        const g = grade(r), all = g.flags.length > 0 && g.flags.every(Boolean);
        if (r.q.type !== "choice") r.inputs.forEach((x, k) => { x.classList.toggle("ok", !!g.flags[k]); x.classList.toggle("bad", !g.flags[k]); });
        r.d.classList.toggle("ok", all); r.d.classList.toggle("bad", !all);
        r.fb.textContent = all ? "" : "ยังไม่ถูก" + (r.q.ref ? " — กลับไปอ่าน " + r.q.ref : "");
        if (all) score++; else redo.push({ n: i + 1, ref: r.q.ref });
        items.push({ n: i + 1, answers: g.answers, correct: all });
      });
      result.style.display = "block"; result.textContent = "";
      if (name) result.append(el("div", "", name));
      result.append(el("div", "score", score + " / " + total + " คะแนน"));
      if (pass) result.append(el("div", "", score >= pass ? "ผ่านเกณฑ์ว่าอ่านเอกสารมาแล้ว (" + pass + " คะแนนขึ้นไป)" : "ต่ำกว่าเกณฑ์ " + pass + " คะแนน แนะนำให้กลับไปอ่านหัวข้อที่พลาดก่อนเข้าเรียน"));
      if (redo.length) {
        result.append(el("div", "", "ข้อที่ควรทบทวน:")); const ul = el("ul");
        redo.forEach(x => ul.append(el("li", "", "ข้อ " + x.n + (x.ref ? " (" + x.ref + ")" : "")))); result.append(ul);
      } else result.append(el("div", "", "ถูกครบทุกข้อ"));
      const sync = el("div"); sync.id = "sync"; result.append(sync);
      bKey.style.display = "inline-block"; result.scrollIntoView({ behavior: "smooth", block: "center" });
      attempt++;
      send({ token: CFG.token, quiz: quiz.id, title: quiz.title, session, attempt, name, studentId: sid,
        score, total, passed: pass ? score >= pass : null, review: redo.map(x => x.n), items });
    };
    bKey.onclick = () => document.body.classList.toggle("showkey");
    bReset.onclick = () => {
      rows.forEach(r => { r.inputs.forEach(x => { if (x.type === "radio") x.checked = false; else { x.value = ""; x.className = "b"; } }); r.d.className = "q"; r.fb.textContent = ""; });
      result.style.display = "none"; bKey.style.display = "none"; document.body.classList.remove("showkey"); window.scrollTo({ top: 0, behavior: "smooth" });
    };
    bPrint.onclick = () => window.print();
  }
})();
