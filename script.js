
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

function startLesson(type) {
  const lesson = lessons[type];
  if (!lesson) return;

  const area = document.getElementById("lesson-area");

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

    button.onclick = () => {
      const result = document.getElementById("result");

      if (answer === lesson.correct) {
        score += 10;
        result.textContent =
          "🎉 Benar! " + lesson.explanation + " Poin: " + score;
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
