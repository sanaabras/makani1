// الصق هون إعدادات مشروعك من: Firebase Console > Project settings > Your apps
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { initializeFirestore, persistentLocalCache } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "PASTE_API_KEY",
  authDomain: "alleppomakani.firebaseapp.com",
  projectId: "alleppomakani",
  appId: "PASTE_APP_ID"
};

export const app = initializeApp(firebaseConfig);
// الكاش المحلي: الزائر ما بينزّل نفس الصور كل مرة
export const db = initializeFirestore(app, { localCache: persistentLocalCache() });
