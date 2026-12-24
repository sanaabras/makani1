import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { initializeFirestore, persistentLocalCache } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCVH5hLBVaucNTLFkI3k6QHHJEavTIShzY",
  authDomain: "alleppomakani.firebaseapp.com",
  projectId: "alleppomakani",
  appId: "1:175600848721:web:4ad7df1fdfc33236e58d70"
};

export const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(app, { localCache: persistentLocalCache() });
