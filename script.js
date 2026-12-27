
import { auth, db } from "./firebase-config.js";

import {
  GoogleAuthProvider,
  signInWithPopup,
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
    await signInWithPopup(auth, provider);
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
// LATIHAN MENULIS HURUF JEPANG
function startWriting() {
  const area = document.getElementById("lesson-area");

  area.innerHTML = `
    <div class="progress">
      <h2>✍️ Latihan Menulis Hiragana</h2>
      <p>Salin huruf berikut menggunakan jari:</p>

      <h1 style="font-size:70px;text-align:center;">あ</h1>

      <canvas id="writing-canvas"
        width="600"
        height="400"
        style="width:100%;border:2px solid #E53935;border-radius:12px;background:white;touch-action:none;">
      </canvas>

      <button onclick="clearWriting()">🧹 Hapus</button>
      <button onclick="showWritingExample()">👁️ Lihat Contoh</button>
    </div>
  `;

  const canvas = document.getElementById("writing-canvas");
  const ctx = canvas.getContext("2d");

  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#B71C1C";

  let drawing = false;

  function getPosition(e) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: (e.clientX - rect.left) * canvas.width / rect.width,
      y: (e.clientY - rect.top) * canvas.height / rect.height
    };
  }

  canvas.addEventListener("pointerdown", e => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);

    const pos = getPosition(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  });

  canvas.addEventListener("pointermove", e => {
    if (!drawing) return;

    const pos = getPosition(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  });

  canvas.addEventListener("pointerup", () => {
    drawing = false;
  });

  canvas.addEventListener("pointercancel", () => {
    drawing = false;
  });
}

// HAPUS TULISAN
function clearWriting() {
  const canvas = document.getElementById("writing-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// LIHAT CONTOH
function showWritingExample() {
  alert("Contoh huruf Hiragana: あ");
}

// AGAR TOMBOL HTML BISA MEMANGGIL FUNGSI
window.startWriting = startWriting;
window.clearWriting = clearWriting;
window.showWritingExample = showWritingExample;
