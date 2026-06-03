const board = document.querySelector(".board");

const blockHeight = 50;
const blockWidth = 50;
const startButton = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const GameOverModal = document.querySelector(".game-over");
const restartBtn = document.querySelector(".btn-restart");

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);
let scoreElement = document.querySelector("#score");

let timeElement = document.querySelector("#time");
let highScore = Number(localStorage.getItem("highscore")) || 0;
let highScoreElement = document.querySelector("#high-score");
highScoreElement.innerText = highScore;

let score = 0;

let time = `00:00`;

const eatSound = new Audio("./sounds/food.mp3");
const gameOverSound = new Audio("./sounds/over.wav");

const blocks = [];

let snake = [
  {
    x: 1,
    y: 3,
  },
];

let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};

let direction = "down";

// Create Board
for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");

    block.classList.add("block");

    board.appendChild(block);

    blocks[`${row}-${col}`] = block;
  }
}

// Draw initial food
blocks[`${food.x}-${food.y}`]?.classList.add("food");

function render() {
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`]?.classList.remove("fill");
  });

  let head;

  if (direction === "left") {
    head = {
      x: snake[0].x,
      y: snake[0].y - 1,
    };
  } else if (direction === "right") {
    head = {
      x: snake[0].x,
      y: snake[0].y + 1,
    };
  } else if (direction === "down") {
    head = {
      x: snake[0].x + 1,
      y: snake[0].y,
    };
  } else {
    head = {
      x: snake[0].x - 1,
      y: snake[0].y,
    };
  }

  // Wall collision
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    gameOverSound.play();

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highscore", highScore.toString());
      highScoreElement.innerText = highScore;
    }
    modal.style.display = "flex";
    startGameModal.style.display = "none";
    GameOverModal.style.display = "flex";
    clearInterval(intervalId);
    return;
  }

  if (
    snake.some(segment =>
        segment.x === head.x &&
        segment.y === head.y
    )){
      gameOverSound.play();

    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highscore", highScore.toString());
      highScoreElement.innerText = highScore;
    }
    modal.style.display = "flex";
    startGameModal.style.display = "none";
    GameOverModal.style.display = "flex";
    clearInterval(intervalId);
    return;
    }


  // Move snake
  snake.unshift(head);

  // Food collision
  if (head.x === food.x && head.y === food.y) {
    blocks[`${food.x}-${food.y}`]?.classList.remove("food");

    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };

    blocks[`${food.x}-${food.y}`]?.classList.add("food");

    eatSound.currentTime = 0; // restart sound if already playing
    eatSound.play();

    score += 10;
    scoreElement.innerText = score;
  } else {
    // Normal movement
    snake.pop();
  }

  // Draw snake
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`]?.classList.add("fill");
  });
}

// Controls
window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" || e.key === "w") {
    if (direction !== "down") direction = "up";
  }

  if (e.key === "ArrowDown" || e.key === "s") {
    if (direction !== "up") direction = "down";
  }

  if (e.key === "ArrowLeft" || e.key === "a") {
    if (direction !== "right") direction = "left";
  }

  if (e.key === "ArrowRight" || e.key === "d") {
    if (direction !== "left") direction = "right";
  }
});

let intervalId;
let timeeIntervalId;

startButton.addEventListener("click", () => {
  modal.style.display = "none";
  intervalId = setInterval(render, 300);
  timeeIntervalId = setInterval(() => {
    let [min, sec] = time.split(":").map(Number);
    if (sec == 59) {
      min += 1;
      sec = 0;
    }
    sec++;

    time = `${min}:${sec}`;
    timeElement.innerText = time;
  }, 1000);
});

restartBtn.addEventListener("click", () => {
  // Stop any running game loop
  clearInterval(intervalId);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("highscore", highScore.toString());
    highScoreElement.innerText = highScore;
  }
  // Remove old food
  blocks[`${food.x}-${food.y}`]?.classList.remove("food");

  // Remove old snake from board
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`]?.classList.remove("fill");
  });

  // Reset snake
  snake = [
    {
      x: 1,
      y: 3,
    },
  ];

  // Reset direction
  direction = "down";

  score = 0;
  time = `00:00`;

  scoreElement.innerText = score;
  timeElement.innerText = time;

  // Generate new food
  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };

  // Draw new food
  blocks[`${food.x}-${food.y}`]?.classList.add("food");

  // Hide modal
  modal.style.display = "none";

  // Start game again
  intervalId = setInterval(render, 300);
});
