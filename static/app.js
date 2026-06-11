const state = {
  questions: [],
  current: 0,
  score: 0,
  answered: false,
};

const elements = {
  loading: document.querySelector("#quiz-loading"),
  game: document.querySelector("#quiz-game"),
  result: document.querySelector("#quiz-result"),
  count: document.querySelector("#question-count"),
  category: document.querySelector("#question-category"),
  track: document.querySelector("#question-track"),
  difficulty: document.querySelector("#question-difficulty"),
  score: document.querySelector("#score"),
  progress: document.querySelector("#quiz-progress-bar"),
  question: document.querySelector("#question-text"),
  answers: document.querySelector("#answer-list"),
  feedback: document.querySelector("#feedback"),
  feedbackTitle: document.querySelector("#feedback-title"),
  feedbackText: document.querySelector("#feedback-text"),
  next: document.querySelector("#next-button"),
  retry: document.querySelector("#retry-button"),
  resultScore: document.querySelector("#result-score"),
  resultTotal: document.querySelector("#result-total"),
  resultTitle: document.querySelector("#result-title"),
  resultMessage: document.querySelector("#result-message"),
};

async function loadQuiz() {
  try {
    elements.loading.hidden = false;
    elements.loading.textContent = "クイズを準備しています...";
    elements.game.hidden = true;
    elements.result.hidden = true;
    const response = await fetch("/api/quiz");
    if (!response.ok) throw new Error("Quiz API request failed");
    state.questions = await response.json();
    state.current = 0;
    state.score = 0;
    state.answered = false;
    elements.loading.hidden = true;
    elements.game.hidden = false;
    renderQuestion();
  } catch (error) {
    elements.loading.textContent = "クイズを読み込めませんでした。ページを再読み込みしてください。";
  }
}

function renderQuestion() {
  const question = state.questions[state.current];
  state.answered = false;
  elements.count.textContent = `QUESTION ${state.current + 1} / ${state.questions.length}`;
  elements.category.textContent = question.category;
  elements.track.textContent = question.track;
  elements.difficulty.textContent = question.difficulty;
  elements.difficulty.className = `difficulty-badge difficulty-${question.difficulty}`;
  elements.score.textContent = state.score;
  elements.progress.style.width = `${((state.current + 1) / state.questions.length) * 100}%`;
  elements.question.textContent = question.question;
  elements.answers.replaceChildren();
  elements.feedback.hidden = true;
  elements.next.hidden = true;

  question.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    const letter = document.createElement("span");
    const label = document.createElement("span");
    button.type = "button";
    button.className = "answer-button";
    letter.className = "answer-letter";
    letter.textContent = String.fromCharCode(65 + index);
    label.textContent = choice;
    button.append(letter, label);
    button.addEventListener("click", () => submitAnswer(index));
    elements.answers.appendChild(button);
  });
}

async function submitAnswer(selectedIndex) {
  if (state.answered) return;
  state.answered = true;
  const question = state.questions[state.current];

  try {
    const response = await fetch(`/api/quiz/${question.id}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: selectedIndex }),
    });
    if (!response.ok) throw new Error("Answer API request failed");
    const result = await response.json();
    const buttons = [...elements.answers.querySelectorAll(".answer-button")];

    buttons.forEach((button, index) => {
      button.disabled = true;
      if (index === result.correctAnswer) button.classList.add("correct");
      if (index === selectedIndex && !result.correct) button.classList.add("wrong");
    });

    if (result.correct) state.score += 1;
    elements.score.textContent = state.score;
    elements.feedbackTitle.textContent = result.correct
      ? "正解です！"
      : "惜しい！ 正解を確認しましょう。";
    elements.feedbackText.textContent = result.explanation;
    elements.feedback.hidden = false;
    elements.next.textContent =
      state.current === state.questions.length - 1 ? "結果を見る →" : "次の問題へ →";
    elements.next.hidden = false;
  } catch (error) {
    state.answered = false;
    elements.feedbackTitle.textContent = "通信エラー";
    elements.feedbackText.textContent = "回答を送信できませんでした。もう一度選択してください。";
    elements.feedback.hidden = false;
  }
}

function showResult() {
  elements.game.hidden = true;
  elements.result.hidden = false;
  elements.resultScore.textContent = state.score;
  elements.resultTotal.textContent = `/ ${state.questions.length}`;

  const percentage = state.score / state.questions.length;
  const messages = [
    {
      min: 0.85,
      title: "Excellent",
      body: "基礎から発展問題までよく理解できています。間違えた問題だけ公式教材で確認しましょう。",
    },
    {
      min: 0.6,
      title: "Good Progress",
      body: "AZ-900の基礎は身についています。解説を振り返り、苦手な領域を公式教材で復習しましょう。",
    },
    {
      min: 0,
      title: "Keep Learning",
      body: "ここから理解を深めていきましょう。まずはAZ-900の基礎問題と公式教材を見直すのがおすすめです。",
    },
  ];
  const result = messages.find((item) => percentage >= item.min);
  elements.resultTitle.textContent = result.title;
  elements.resultMessage.textContent = result.body;
}

elements.next.addEventListener("click", () => {
  if (state.current < state.questions.length - 1) {
    state.current += 1;
    renderQuestion();
  } else {
    showResult();
  }
});

elements.retry.addEventListener("click", loadQuiz);

const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".main-nav");
menuButton.addEventListener("click", () => {
  const open = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

loadQuiz();
