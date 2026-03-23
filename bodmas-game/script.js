let playerName = "";
let level = "easy";
let score = 0;
let lives = 3;
let currentTokens = [];
let currentCorrectIndex = -1;
let questionCount = 0;
const maxQuestions = 5;

function startGame(selectedLevel) {
  const nameInput = document.getElementById("player-name").value.trim();

  if (nameInput === "") {
    alert("Please enter your name.");
    return;
  }

  playerName = nameInput;
  level = selectedLevel;
  score = 0;
  lives = 3;
  questionCount = 0;

  document.getElementById("display-name").textContent = playerName;
  document.getElementById("display-level").textContent = level.toUpperCase();
  document.getElementById("score").textContent = score;
  document.getElementById("lives").textContent = lives;

  document.getElementById("start-screen").classList.add("hidden");
  document.getElementById("end-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");

  nextQuestion();
}

function restartGame() {
  document.getElementById("player-name").value = "";
  document.getElementById("start-screen").classList.remove("hidden");
  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("end-screen").classList.add("hidden");
  document.getElementById("message").textContent = "Choose the correct operation to solve first.";
}

function nextQuestion() {
  if (lives <= 0 || questionCount >= maxQuestions) {
    endGame();
    return;
  }

  questionCount++;
  generateExpression();
  renderExpression();
  document.getElementById("message").textContent = "Choose the correct operation to solve first.";
}

function generateExpression() {
  if (level === "easy") {
    currentTokens = [
      getRandom(1, 9),
      randomFrom(["+", "-", "×"]),
      getRandom(1, 9),
      randomFrom(["+", "-", "×"]),
      getRandom(1, 9)
    ];
  } else if (level === "medium") {
    currentTokens = [
      getRandom(1, 12),
      randomFrom(["+", "-", "×", "÷"]),
      getRandom(1, 12),
      randomFrom(["+", "-", "×", "÷"]),
      getRandom(1, 12)
    ];
  } else {
    currentTokens = [
      "(",
      getRandom(1, 9),
      randomFrom(["+", "-"]),
      getRandom(1, 9),
      ")",
      randomFrom(["×", "÷"]),
      getRandom(1, 9)
    ];
  }

  currentCorrectIndex = findCorrectOperationIndex(currentTokens);
}

function renderExpression() {
  const display = document.getElementById("expression-display");
  display.innerHTML = "";

  currentTokens.forEach((token, index) => {
    const span = document.createElement("span");
    span.textContent = token;
    span.classList.add("token");

    if (isOperator(token)) {
      span.classList.add("operator");
      span.onclick = () => handleOperatorClick(index, span);
    }

    display.appendChild(span);
  });
}

function handleOperatorClick(index, element) {
  const operators = document.querySelectorAll(".operator");
  operators.forEach(op => op.style.pointerEvents = "none");

  if (index === currentCorrectIndex) {
    element.classList.add("correct");
    score += 10;
    document.getElementById("score").textContent = score;
    document.getElementById("message").textContent = "Correct! That is the right operation according to BODMAS.";
  } else {
    element.classList.add("wrong");
    lives--;
    document.getElementById("lives").textContent = lives;
    document.getElementById("message").textContent = "Wrong choice. Follow BODMAS priority.";
  }

  setTimeout(() => {
    if (lives <= 0) {
      endGame();
    } else {
      nextQuestion();
    }
  }, 1200);
}

function findCorrectOperationIndex(tokens) {
  const bracketStart = tokens.indexOf("(");
  const bracketEnd = tokens.indexOf(")");

  if (bracketStart !== -1 && bracketEnd !== -1) {
    for (let i = bracketStart + 1; i < bracketEnd; i++) {
      if (tokens[i] === "×" || tokens[i] === "÷") return i;
    }
    for (let i = bracketStart + 1; i < bracketEnd; i++) {
      if (tokens[i] === "+" || tokens[i] === "-") return i;
    }
  }

  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === "×" || tokens[i] === "÷") return i;
  }

  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === "+" || tokens[i] === "-") return i;
  }

  return -1;
}

function isOperator(token) {
  return ["+", "-", "×", "÷"].includes(token);
}

function getRandom(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function endGame() {
  document.getElementById("game-screen").classList.add("hidden");
  document.getElementById("end-screen").classList.remove("hidden");
  document.getElementById("final-score").textContent = score;
}

function saveScore() {
  fetch("save_score.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: `name=${encodeURIComponent(playerName)}&score=${encodeURIComponent(score)}`
  })
    .then(response => response.text())
    .then(data => {
      alert(data);
      loadScores();
    })
    .catch(error => {
      alert("Error saving score.");
      console.error(error);
    });
}

function loadScores() {
  fetch("get_scores.php")
    .then(response => response.json())
    .then(data => {
      const leaderboard = document.getElementById("leaderboard");
      leaderboard.innerHTML = "";

      if (data.length === 0) {
        leaderboard.innerHTML = "<p>No scores yet.</p>";
        return;
      }

      data.forEach((item, index) => {
        const div = document.createElement("div");
        div.classList.add("score-item");
        div.textContent = `${index + 1}. ${item.name} - ${item.score}`;
        leaderboard.appendChild(div);
      });
    })
    .catch(error => {
      document.getElementById("leaderboard").innerHTML = "<p>Could not load leaderboard.</p>";
      console.error(error);
    });
}

window.onload = loadScores;