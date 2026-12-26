
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBRnimAJbsTkqhemwx873Qfoj85NQFYUhc",
  authDomain: "nihongoku-baa8b.firebaseapp.com",
  projectId: "nihongoku-baa8b",
  storageBucket: "nihongoku-baa8b.firebasestorage.app",
  messagingSenderId: "252525534197",
  appId: "1:252525534197:web:b26bf29b48655e4c6e5ebc"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
