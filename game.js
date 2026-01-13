// Game variables
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
let playerName = '';
let score = 0;
let level = 1;
let gameOver = false;

// DOM elements
const startScreen = document.getElementById('start-screen');
const endScreen = document.getElementById('end-screen');
const playerNameInput = document.getElementById('player-name');
const startGameButton = document.getElementById('start-game');
const restartGameButton = document.getElementById('restart-game');
const finalScore = document.getElementById('final-score');
const leaderboardListStart = document.getElementById('leaderboard-list-start');
const leaderboardListEnd = document.getElementById('leaderboard-list-end');

// Leaderboard data
let leaderboard = [];

// Game objects
const player = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    width: 50,
    height: 50,
    color: 'blue',
    speed: 5,
    dx: 0,
    dy: 0
};

const bullets = [];
const enemies = [];

// Event listeners
startGameButton.addEventListener('click', startGame);
restartGameButton.addEventListener('click', restartGame);
document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);


// Functions
function startGame() {
    playerName = playerNameInput.value;
    if (playerName.trim() === '') {
        alert('Please enter your name.');
        return;
    }
    startScreen.style.display = 'none';
    canvas.style.display = 'block';
    createEnemies();
    gameLoop();
}

function restartGame() {
    endScreen.style.display = 'none';
    startScreen.style.display = 'block';
    resetGame();
}

function resetGame() {
    score = 0;
    level = 1;
    gameOver = false;
    player.x = canvas.width / 2;
    player.y = canvas.height - 50;
    enemies.length = 0;
    bullets.length = 0;
    createEnemies();
}

function updateLeaderboard() {
    leaderboard.push({ name: playerName, score: score });
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 10); // Keep top 10 scores
    localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
    displayLeaderboard();
}

function displayLeaderboard() {
    leaderboardListStart.innerHTML = '';
    leaderboardListEnd.innerHTML = '';
    const storedLeaderboard = JSON.parse(localStorage.getItem('leaderboard'));
    if (storedLeaderboard) {
        leaderboard = storedLeaderboard;
    }
    for (const entry of leaderboard) {
        const li = document.createElement('li');
        li.textContent = `${entry.name}: ${entry.score}`;
        leaderboardListStart.appendChild(li.cloneNode(true));
        leaderboardListEnd.appendChild(li);
    }
}

function createEnemies() {
    if (level === 11) {
        // Boss level
        const boss = {
            x: canvas.width / 2 - 100,
            y: -200,
            width: 200,
            height: 200,
            color: 'purple',
            speed: 1,
            health: 100,
            maxHealth: 100
        };
        enemies.push(boss);
    } else {
        for (let i = 0; i < 5 + level; i++) {
            const enemy = {
                x: Math.random() * (canvas.width - 50),
                y: Math.random() * -canvas.height,
                width: 50,
                height: 50,
                color: getEnemyColor(level),
                speed: 2 + level * 0.5
            };
            enemies.push(enemy);
        }
    }
}

function getEnemyColor(level) {
    const colors = [
        '#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF',
        '#4B0082', '#8B00FF', '#FF00FF', '#FF1493', '#00FFFF'
    ];
    return colors[level - 1];
}

function keyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'd') {
        player.dx = player.speed;
    } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        player.dx = -player.speed;
    } else if (e.key === 'ArrowUp' || e.key === 'w') {
        player.dy = -player.speed;
    } else if (e.key === 'ArrowDown' || e.key === 's') {
        player.dy = player.speed;
    } else if (e.key === ' ') {
        shoot();
    }
}

function keyUp(e) {
    if (
        e.key === 'ArrowRight' ||
        e.key === 'd' ||
        e.key === 'ArrowLeft' ||
        e.key === 'a' ||
        e.key === 'ArrowUp' ||
        e.key === 'w' ||
        e.key === 'ArrowDown' ||
        e.key === 's'
    ) {
        player.dx = 0;
        player.dy = 0;
    }
}

function shoot() {
    const bullet = {
        x: player.x + player.width / 2 - 2.5,
        y: player.y,
        width: 5,
        height: 10,
        color: 'red',
        speed: 7
    };
    bullets.push(bullet);
}

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.fillStyle = enemy.color;
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    });
}

function drawBullets() {
    bullets.forEach(bullet => {
        ctx.fillStyle = bullet.color;
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

function movePlayer() {
    player.x += player.dx;
    player.y += player.dy;

    // Wall detection
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
    if (player.y < 0) {
        player.y = 0;
    }
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }
}

function moveEnemies() {
    enemies.forEach(enemy => {
        enemy.y += enemy.speed;
        if (enemy.y > canvas.height) {
            if (level === 11) {
                // Boss stays on screen
                enemy.y = -enemy.height;
            } else {
                enemy.y = Math.random() * -canvas.height;
                enemy.x = Math.random() * (canvas.width - 50);
            }
        }
        // Boss shooting
        if (level === 11 && Math.random() < 0.01) {
            const bullet = {
                x: enemy.x + enemy.width / 2 - 2.5,
                y: enemy.y + enemy.height,
                width: 5,
                height: 10,
                color: 'yellow',
                speed: -5
            };
            bullets.push(bullet);
        }
    });
}

function moveBullets() {
    bullets.forEach((bullet, index) => {
        bullet.y -= bullet.speed;
        if (bullet.y < 0 || bullet.y > canvas.height) {
            bullets.splice(index, 1);
        }
    });
}

function detectCollisions() {
    // Bullets and enemies
    bullets.forEach((bullet, bulletIndex) => {
        enemies.forEach((enemy, enemyIndex) => {
            if (
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
            ) {
                if (level === 11) {
                    enemy.health -= 10;
                    if (enemy.health <= 0) {
                        enemies.splice(enemyIndex, 1);
                        score += 1000;
                        alert('You win!');
                        gameOver = true;
                    }
                } else {
                    enemies.splice(enemyIndex, 1);
                    score += 10;
                }
                bullets.splice(bulletIndex, 1);
            }
        });
    });

    // Player and enemies
    enemies.forEach(enemy => {
        if (
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y
        ) {
            gameOver = true;
        }
    });

    // Player and enemy bullets
    bullets.forEach(bullet => {
        if (
            bullet.speed < 0 &&
            bullet.x < player.x + player.width &&
            bullet.x + bullet.width > player.x &&
            bullet.y < player.y + player.height &&
            bullet.y + bullet.height > player.y
        ) {
            gameOver = true;
        }
    });
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, 10, 30);
}

function drawLevel() {
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText(`Level: ${level > 10 ? 'Boss' : level}`, canvas.width - 100, 30);
}

function drawBossHealth() {
    if (level === 11 && enemies.length > 0) {
        const boss = enemies[0];
        ctx.fillStyle = 'red';
        ctx.fillRect(10, 50, (boss.health / boss.maxHealth) * (canvas.width - 20), 20);
        ctx.strokeStyle = 'white';
        ctx.strokeRect(10, 50, canvas.width - 20, 20);
    }
}

function gameLoop() {
    if (gameOver) {
        endScreen.style.display = 'block';
        canvas.style.display = 'none';
        finalScore.textContent = score;
        updateLeaderboard();
        return;
    }

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPlayer();
    drawEnemies();
    drawBullets();
    drawScore();
    drawLevel();
    drawBossHealth();

    movePlayer();
    moveEnemies();
    moveBullets();

    detectCollisions();

    // Level up
    if (enemies.length === 0 && level < 11) {
        level++;
        createEnemies();
    }


    // Request next frame
    requestAnimationFrame(gameLoop);
}


// Initialize leaderboard display
displayLeaderboard();
