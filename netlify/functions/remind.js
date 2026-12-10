// Хуваарьт функц: Даваа–Баасан 10:00, 18:00 (Улаанбаатар) цагт бөглөөгүй хэлтэс, шийдээгүй асуудлыг Telegram руу илгээнэ.
const { app, tg, esc } = require("../lib/shared");

exports.handler = async () => {
  try {
    const db = app().firestore();
    // Улаанбаатарын цагаар өнөөдрийн огноо, цаг
    const now = new Date(Date.now() + 8 * 3600e3);
    const today = now.toISOString().slice(0, 10), hour = now.getUTCHours();
    const shifts = hour >= 17 ? ["am", "pm"] : ["am"];

    const cfg = (await db.doc("config/main").get()).data() || {};
    const depts = cfg.depts || [];
    const snap = await db.collection("checks").where("date", "==", today).get();
    const done = new Set(snap.docs.map(d => { const v = d.data(); return v.dept + "_" + v.shift; }));

    const lines = [];
    for (const s of shifts) {
      const miss = depts.filter(d => !done.has(d.id + "_" + s));
      lines.push(`${s === "am" ? "🌅 Өглөө" : "🌙 Орой"} бөглөөгүй (${miss.length}): ` + (miss.length ? miss.map(d => esc(d.name)).join(", ") : "байхгүй ✓"));
    }
    const open = (await db.collection("issues").where("status", "in", ["open", "doing"]).get()).size;

    await tg(`📋 <b>ХАБЭА шалгах хуудас · ${today}</b>\n${lines.join("\n")}\n🔧 Шийдээгүй асуудал: ${open}`);
    return { statusCode: 200 };
  } catch (e) {
    console.error(e);
    return { statusCode: 500 };
  }
};
