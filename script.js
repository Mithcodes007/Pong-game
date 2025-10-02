const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game settings
const paddleWidth = 10, paddleHeight = 80, ballRadius = 10;
const leftPaddleX = 20, rightPaddleX = canvas.width - 20 - paddleWidth;
let leftPaddleY = canvas.height / 2 - paddleHeight / 2;
let rightPaddleY = canvas.height / 2 - paddleHeight / 2;

let ballX = canvas.width / 2, ballY = canvas.height / 2;
let ballSpeedX = 5 * (Math.random() > 0.5 ? 1 : -1);
let ballSpeedY = 3 * (Math.random() > 0.5 ? 1 : -1);

let leftScore = 0, rightScore = 0;

// Mouse control for left paddle
canvas.addEventListener('mousemove', function(e) {
  const rect = canvas.getBoundingClientRect();
  const mouseY = e.clientY - rect.top;
  leftPaddleY = mouseY - paddleHeight / 2;
  // Clamp paddle within canvas
  leftPaddleY = Math.max(0, Math.min(canvas.height - paddleHeight, leftPaddleY));
});

// Basic AI for right paddle
function moveRightPaddle() {
  const paddleCenter = rightPaddleY + paddleHeight / 2;
  // Move paddle towards ball, but not perfectly
  if (paddleCenter < ballY - 10) {
    rightPaddleY += 4;
  } else if (paddleCenter > ballY + 10) {
    rightPaddleY -= 4;
  }
  rightPaddleY = Math.max(0, Math.min(canvas.height - paddleHeight, rightPaddleY));
}

function resetBall(whoScored) {
  ballX = canvas.width / 2;
  ballY = canvas.height / 2;
  ballSpeedX = 5 * (whoScored === "right" ? -1 : 1);
  ballSpeedY = (Math.random() > 0.5 ? 3 : -3);
}

function draw() {
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw paddles
  ctx.fillStyle = "#fff";
  ctx.fillRect(leftPaddleX, leftPaddleY, paddleWidth, paddleHeight);
  ctx.fillRect(rightPaddleX, rightPaddleY, paddleWidth, paddleHeight);

  // Draw ball
  ctx.beginPath();
  ctx.arc(ballX, ballY, ballRadius, 0, Math.PI*2);
  ctx.fill();

  // Draw net
  ctx.strokeStyle = "#fff";
  ctx.setLineDash([10, 15]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);

  // Update scoreboard
  document.getElementById('leftScore').textContent = leftScore;
  document.getElementById('rightScore').textContent = rightScore;
}

function update() {
  // Move the AI paddle
  moveRightPaddle();

  // Move ball
  ballX += ballSpeedX;
  ballY += ballSpeedY;

  // Ball collision with top/bottom
  if (ballY - ballRadius < 0) {
    ballY = ballRadius;
    ballSpeedY *= -1;
  }
  if (ballY + ballRadius > canvas.height) {
    ballY = canvas.height - ballRadius;
    ballSpeedY *= -1;
  }

  // Ball collision with left paddle
  if (
    ballX - ballRadius < leftPaddleX + paddleWidth &&
    ballY > leftPaddleY &&
    ballY < leftPaddleY + paddleHeight
  ) {
    ballX = leftPaddleX + paddleWidth + ballRadius;
    ballSpeedX *= -1.05; // Slight speed-up
    // Add some spin based on where ball hit paddle
    let deltaY = ballY - (leftPaddleY + paddleHeight/2);
    ballSpeedY += deltaY * 0.15;
  }

  // Ball collision with right paddle
  if (
    ballX + ballRadius > rightPaddleX &&
    ballY > rightPaddleY &&
    ballY < rightPaddleY + paddleHeight
  ) {
    ballX = rightPaddleX - ballRadius;
    ballSpeedX *= -1.05; // Slight speed-up
    // Add some spin based on where ball hit paddle
    let deltaY = ballY - (rightPaddleY + paddleHeight/2);
    ballSpeedY += deltaY * 0.15;
  }

  // Ball out of bounds (score)
  if (ballX < 0) {
    rightScore += 1;
    resetBall("right");
  }
  if (ballX > canvas.width) {
    leftScore += 1;
    resetBall("left");
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();