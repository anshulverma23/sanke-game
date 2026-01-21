const board = document.querySelector(".board");
const modal = document.querySelector(".modal");
const startBtn = document.querySelector(".btn-start");
const restartBtn = document.querySelector(".btn-restart");
const startScreen = document.querySelector(".start-game");
const gameOverScreen = document.querySelector(".game-over");

const highScoreElement = document.querySelector("#high-score");
const scoreElement = document.querySelector("#score");
const timeElement = document.querySelector("#time");

const blockSize = 50;
const cols = Math.floor(board.clientWidth / blockSize);
const rows = Math.floor(board.clientHeight / blockSize);

let snake = [];
let food = {};
let direction = "down";
let nextDirection = "down";
let gameLoop = null;
let timerInterval = null;


let score = 0;
let highScore = 0;
let seconds = 0;
let foodEaten = 0;


let speed = 250;
const minSpeed = 100;
const speedStep = 5;

const blocks = {};


for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${r}-${c}`] = block;
  }
}


function resetGame() {
  Object.values(blocks).forEach(b =>
    b.classList.remove("fill", "food")
  );

  snake = [
    { x: 1, y: 3 },
    { x: 1, y: 4 },
    { x: 1, y: 5 },
  ];

  direction = "down";
  nextDirection = "down";
  score = 0;
  seconds = 0;
  foodEaten = 0;
  speed = 250;

  scoreElement.textContent = score;
  timeElement.textContent = "00:00";

  spawnFood();
}


function spawnFood() {
  do {
    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };
  } while (snake.some(s => s.x === food.x && s.y === food.y));
}


function render() {
  snake.forEach(s =>
    blocks[`${s.x}-${s.y}`].classList.add("fill")
  );
  blocks[`${food.x}-${food.y}`].classList.add("food");
}


function startTimer() {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    seconds++;
    const min = String(Math.floor(seconds / 60)).padStart(2, "0");
    const sec = String(seconds % 60).padStart(2, "0");
    timeElement.textContent = `${min}:${sec}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}


function startGameLoop() {
  clearInterval(gameLoop);
  gameLoop = setInterval(update, speed);
}


function gameOver() {
  clearInterval(gameLoop);
  gameLoop = null;
  stopTimer();

  if (score > highScore) {
    highScore = score;
    highScoreElement.textContent = highScore;
  }

  board.classList.add("blur");
  modal.classList.add("show");

  startScreen.style.display = "none";
  gameOverScreen.style.display = "flex";
}


function startGame() {
  if (gameLoop) return;

  modal.classList.remove("show");
  board.classList.remove("blur");

  startScreen.style.display = "flex";
  gameOverScreen.style.display = "none";

  resetGame();
  render();
  startTimer();
  startGameLoop();
}


function update() {
  direction = nextDirection; 

  const head = { ...snake[0] };

  if (direction === "up") head.x--;
  if (direction === "down") head.x++;
  if (direction === "left") head.y--;
  if (direction === "right") head.y++;

  
  if (head.x < 0) head.x = rows - 1;
  if (head.x >= rows) head.x = 0;
  if (head.y < 0) head.y = cols - 1;
  if (head.y >= cols) head.y = 0;

  
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    return gameOver();
  }

  snake.unshift(head);

  
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreElement.textContent = score;
    foodEaten++;

    
    if (foodEaten % 3 === 0 && speed > minSpeed) {
      speed -= speedStep;
      startGameLoop();
    }

    spawnFood();
  } else {
    snake.pop();
  }

  Object.values(blocks).forEach(b =>
    b.classList.remove("fill", "food")
  );

  render();
}


startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

addEventListener("keydown", e => {
  if (e.key === "ArrowUp" && direction !== "down")
    nextDirection = "up";
  else if (e.key === "ArrowDown" && direction !== "up")
    nextDirection = "down";
  else if (e.key === "ArrowLeft" && direction !== "right")
    nextDirection = "left";
  else if (e.key === "ArrowRight" && direction !== "left")
    nextDirection = "right";
});
