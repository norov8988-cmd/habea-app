// ===== ХАБЭА аппын тохиргоо =====
// 1) Firebase Console → Project settings → "Your apps" → Web app → firebaseConfig-ийг доор хуулна.
// 2) domains: зөвхөн эдгээр имэйлийн домэйнтэй хүн нэвтэрнэ (жишээ: "nhog.mn").
window.HABEA_CONFIG = {
  firebase: {
    apiKey: "ЭНД_ТАНЫ_API_KEY",
    authDomain: "ТАНЫ-ТӨСӨЛ.firebaseapp.com",
    projectId: "ТАНЫ-ТӨСӨЛ",
    storageBucket: "ТАНЫ-ТӨСӨЛ.appspot.com",
    messagingSenderId: "000000000000",
    appId: "1:000000000000:web:xxxxxxxxxxxx"
  },
  domains: ["nhog.mn"]   // ← ЗААВАЛ шалгаж солино: байгууллагын имэйлийн домэйн (@-ийн ард байгаа хэсэг)
};
