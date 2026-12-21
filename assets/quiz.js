// ตัวเรนเดอร์แบบทดสอบ: อ่านไฟล์ quizzes/<id>.json แล้วสร้างหน้าให้ ไม่ต้องแก้ไฟล์นี้เมื่อเพิ่มแบบทดสอบใหม่
// ผู้เรียนจะไม่เห็นคะแนนและเฉลย ระบบตรวจเงียบ ๆ แล้วส่งผลให้ผู้สอนใน Google Sheet เท่านั้น
(function () {
  const CFG = window.QUIZ_CONFIG || {};
  const $app = document.getElementById("app");
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // ตัดช่องว่าง เครื่องหมาย และตัวพิมพ์เล็ก/ใหญ่ก่อนเทียบคำตอบที่เป็นข้อความ
  const norm = s => (s || "").toLowerCase().replace(/[\s\-–.…_,()]/g, "").replace(/ํา/g, "ำ");

  // เขียนข้อความที่มีตัวห้อย/ตัวยกแบบ H_{2}O หรือ NH_{4}^{+}
  function appendRich(parent, str) {
    const re = /([_^])\{([^}]*)\}/g; let last = 0, m;
    while ((m = re.exec(str))) {
      if (m.index > last) parent.append(document.createTextNode(str.slice(last, m.index)));
      parent.append(el(m[1] === "_" ? "sub" : "sup", "", m[2]));
      last = re.lastIndex;
    }
    if (last < str.length) parent.append(document.createTextNode(str.slice(last)));
  }

  // แปลงคำตอบที่พิมพ์มาเป็นตัวเลข รองรับ −3, 6.02x10^23, 6.02e23, 10^23
  function parseNum(raw) {
    if (raw == null) return NaN;
    let s = String(raw).trim().toLowerCase()
      .replace(/[\u2212\u2013\u2014]/g, "-")
      .replace(/[×✕✖*]/g, "x").replace(/\s+/g, "").replace(/,/g, "")
      .replace(/อะตอม|โมเลกุล|กรัม|โมล|g$/g, "");
    const sup = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-", "⁺": "+" };
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => sup[c]);
    let m = s.match(/^([+-]?\d*\.?\d+)x10\^?\(?([+-]?\d+)\)?$/);
    if (m) return parseFloat(m[1]) * Math.pow(10, parseInt(m[2], 10));
    m = s.match(/^([+-]?\d*\.?\d+)e([+-]?\d+)$/);
    if (m) return parseFloat(m[1]) * Math.pow(10, parseInt(m[2], 10));
    m = s.match(/^10\^?\(?([+-]?\d+)\)?$/);
    if (m) return Math.pow(10, parseInt(m[1], 10));
    if (/^[+-]?\d*\.?\d+$/.test(s)) return parseFloat(s);
    return NaN;
  }

  const id = new URLSearchParams(location.search).get("q");
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) { $app.textContent = "ไม่พบแบบทดสอบ — กลับไปเลือกจากหน้าแรก"; return; }

  fetch("quizzes/" + id + ".json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(start)
    .catch(() => { $app.textContent = "โหลดแบบทดสอบไม่สำเร็จ (ถ้าเปิดไฟล์โดยตรงจากเครื่อง ให้รันเซิร์ฟเวอร์ในเครื่องตาม README)"; });

  function start(quiz) {
    document.title = quiz.title;
    const pass = quiz.passScore || 0;
    const sheetOn = !!CFG.sheetUrl;
    const showResult = !!quiz.showResult;   // true = แสดงคะแนนและเฉลยให้ผู้เรียนหลังส่งคำตอบ
    const session = Math.random().toString(36).slice(2, 10);
    let attempt = 0;
    const rows = [];

    $app.textContent = "";
    const back = el("a", "back noprint", "← แบบทดสอบทั้งหมด"); back.href = "index.html"; $app.appendChild(back);
    const hero = el("header", "hero"); hero.append(el("h1", "", quiz.title)); if (quiz.subtitle) hero.append(el("p", "", quiz.subtitle)); $app.appendChild(hero);

    const req = sheetOn ? " (จำเป็น)" : "";
    const info = el("div", "info");
    info.innerHTML =
      '<div><label for="nm">ชื่อ–นามสกุล' + req + '</label><input id="nm" type="text" autocomplete="name"></div>' +
      '<div><label for="sid">รหัสนักศึกษา' + req + '</label><input id="sid" type="text" autocomplete="off"></div>' +
      '<div><label for="sec">Sec' + req + '</label><input id="sec" type="text" autocomplete="off"></div>';
    $app.appendChild(info);

    const total = quiz.sections.reduce((n, s) => n + s.questions.length, 0);
    const note = el("div", "note");
    note.append(el("b", "", "คำชี้แจง: "));
    appendRich(note, quiz.instructions || "");
    $app.appendChild(note);

    let n = 0;
    quiz.sections.forEach(sec => {
      if (sec.title) $app.appendChild(el("h2", "", sec.title));
      sec.questions.forEach(q => { n++; const r = build(q, n); rows.push(r); $app.appendChild(r.d); });
    });

    const result = el("div"); result.id = "result"; result.setAttribute("role", "status"); result.setAttribute("aria-live", "polite"); $app.appendChild(result);

    const bar = el("div", "bar noprint");
    const bSend = el("button", "main", "ส่งคำตอบ"), bReset = el("button", "", "ล้างคำตอบ"), bPrint = el("button", "", "พิมพ์");
    bar.append(bSend, bReset, bPrint); $app.appendChild(bar);
    $app.appendChild(el("p", "small noprint", "หมายเหตุ: แบบทดสอบนี้ใช้สำรวจความเข้าใจก่อนเข้าเรียน" + (sheetOn ? " ข้อมูลที่ส่งมีเพียงชื่อ รหัสนักศึกษา Sec และคำตอบของคุณ" : "") + (showResult ? " ระบบจะแสดงคะแนนและเฉลยหลังกดส่งคำตอบ" : " ผู้สอนจะเฉลยและอธิบายในคาบเรียน")));

    function textInput(i, j, wide) {
      const inp = document.createElement("input");
      inp.type = "text"; inp.className = wide ? "b wide" : "b"; inp.autocomplete = "off"; inp.spellcheck = false;
      inp.setAttribute("aria-label", "คำตอบข้อ " + i + (j ? " ช่องที่ " + j : ""));
      return inp;
    }

    function build(q, i) {
      const d = el("div", "q"), num = el("div", "n", i), t = el("div", "t");
      const inputs = [];
      if (q.tag) t.append(el("div", "tag", q.tag));
      if (q.type === "choice") {
        const stem = el("div"); appendRich(stem, q.text); t.append(stem);
        const ul = el("ul", "opts");
        q.options.forEach((o, k) => {
          const li = el("li"), lab = el("label"), rb = document.createElement("input");
          rb.type = "radio"; rb.name = "q" + i; rb.value = k;
          lab.append(rb); appendRich(lab, o); li.append(lab); ul.append(li); inputs.push(rb);
        });
        t.append(ul);
      } else {
        const numeric = q.type === "num" || q.type === "ox" || q.type === "sci";
        const body = el("div");
        const parts = (q.text.indexOf("{}") >= 0 ? q.text : q.text + " {}").split("{}");
        parts.forEach((p, j) => {
          appendRich(body, p);
          if (j < parts.length - 1) { const inp = textInput(i, parts.length > 2 ? j + 1 : 0, numeric); inputs.push(inp); body.append(inp); }
        });
        if (q.unit) appendRich(body, " " + q.unit);
        t.append(body);
      }
      if (q.hint) { const h = el("div", "hint"); appendRich(h, "คำแนะนำ: " + q.hint); t.append(h); }
      let key = null;
      if (showResult && (q.key || q.ref)) {
        key = el("span", "key"); appendRich(key, "เฉลย: " + (q.key || "") + (q.ref ? " · " + q.ref : "")); t.append(key);
      }
      d.append(num, t);
      return { q, d, inputs, key };
    }

    // ตรวจคำตอบไว้ส่งให้ผู้สอน ผู้เรียนไม่เห็นผลการตรวจนี้
    function grade(r) {
      const q = r.q;
      if (q.type === "choice") {
        const sel = r.inputs.findIndex(x => x.checked);
        return { flags: [sel === q.answer], answers: [sel >= 0 ? q.options[sel] : ""], blank: sel < 0 };
      }
      if (q.type === "num" || q.type === "ox" || q.type === "sci") {
        const raw = r.inputs[0].value.trim(), v = parseNum(raw);
        let ok = false;
        if (!isNaN(v)) {
          if (q.type === "ox") {
            const t = raw.replace(/[\u2212\u2013\u2014]/g, "-");
            ok = !(q.answer < 0 && !t.startsWith("-")) && Math.abs(v - q.answer) < 1e-9;
          } else if (q.type === "sci") ok = Math.abs(v - q.answer) / Math.abs(q.answer) <= (q.rel || 0.01);
          else ok = Math.abs(v - q.answer) <= (q.tol || 0);
        }
        return { flags: [ok], answers: [raw], blank: !raw };
      }
      const raw = r.inputs.map(x => x.value.trim());
      const vals = raw.map(norm);
      const acc = q.answers.map(l => l.map(norm));
      let flags;
      if (q.anyOrder) {
        // สลับลำดับได้ และมีตัวเลือกคำตอบมากกว่าจำนวนช่องได้ (เช่น เลือกมา 3 จาก 5)
        // คำตอบกลุ่มเดียวกันใช้ได้ครั้งเดียว กรอกซ้ำความหมายเดิมจึงไม่ได้คะแนนช่องที่สอง
        const used = acc.map(() => false);
        flags = vals.map(v => {
          if (!v) return false;
          const g = acc.findIndex((grp, k) => !used[k] && grp.includes(v));
          if (g < 0) return false;
          used[g] = true; return true;
        });
      } else flags = vals.map((v, k) => !!v && acc[k].includes(v));
      return { flags, answers: raw, blank: raw.some(v => !v) };
    }

    function setSync(msg, cls) { const e = $("sync"); if (e) { e.textContent = msg; e.className = cls || ""; } }
    async function send(payload) {
      if (!sheetOn) { setSync("หน้านี้ยังไม่ได้ตั้งค่าการส่งคำตอบ กรุณาแจ้งผู้สอน", "warn"); return; }
      setSync("กำลังส่งคำตอบ…");
      try {
        const r = await fetch(CFG.sheetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
        const j = await r.json();
        if (j && j.ok) setSync("ส่งคำตอบเรียบร้อยแล้ว (ครั้งที่ " + payload.attempt + ")", "ok");
        else setSync("ส่งไม่สำเร็จ: " + ((j && j.error) || "ไม่ทราบสาเหตุ") + " — กดส่งคำตอบอีกครั้ง หรือแจ้งผู้สอน", "warn");
      } catch (e) { setSync("ไม่แน่ใจว่าส่งสำเร็จหรือไม่ (ตรวจสอบอินเทอร์เน็ต) — กดส่งคำตอบอีกครั้ง หรือแจ้งผู้สอน", "warn"); }
    }

    bSend.onclick = () => {
      const name = $("nm").value.trim(), sid = $("sid").value.trim(), sec = $("sec").value.trim();
      if (sheetOn && (!name || !sid || !sec)) {
        alert("กรุณากรอกชื่อ–นามสกุล รหัสนักศึกษา และ Sec ก่อนส่งคำตอบ");
        (!name ? $("nm") : !sid ? $("sid") : $("sec")).focus();
        return;
      }
      let score = 0; const items = [], missing = [], marks = [];
      rows.forEach((r, i) => {
        const g = grade(r), all = g.flags.length > 0 && g.flags.every(Boolean);
        if (all) score++;
        if (g.blank) missing.push(i + 1);
        items.push({ n: i + 1, answers: g.answers, correct: all });
        marks.push({ r, g, all });
      });
      if (missing.length && !confirm("ยังไม่ได้กรอกคำตอบข้อ " + missing.join(", ") + "\nต้องการส่งคำตอบเลยหรือไม่")) return;

      if (showResult) {
        marks.forEach(({ r, g, all }) => {
          if (r.q.type !== "choice") r.inputs.forEach((x, k) => { x.classList.toggle("ok", !!g.flags[k]); x.classList.toggle("bad", !g.flags[k]); });
          r.d.classList.toggle("ok", all); r.d.classList.toggle("bad", !all);
        });
        document.body.classList.add("showkey");
      }

      result.style.display = "block"; result.textContent = "";
      result.append(el("div", "score", showResult ? score + " / " + total + " คะแนน" : "ส่งคำตอบแล้ว"));
      if (name) result.append(el("div", "", name + (sec ? " · Sec " + sec : "")));
      if (showResult) {
        if (pass) result.append(el("div", "", score >= pass ? "ผ่านเกณฑ์ (" + pass + " คะแนนขึ้นไป)" : "ยังไม่ผ่านเกณฑ์ " + pass + " คะแนน ลองทบทวนข้อที่ตอบผิดจากเฉลยใต้โจทย์"));
        result.append(el("div", "", "ดูเฉลยและวิธีคิดได้ใต้โจทย์แต่ละข้อ"));
      } else result.append(el("div", "", "ขอบคุณที่ทำแบบทดสอบก่อนเข้าเรียน ผู้สอนจะเฉลยและอธิบายในคาบเรียน"));
      const sync = el("div"); sync.id = "sync"; result.append(sync);
      result.scrollIntoView({ behavior: "smooth", block: "center" });
      attempt++;
      send({ token: CFG.token, quiz: quiz.id, title: quiz.title, session, attempt, name, studentId: sid, sec,
        score, total, passed: pass ? score >= pass : null, review: items.filter(x => !x.correct).map(x => x.n), items });
    };
    bReset.onclick = () => {
      rows.forEach(r => {
        r.inputs.forEach(x => { if (x.type === "radio") x.checked = false; else { x.value = ""; x.classList.remove("ok", "bad"); } });
        r.d.classList.remove("ok", "bad");
      });
      document.body.classList.remove("showkey");
      result.style.display = "none"; window.scrollTo({ top: 0, behavior: "smooth" });
    };
    bPrint.onclick = () => window.print();
  }
})();
