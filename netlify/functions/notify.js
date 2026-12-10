// Апп-аас дуудагдана: шинэ асуудал гарах, хүлээж авах, шийдэх үед Telegram руу мэдэгдэнэ.
// Хэрэглэгчийг Firebase-ийн токеноор шалгаж, мэдээллийг Firestore-оос өөрөө уншдаг тул хуурамч мессеж явуулах боломжгүй.
const { app, tg, esc, ITEMS, UNITS, SITE } = require("../lib/shared");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "POST only" };
  try {
    const admin = app();
    // 1. Нэвтэрсэн, имэйлээ баталгаажуулсан хэрэглэгч мөн эсэхийг шалгах
    const token = (event.headers.authorization || "").replace(/^Bearer /, "");
    const user = await admin.auth().verifyIdToken(token);
    const allowed = (process.env.ALLOWED_DOMAINS || "").split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
    if (!user.email_verified || (allowed.length && !allowed.some(d => user.email.toLowerCase().endsWith("@" + d))))
      return { statusCode: 403, body: "forbidden" };

    // 2. Хүсэлтийг унших
    const { type, ids } = JSON.parse(event.body || "{}");
    if (!["new", "doing", "done"].includes(type) || !Array.isArray(ids) || !ids.length || ids.length > 8)
      return { statusCode: 400, body: "bad request" };

    // 3. Асуудлуудыг Firestore-оос уншиж, хэлтсийн нэрийг олох
    const db = admin.firestore();
    const cfg = (await db.doc("config/main").get()).data() || {};
    const dName = id => ((cfg.depts || []).find(d => d.id === id) || {}).name || id;
    const docs = (await Promise.all(ids.map(id => db.collection("issues").doc(String(id)).get()))).filter(d => d.exists).map(d => d.data());
    if (!docs.length) return { statusCode: 404, body: "not found" };

    // 4. Мессеж бүрдүүлэх
    const x = docs[0];
    const link = `${SITE()}/app.html#zasvar-${x.unit}`;
    let text;
    if (type === "new") {
      text = `⚠️ <b>Шинэ асуудал</b> · ${esc(dName(x.dept))}\n` +
        docs.map(d => `• ${esc(ITEMS[d.item])} → <b>${esc(UNITS[d.unit])}</b>`).join("\n") +
        (x.note ? `\n📝 ${esc(x.note)}` : "") +
        `\n👤 ${esc(x.byName || "")} · ${esc(x.date)} ${x.shift === "am" ? "өглөө" : "орой"}\n🔗 ${link}`;
    } else if (type === "doing") {
      text = `🔧 <b>Хүлээж авлаа</b> · ${esc(dName(x.dept))}\n• ${esc(ITEMS[x.item])}\n👤 ${esc(x.updByName || "")}`;
    } else {
      text = `✅ <b>Шийдсэн</b> · ${esc(dName(x.dept))}\n• ${esc(ITEMS[x.item])}` +
        (x.fix ? `\n🛠 ${esc(x.fix)}` : "") + `\n👤 ${esc(x.updByName || "")}`;
    }
    await tg(text);
    return { statusCode: 200, body: "ok" };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, body: "error" };
  }
};
