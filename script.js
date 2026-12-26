
import { auth, db } from "./firebase-config.js";

import {
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// MATERI PELAJARAN
const lessons = {
  hiragana: {
    title: "Belajar Hiragana",
    question: "Huruf あ dibaca apa?",
    answers: ["A", "I", "U", "E"],
    correct: "A",
    explanation: "あ dibaca A."
  },
  katakana: {
    title: "Belajar Katakana",
    question: "Huruf ア dibaca apa?",
    answers: ["Ka", "A", "Sa", "Ta"],
    correct: "A",
    explanation: "ア dibaca A."
  },
  kanji: {
    title: "Belajar Kanji",
    question: "Apa arti 山?",
    answers: ["Air", "Api", "Gunung", "Pohon"],
    correct: "Gunung",
    explanation: "山 dibaca yama, artinya gunung."
  },
  conversation: {
    title: "Belajar Percakapan",
    question: "Apa arti こんにちは?",
    answers: ["Selamat pagi", "Halo", "Terima kasih", "Selamat malam"],
    correct: "Halo",
    explanation: "こんにちは digunakan untuk menyapa seseorang."
  }
};

let score = 0;
let currentUser = null;

// TAMPILAN LOGIN
const loginPanel = document.createElement("div");

loginPanel.style.cssText = `
  margin:20px auto;
  padding:18px;
  max-width:500px;
  background:#FFEBEE;
  border:2px solid #E53935;
  border-radius:15px;
  text-align:center;
`;

loginPanel.innerHTML = `
  <h2 style="color:#B71C1C">🇯🇵 NihongoKu</h2>
  <p id="account-status">Memeriksa akun...</p>
  <p id="account-score">Poin: 0</p>
  <button id="login-button"
    style="padding:12px 20px;background:#E53935;color:white;border:0;border-radius:10px">
    Login dengan Google
  </button>
  <button id="logout-button"
    style="display:none;padding:12px 20px;background:#B71C1C;color:white;border:0;border-radius:10px">
    Keluar
  </button>
`;

const lessonArea = document.getElementById("lesson-area");

if (lessonArea) {
  lessonArea.before(loginPanel);
} else {
  document.body.prepend(loginPanel);
}

const statusText = document.getElementById("account-status");
const scoreText = document.getElementById("account-score");
const loginButton = document.getElementById("login-button");
const logoutButton = document.getElementById("logout-button");

// LOGIN GOOGLE
loginButton.onclick = async () => {
  try {
    const provider = new GoogleAuthProvider();
    await signInWithRedirect(auth, provider);
  } catch (error) {
    statusText.textContent = "Login gagal: " + error.message;
  }
};

// LOGOUT
logoutButton.onclick = async () => {
  try {
    await signOut(auth);
    score = 0;
    scoreText.textContent = "Poin: 0";
  } catch (error) {
    statusText.textContent = "Gagal keluar: " + error.message;
  }
};

// PERIKSA HASIL LOGIN
getRedirectResult(auth).catch(error => {
  statusText.textContent = "Login gagal: " + error.message;
});

// STATUS AKUN DAN AMBIL POIN
onAuthStateChanged(auth, async user => {
  currentUser = user;

  if (user) {
    statusText.textContent = "Login sebagai: " + user.email;
    loginButton.style.display = "none";
    logoutButton.style.display = "inline-block";

    try {
      const userRef = doc(db, "users", user.uid);
      const userData = await getDoc(userRef);

      if (userData.exists()) {
        score = userData.data().score || 0;
      }

      scoreText.textContent = "Poin: " + score;
    } catch (error) {
      statusText.textContent = "Gagal mengambil progres: " + error.message;
    }
  } else {
    statusText.textContent = "Belum login";
    loginButton.style.display = "inline-block";
    logoutButton.style.display = "none";
    scoreText.textContent = "Poin: " + score;
  }
});

// SIMPAN PROGRES KE FIRESTORE
async function saveProgress() {
  if (!currentUser) return;

  try {
    await setDoc(doc(db, "users", currentUser.uid), {
      score: score,
      updatedAt: serverTimestamp()
    }, { merge: true });

    scoreText.textContent = "Poin: " + score;
  } catch (error) {
    statusText.textContent = "Gagal menyimpan progres: " + error.message;
  }
}

// MULAI PELAJARAN
function startLesson(type) {
  const lesson = lessons[type];
  if (!lesson) return;

  const area = document.getElementById("lesson-area");
  if (!area) return;

  area.innerHTML = `
    <div class="progress">
      <h2>${lesson.title}</h2>
      <h3>${lesson.question}</h3>
      <div id="answers"></div>
      <p id="result"></p>
    </div>
  `;

  const answers = document.getElementById("answers");

  lesson.answers.forEach(answer => {
    const button = document.createElement("button");

    button.textContent = answer;
    button.style.cssText =
      "width:100%;padding:15px;margin:6px 0;border:2px solid #E53935;border-radius:12px;background:white;font-size:17px;";

    button.onclick = async () => {
      const result = document.getElementById("result");

      if (answer === lesson.correct) {
        score += 10;
        result.textContent =
          "🎉 Benar! " + lesson.explanation + " Poin: " + score;

        scoreText.textContent = "Poin: " + score;
        await saveProgress();
      } else {
        result.textContent =
          "Belum tepat. " + lesson.explanation;
      }

      answers.querySelectorAll("button").forEach(b => {
        b.disabled = true;
      });
    };

    answers.appendChild(button);
  });
}

// Agar tombol pelajaran di index.html tetap berfungsi
window.startLesson = startLesson;
