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
  resultTitle: document.querySelector("#result-title"),
  resultMessage: document.querySelector("#result-message"),
};

async function loadQuiz() {
  try {
    const response = await fetch("/api/quiz");
    if (!response.ok) throw new Error("Quiz API request failed");
    state.questions = await response.json();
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
  elements.score.textContent = state.score;
  elements.progress.style.width = `${((state.current + 1) / state.questions.length) * 100}%`;
  elements.question.textContent = question.question;
  elements.answers.replaceChildren();
  elements.feedback.hidden = true;
  elements.next.hidden = true;

  question.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer-button";
    button.innerHTML = `<span class="answer-letter">${String.fromCharCode(65 + index)}</span><span>${choice}</span>`;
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
    elements.feedbackTitle.textContent = result.correct ? "正解です！" : "惜しい！ 正解を確認しましょう。";
    elements.feedbackText.textContent = result.explanation;
    elements.feedback.hidden = false;
    elements.next.textContent = state.current === state.questions.length - 1 ? "結果を見る →" : "次の問題へ →";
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

  const messages = [
    { min: 5, title: "Azure Navigator", body: "全問正解です。サービスの役割と選び方がしっかり身についています。" },
    { min: 3, title: "Cloud Explorer", body: "よい調子です。解説を振り返れば、さらに判断の精度が上がります。" },
    { min: 0, title: "Cloud Starter", body: "ここが学びのスタート地点です。学習カードを見直して、もう一度挑戦しましょう。" },
  ];
  const result = messages.find((item) => state.score >= item.min);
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

elements.retry.addEventListener("click", () => {
  state.current = 0;
  state.score = 0;
  elements.result.hidden = true;
  elements.game.hidden = false;
  renderQuestion();
});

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
