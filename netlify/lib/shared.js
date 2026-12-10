// Хоёр функцэд хамтдаа ашиглах туслах код
const admin = require("firebase-admin");

// Firebase-ийн "service account" түлхүүрийг Netlify-ийн орчны хувьсагчаас уншина
function app() {
  if (!admin.apps.length) {
    const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || "{}");
    admin.initializeApp({ credential: admin.credential.cert(sa) });
  }
  return admin;
}

// Telegram группд мессеж илгээх
async function tg(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) throw new Error("TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID тохируулаагүй");
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true })
  });
  if (!r.ok) throw new Error("Telegram: " + (await r.text()));
}

// HTML тэмдэгтүүдийг аюулгүй болгох (Telegram HTML горимд)
const esc = s => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

const ITEMS = ["Компьютер хэвийн ажиллагаатай", "Дэлгэц, гар, хулгана хэвийн", "Принтер, хувилагч хэвийн", "Цахилгааны залгуур хэвийн", "Уртасгуур гэмтэлгүй", "Цахилгааны утас ил задгай биш", "Цонх, хаалга хэвийн", "Хогийн саванд хоолны үлдэгдэл болон өмхийрөх, муудах зүйлгүй"];
const UNITS = { mt: "МТ хэлтэс", tsakhilgaan: "Цахилгаан", "aj-akhui": "Аж ахуй" };
const SITE = () => (process.env.URL || "").replace(/\/$/, "");

module.exports = { app, tg, esc, ITEMS, UNITS, SITE };
