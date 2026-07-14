// Snake Game JS (No Canvas)
// Developed and polished version
const grid = document.getElementById("grid");
const scoreDisplay = document.getElementById("score");

const width = 10;
let snake = [2, 1, 0];
let direction = 1;
let timer = null;
let foodIndex = 0;
let powerUpIndex = -1;
let trapIndex = -1;
let score = 0;
let isMuted = false;
let currentSkin = "classic";

// --- Audio Setup (Optional, mute if missing) ---
const eatSound = new Audio("eat.mp3");
const powerUpSound = new Audio("powerup.mp3");
const trapSound = new Audio("trap.mp3");
const music = new Audio("music.mp3");
music.loop = true;

// --- Init Grid ---
function createGrid() {
  grid.innerHTML = "";
  for (let i = 0; i < width * width; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    grid.appendChild(cell);
  }
}
createGrid();

function getCells() {
  return Array.from(document.querySelectorAll(".cell"));
}

function drawSnake() {
  const cells = getCells();
  cells.forEach(cell => {
    cell.classList.remove("snake", "emoji", "neon", "rainbow");
  });
  snake.forEach(index => {
    const cell = cells[index];
    cell.classList.add("snake", currentSkin);
  });
}

function move() {
  const head = snake[0];
  const next = head + direction;

  // Wall or self-collision
  if (
    next < 0 ||
    next >= width * width ||
    (direction === 1 && head % width === width - 1) ||
    (direction === -1 && head % width === 0) ||
    snake.includes(next)
  ) {
    endGame();
    return;
  }

  snake.unshift(next);

  const cells = getCells();

  if (next === foodIndex) {
    score++;
    if (!isMuted) eatSound.play();
    generateFood();
    maybeAddPowerup();
    maybeAddTrap();
  } else {
    snake.pop();
  }

  if (next === powerUpIndex) {
    score += 3;
    if (!isMuted) powerUpSound.play();
    powerUpIndex = -1;
  }

  if (next === trapIndex) {
    if (!isMuted) trapSound.play();
    endGame();
    return;
  }

  drawSnake();
  updateSpecials();
  scoreDisplay.textContent = score;
}

function generateFood() {
  const cells = getCells();
  do {
    foodIndex = Math.floor(Math.random() * cells.length);
  } while (snake.includes(foodIndex));
  cells.forEach(cell => cell.classList.remove("food"));
  cells[foodIndex].classList.add("food");
}

function maybeAddPowerup() {
  if (Math.random() < 0.2) {
    const cells = getCells();
    do {
      powerUpIndex = Math.floor(Math.random() * cells.length);
    } while (snake.includes(powerUpIndex) || powerUpIndex === foodIndex);
    cells[powerUpIndex].classList.add("powerup");
  }
}

function maybeAddTrap() {
  if (Math.random() < 0.3) {
    const cells = getCells();
    do {
      trapIndex = Math.floor(Math.random() * cells.length);
    } while (
      snake.includes(trapIndex) ||
      trapIndex === foodIndex ||
      trapIndex === powerUpIndex
    );
    cells[trapIndex].classList.add("trap");
  }
}

function updateSpecials() {
  const cells = getCells();
  cells.forEach((cell, i) => {
    if (i !== powerUpIndex) cell.classList.remove("powerup");
    if (i !== trapIndex) cell.classList.remove("trap");
  });
  if (powerUpIndex >= 0) cells[powerUpIndex].classList.add("powerup");
  if (trapIndex >= 0) cells[trapIndex].classList.add("trap");
}

function startGame() {
  clearInterval(timer);
  snake = [2, 1, 0];
  direction = 1;
  score = 0;
  generateFood();
  drawSnake();
  timer = setInterval(move, 200);
  scoreDisplay.textContent = score;
}

function endGame() {
  clearInterval(timer);
  alert("Game Over! Your score: " + score);
  showSection("menu");
  music.pause();
  music.currentTime = 0;
}

function setDirection(dir) {
  if (Math.abs(direction) !== Math.abs(dir)) {
    direction = dir;
  }
}

// --- Menu and Screens ---
function showSection(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  if (id === "menu") document.getElementById("menu-screen").classList.add("active");
  else document.getElementById(id).classList.add("active");
}

function startFromMenu() {
  showSection("game-screen");
  startCountdown(() => {
    startGame();
    if (!isMuted) music.play();
  });
}

function startCountdown(cb) {
  const countDiv = document.createElement("div");
  countDiv.style.fontSize = "48px";
  countDiv.style.margin = "20px";
  countDiv.textContent = "3";
  document.body.appendChild(countDiv);
  let n = 3;
  const interval = setInterval(() => {
    n--;
    countDiv.textContent = n > 0 ? n : "Go!";
    if (n === 0) setTimeout(() => {
      clearInterval(interval);
      countDiv.remove();
      cb();
    }, 500);
  }, 1000);
}

function changeSkin(skin) {
  currentSkin = skin;
  drawSnake();
}

// --- Keyboard Controls ---
document.addEventListener("keydown", e => {
  if (e.key === "ArrowUp") setDirection(-width);
  if (e.key === "ArrowDown") setDirection(width);
  if (e.key === "ArrowLeft") setDirection(-1);
  if (e.key === "ArrowRight") setDirection(1);
});

// --- Sound ---
function toggleMute() {
  isMuted = !isMuted;
  document.getElementById("mute-toggle").textContent = isMuted ? "🔇" : "🔊";
  if (isMuted) music.pause();
  else music.play();
}
