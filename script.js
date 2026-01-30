const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const finalScoreElement = document.getElementById('final-score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over');
const startButton = document.getElementById('start-button');
const restartButton = document.getElementById('restart-button');

// キャンバスのサイズ設定
canvas.width = 800;
canvas.height = 400;

// ゲームの状態
let gameActive = false;
let score = 0;
let gameSpeed = 5;
let obstacles = [];
let animationId;

// 画像の読み込み
const dinoImg = new Image();
dinoImg.src = 'assets/dino.png';

const obstacleImg = new Image();
obstacleImg.src = 'assets/obstacle.png';

const bgImg = new Image();
bgImg.src = 'assets/background.png';

// 恐竜クラス
class Dino {
    constructor() {
        this.width = 80;
        this.height = 80;
        this.x = 50;
        this.y = canvas.height - this.height - 30;
        this.velocityY = 0;
        this.gravity = 0.8;
        this.jumpStrength = -18;
        this.isJumping = false;
        this.ground = canvas.height - this.height - 30;
    }

    jump() {
        if (!this.isJumping) {
            this.velocityY = this.jumpStrength;
            this.isJumping = true;
        }
    }

    update() {
        this.velocityY += this.gravity;
        this.y += this.velocityY;

        if (this.y > this.ground) {
            this.y = this.ground;
            this.velocityY = 0;
            this.isJumping = false;
        }
    }

    draw() {
        ctx.drawImage(dinoImg, this.x, this.y, this.width, this.height);
    }
}

// 障害物クラス
class Obstacle {
    constructor() {
        this.width = 60;
        this.height = 70;
        this.x = canvas.width;
        this.y = canvas.height - this.height - 30;
    }

    update() {
        this.x -= gameSpeed;
    }

    draw() {
        ctx.drawImage(obstacleImg, this.x, this.y, this.width, this.height);
    }
}

let dino = new Dino();
let bgX = 0;

function spawnObstacle() {
    if (gameActive && Math.random() < 0.02) {
        if (obstacles.length === 0 || 
            obstacles[obstacles.length - 1].x < canvas.width - 300) {
            obstacles.push(new Obstacle());
        }
    }
}

function checkCollision(dino, obstacle) {
    // 判定を少し甘くする（中心付近のみ）
    const padding = 15;
    return (
        dino.x + padding < obstacle.x + obstacle.width - padding &&
        dino.x + dino.width - padding > obstacle.x + padding &&
        dino.y + padding < obstacle.y + obstacle.height - padding &&
        dino.y + dino.height - padding > obstacle.y + padding
    );
}

function gameOver() {
    gameActive = false;
    cancelAnimationFrame(animationId);
    finalScoreElement.innerText = Math.floor(score);
    gameOverScreen.classList.remove('hidden');
}

function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 背景の描画（スクロール）
    bgX -= gameSpeed * 0.5;
    if (bgX <= -canvas.width) bgX = 0;
    ctx.drawImage(bgImg, bgX, 0, canvas.width, canvas.height);
    ctx.drawImage(bgImg, bgX + canvas.width, 0, canvas.width, canvas.height);

    dino.update();
    dino.draw();

    spawnObstacle();

    obstacles.forEach((obstacle, index) => {
        obstacle.update();
        obstacle.draw();

        if (checkCollision(dino, obstacle)) {
            gameOver();
        }

        if (obstacle.x + obstacle.width < 0) {
            obstacles.splice(index, 1);
        }
    });

    if (gameActive) {
        score += 0.1;
        gameSpeed += 0.001; // 徐々にスピードアップ
        scoreElement.innerText = Math.floor(score);
        animationId = requestAnimationFrame(update);
    }
}

function startGame() {
    gameActive = true;
    score = 0;
    gameSpeed = 5;
    obstacles = [];
    dino = new Dino();
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    update();
}

// イベントリスナー
startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (gameActive) {
            dino.jump();
        } else if (!startScreen.classList.contains('hidden')) {
            startGame();
        } else if (!gameOverScreen.classList.contains('hidden')) {
            startGame();
        }
    }
});

canvas.addEventListener('mousedown', () => {
    if (gameActive) {
        dino.jump();
    }
});

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameActive) {
        dino.jump();
    }
});
