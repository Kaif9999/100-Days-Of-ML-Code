// Game Configuration
const CONFIG = {
    canvas: {
        width: 800,
        height: 600
    },
    player: {
        width: 40,
        height: 40,
        speed: 5,
        lives: 3
    },
    bullet: {
        width: 4,
        height: 15,
        speed: 7,
        color: '#00ffff'
    },
    levels: [
        { 
            number: 1, 
            enemyCount: 5, 
            enemySpeed: 1, 
            enemyType: 'basic',
            enemyHealth: 1,
            scoreMultiplier: 1,
            description: 'Level 1: Basic Scouts'
        },
        { 
            number: 2, 
            enemyCount: 8, 
            enemySpeed: 1.5, 
            enemyType: 'fast',
            enemyHealth: 1,
            scoreMultiplier: 1.5,
            description: 'Level 2: Fast Interceptors'
        },
        { 
            number: 3, 
            enemyCount: 10, 
            enemySpeed: 1.2, 
            enemyType: 'tank',
            enemyHealth: 2,
            scoreMultiplier: 2,
            description: 'Level 3: Armored Tanks'
        },
        { 
            number: 4, 
            enemyCount: 12, 
            enemySpeed: 2, 
            enemyType: 'zigzag',
            enemyHealth: 1,
            scoreMultiplier: 2.5,
            description: 'Level 4: Zigzag Fighters'
        },
        { 
            number: 5, 
            enemyCount: 1, 
            enemySpeed: 1.5, 
            enemyType: 'boss',
            enemyHealth: 20,
            scoreMultiplier: 5,
            description: 'Level 5: BOSS - The Destroyer'
        },
        { 
            number: 6, 
            enemyCount: 15, 
            enemySpeed: 2.5, 
            enemyType: 'swarm',
            enemyHealth: 1,
            scoreMultiplier: 3,
            description: 'Level 6: Swarm Attack'
        },
        { 
            number: 7, 
            enemyCount: 10, 
            enemySpeed: 1.8, 
            enemyType: 'heavy',
            enemyHealth: 3,
            scoreMultiplier: 3.5,
            description: 'Level 7: Heavy Cruisers'
        },
        { 
            number: 8, 
            enemyCount: 14, 
            enemySpeed: 2.2, 
            enemyType: 'elite',
            enemyHealth: 2,
            scoreMultiplier: 4,
            description: 'Level 8: Elite Squadron'
        },
        { 
            number: 9, 
            enemyCount: 18, 
            enemySpeed: 2.8, 
            enemyType: 'chaos',
            enemyHealth: 2,
            scoreMultiplier: 4.5,
            description: 'Level 9: Chaos Fleet'
        },
        { 
            number: 10, 
            enemyCount: 1, 
            enemySpeed: 2, 
            enemyType: 'finalboss',
            enemyHealth: 50,
            scoreMultiplier: 10,
            description: 'Level 10: FINAL BOSS - The Annihilator'
        }
    ]
};

// Game State
let gameState = {
    screen: 'start',
    playerName: '',
    currentLevel: 0,
    score: 0,
    lives: CONFIG.player.lives,
    player: null,
    enemies: [],
    bullets: [],
    keys: {},
    animationId: null,
    levelStartTime: 0,
    stars: []
};

// DOM Elements
const screens = {
    start: document.getElementById('start-screen'),
    leaderboard: document.getElementById('leaderboard-screen'),
    game: document.getElementById('game-screen'),
    gameover: document.getElementById('gameover-screen'),
    victory: document.getElementById('victory-screen')
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.canvas.width;
canvas.height = CONFIG.canvas.height;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    createStarfield();
});

function initEventListeners() {
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('view-leaderboard-btn').addEventListener('click', () => showScreen('leaderboard'));
    document.getElementById('back-to-menu-btn').addEventListener('click', () => showScreen('start'));
    document.getElementById('restart-btn').addEventListener('click', startGame);
    document.getElementById('play-again-btn').addEventListener('click', startGame);
    document.getElementById('view-leaderboard-gameover-btn').addEventListener('click', () => showScreen('leaderboard'));
    document.getElementById('view-leaderboard-victory-btn').addEventListener('click', () => showScreen('leaderboard'));
    
    document.addEventListener('keydown', (e) => {
        gameState.keys[e.key] = true;
        if (e.key === ' ' && gameState.screen === 'game') {
            e.preventDefault();
            shootBullet();
        }
    });
    
    document.addEventListener('keyup', (e) => {
        gameState.keys[e.key] = false;
    });
}

function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
    gameState.screen = screenName;
    
    if (screenName === 'leaderboard') {
        displayLeaderboard();
    }
}

function startGame() {
    const nameInput = document.getElementById('player-name');
    const playerName = nameInput.value.trim();
    
    if (!playerName) {
        alert('Please enter your name!');
        return;
    }
    
    gameState.playerName = playerName;
    gameState.currentLevel = 0;
    gameState.score = 0;
    gameState.lives = CONFIG.player.lives;
    
    document.getElementById('hud-player-name').textContent = playerName;
    
    showScreen('game');
    initLevel();
    gameLoop();
}

function initLevel() {
    const level = CONFIG.levels[gameState.currentLevel];
    
    gameState.player = {
        x: CONFIG.canvas.width / 2 - CONFIG.player.width / 2,
        y: CONFIG.canvas.height - 80,
        width: CONFIG.player.width,
        height: CONFIG.player.height
    };
    
    gameState.enemies = [];
    gameState.bullets = [];
    gameState.levelStartTime = Date.now();
    
    createEnemies(level);
    updateHUD();
    showLevelInfo(level.description);
}

function createEnemies(level) {
    const { enemyCount, enemySpeed, enemyType, enemyHealth } = level;
    
    if (enemyType === 'boss' || enemyType === 'finalboss') {
        const bossSize = enemyType === 'finalboss' ? 100 : 80;
        gameState.enemies.push({
            x: CONFIG.canvas.width / 2 - bossSize / 2,
            y: 50,
            width: bossSize,
            height: bossSize,
            speed: enemySpeed,
            type: enemyType,
            health: enemyHealth,
            maxHealth: enemyHealth,
            direction: 1,
            shootTimer: 0
        });
    } else {
        for (let i = 0; i < enemyCount; i++) {
            const enemyWidth = 30;
            const enemyHeight = 30;
            const spacing = CONFIG.canvas.width / (enemyCount + 1);
            
            gameState.enemies.push({
                x: spacing * (i + 1) - enemyWidth / 2,
                y: 50 + Math.random() * 100,
                width: enemyWidth,
                height: enemyHeight,
                speed: enemySpeed,
                type: enemyType,
                health: enemyHealth,
                maxHealth: enemyHealth,
                direction: Math.random() > 0.5 ? 1 : -1,
                angle: Math.random() * Math.PI * 2
            });
        }
    }
}

function createStarfield() {
    for (let i = 0; i < 100; i++) {
        gameState.stars.push({
            x: Math.random() * CONFIG.canvas.width,
            y: Math.random() * CONFIG.canvas.height,
            size: Math.random() * 2,
            speed: Math.random() * 0.5 + 0.2
        });
    }
}

function updateStarfield() {
    gameState.stars.forEach(star => {
        star.y += star.speed;
        if (star.y > CONFIG.canvas.height) {
            star.y = 0;
            star.x = Math.random() * CONFIG.canvas.width;
        }
    });
}

function drawStarfield() {
    ctx.fillStyle = '#ffffff';
    gameState.stars.forEach(star => {
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });
}

function gameLoop() {
    if (gameState.screen !== 'game') return;
    
    update();
    draw();
    
    gameState.animationId = requestAnimationFrame(gameLoop);
}

function update() {
    updatePlayer();
    updateEnemies();
    updateBullets();
    checkCollisions();
    updateStarfield();
    
    if (gameState.enemies.length === 0) {
        nextLevel();
    }
}

function updatePlayer() {
    const player = gameState.player;
    
    if (gameState.keys['ArrowLeft'] || gameState.keys['a']) {
        player.x = Math.max(0, player.x - CONFIG.player.speed);
    }
    if (gameState.keys['ArrowRight'] || gameState.keys['d']) {
        player.x = Math.min(CONFIG.canvas.width - player.width, player.x + CONFIG.player.speed);
    }
    if (gameState.keys['ArrowUp'] || gameState.keys['w']) {
        player.y = Math.max(CONFIG.canvas.height / 2, player.y - CONFIG.player.speed);
    }
    if (gameState.keys['ArrowDown'] || gameState.keys['s']) {
        player.y = Math.min(CONFIG.canvas.height - player.height, player.y + CONFIG.player.speed);
    }
}

function updateEnemies() {
    const level = CONFIG.levels[gameState.currentLevel];
    
    gameState.enemies.forEach(enemy => {
        switch (enemy.type) {
            case 'basic':
                enemy.y += enemy.speed * 0.3;
                enemy.x += Math.sin(Date.now() / 1000) * 0.5;
                break;
                
            case 'fast':
                enemy.y += enemy.speed * 0.5;
                enemy.x += enemy.direction * enemy.speed;
                if (enemy.x <= 0 || enemy.x >= CONFIG.canvas.width - enemy.width) {
                    enemy.direction *= -1;
                }
                break;
                
            case 'tank':
                enemy.y += enemy.speed * 0.2;
                break;
                
            case 'zigzag':
                enemy.y += enemy.speed * 0.4;
                enemy.x += Math.sin(enemy.y / 20) * 3;
                break;
                
            case 'swarm':
                enemy.angle += 0.05;
                enemy.x += Math.cos(enemy.angle) * 2;
                enemy.y += enemy.speed * 0.3;
                break;
                
            case 'heavy':
                enemy.y += enemy.speed * 0.25;
                enemy.x += enemy.direction * 0.5;
                if (enemy.x <= 0 || enemy.x >= CONFIG.canvas.width - enemy.width) {
                    enemy.direction *= -1;
                }
                break;
                
            case 'elite':
                enemy.y += Math.sin(Date.now() / 500) * 0.5;
                enemy.x += enemy.direction * enemy.speed;
                if (enemy.x <= 0 || enemy.x >= CONFIG.canvas.width - enemy.width) {
                    enemy.direction *= -1;
                }
                break;
                
            case 'chaos':
                enemy.angle += 0.08;
                enemy.x += Math.cos(enemy.angle) * 3;
                enemy.y += Math.sin(enemy.angle) * 2 + 0.5;
                break;
                
            case 'boss':
            case 'finalboss':
                enemy.x += enemy.direction * enemy.speed;
                if (enemy.x <= 0 || enemy.x >= CONFIG.canvas.width - enemy.width) {
                    enemy.direction *= -1;
                }
                enemy.shootTimer++;
                if (enemy.shootTimer > 60) {
                    enemyShoot(enemy);
                    enemy.shootTimer = 0;
                }
                break;
        }
        
        if (enemy.y > CONFIG.canvas.height) {
            enemy.y = -enemy.height;
            enemy.x = Math.random() * (CONFIG.canvas.width - enemy.width);
        }
    });
}

function enemyShoot(enemy) {
    const bullet = {
        x: enemy.x + enemy.width / 2 - 3,
        y: enemy.y + enemy.height,
        width: 6,
        height: 12,
        speed: 4,
        isEnemy: true
    };
    gameState.bullets.push(bullet);
}

function updateBullets() {
    gameState.bullets = gameState.bullets.filter(bullet => {
        if (bullet.isEnemy) {
            bullet.y += bullet.speed;
            return bullet.y < CONFIG.canvas.height;
        } else {
            bullet.y -= bullet.speed;
            return bullet.y > 0;
        }
    });
}

function shootBullet() {
    const player = gameState.player;
    const bullet = {
        x: player.x + player.width / 2 - CONFIG.bullet.width / 2,
        y: player.y,
        width: CONFIG.bullet.width,
        height: CONFIG.bullet.height,
        speed: CONFIG.bullet.speed,
        isEnemy: false
    };
    gameState.bullets.push(bullet);
}

function checkCollisions() {
    gameState.bullets.forEach((bullet, bulletIndex) => {
        if (bullet.isEnemy) {
            if (checkCollision(bullet, gameState.player)) {
                gameState.bullets.splice(bulletIndex, 1);
                loseLife();
            }
        } else {
            gameState.enemies.forEach((enemy, enemyIndex) => {
                if (checkCollision(bullet, enemy)) {
                    gameState.bullets.splice(bulletIndex, 1);
                    enemy.health--;
                    
                    if (enemy.health <= 0) {
                        const level = CONFIG.levels[gameState.currentLevel];
                        gameState.score += Math.floor(100 * level.scoreMultiplier);
                        gameState.enemies.splice(enemyIndex, 1);
                        updateHUD();
                    }
                }
            });
        }
    });
    
    gameState.enemies.forEach(enemy => {
        if (checkCollision(enemy, gameState.player)) {
            loseLife();
            const index = gameState.enemies.indexOf(enemy);
            if (index > -1) {
                gameState.enemies.splice(index, 1);
            }
        }
    });
}

function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

function loseLife() {
    gameState.lives--;
    updateHUD();
    
    if (gameState.lives <= 0) {
        gameOver();
    }
}

function draw() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
    
    drawStarfield();
    drawPlayer();
    drawEnemies();
    drawBullets();
}

function drawPlayer() {
    const player = gameState.player;
    
    ctx.fillStyle = '#00ff00';
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.closePath();
    ctx.fill();
    
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.stroke();
}

function drawEnemies() {
    gameState.enemies.forEach(enemy => {
        switch (enemy.type) {
            case 'basic':
                ctx.fillStyle = '#ff0000';
                ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
                ctx.strokeStyle = '#ff6666';
                ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
                break;
                
            case 'fast':
                ctx.fillStyle = '#ffff00';
                ctx.beginPath();
                ctx.moveTo(enemy.x + enemy.width / 2, enemy.y + enemy.height);
                ctx.lineTo(enemy.x, enemy.y);
                ctx.lineTo(enemy.x + enemy.width, enemy.y);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#ffff88';
                ctx.stroke();
                break;
                
            case 'tank':
                ctx.fillStyle = '#888888';
                ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
                ctx.fillStyle = '#666666';
                ctx.fillRect(enemy.x + 5, enemy.y + 5, enemy.width - 10, enemy.height - 10);
                drawHealthBar(enemy);
                break;
                
            case 'zigzag':
                ctx.fillStyle = '#ff00ff';
                ctx.beginPath();
                ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#ff88ff';
                ctx.stroke();
                break;
                
            case 'swarm':
                ctx.fillStyle = '#00ffff';
                ctx.beginPath();
                ctx.moveTo(enemy.x + enemy.width / 2, enemy.y);
                ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height / 2);
                ctx.lineTo(enemy.x + enemy.width / 2, enemy.y + enemy.height);
                ctx.lineTo(enemy.x, enemy.y + enemy.height / 2);
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'heavy':
                ctx.fillStyle = '#4444ff';
                ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
                ctx.fillStyle = '#6666ff';
                ctx.fillRect(enemy.x + 3, enemy.y + 3, enemy.width - 6, enemy.height - 6);
                drawHealthBar(enemy);
                break;
                
            case 'elite':
                ctx.fillStyle = '#ff8800';
                ctx.beginPath();
                ctx.moveTo(enemy.x + enemy.width / 2, enemy.y);
                ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height / 3);
                ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height);
                ctx.lineTo(enemy.x, enemy.y + enemy.height);
                ctx.lineTo(enemy.x, enemy.y + enemy.height / 3);
                ctx.closePath();
                ctx.fill();
                drawHealthBar(enemy);
                break;
                
            case 'chaos':
                ctx.save();
                ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                ctx.rotate(enemy.angle);
                ctx.fillStyle = '#ff0088';
                ctx.fillRect(-enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);
                ctx.strokeStyle = '#ff44aa';
                ctx.strokeRect(-enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);
                ctx.restore();
                drawHealthBar(enemy);
                break;
                
            case 'boss':
                ctx.fillStyle = '#ff0000';
                ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
                ctx.fillStyle = '#880000';
                ctx.fillRect(enemy.x + 10, enemy.y + 10, enemy.width - 20, enemy.height - 20);
                ctx.fillStyle = '#ff0000';
                ctx.font = 'bold 16px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('BOSS', enemy.x + enemy.width / 2, enemy.y + enemy.height / 2 + 5);
                drawHealthBar(enemy);
                break;
                
            case 'finalboss':
                ctx.fillStyle = '#8800ff';
                ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
                ctx.fillStyle = '#4400aa';
                ctx.fillRect(enemy.x + 15, enemy.y + 15, enemy.width - 30, enemy.height - 30);
                ctx.fillStyle = '#ff00ff';
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('FINAL', enemy.x + enemy.width / 2, enemy.y + enemy.height / 2 - 5);
                ctx.fillText('BOSS', enemy.x + enemy.width / 2, enemy.y + enemy.height / 2 + 15);
                drawHealthBar(enemy);
                break;
        }
    });
}

function drawHealthBar(enemy) {
    if (enemy.maxHealth > 1) {
        const barWidth = enemy.width;
        const barHeight = 5;
        const healthPercent = enemy.health / enemy.maxHealth;
        
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(enemy.x, enemy.y - 10, barWidth, barHeight);
        
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(enemy.x, enemy.y - 10, barWidth * healthPercent, barHeight);
        
        ctx.strokeStyle = '#ffffff';
        ctx.strokeRect(enemy.x, enemy.y - 10, barWidth, barHeight);
    }
}

function drawBullets() {
    gameState.bullets.forEach(bullet => {
        if (bullet.isEnemy) {
            ctx.fillStyle = '#ff0000';
        } else {
            ctx.fillStyle = CONFIG.bullet.color;
        }
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

function updateHUD() {
    document.getElementById('hud-level').textContent = gameState.currentLevel + 1;
    document.getElementById('hud-score').textContent = gameState.score;
    document.getElementById('hud-lives').textContent = gameState.lives;
}

function showLevelInfo(text) {
    const levelInfo = document.getElementById('level-info');
    levelInfo.textContent = text;
    levelInfo.style.opacity = '1';
    
    setTimeout(() => {
        levelInfo.style.opacity = '0';
    }, 3000);
}

function nextLevel() {
    gameState.currentLevel++;
    
    if (gameState.currentLevel >= CONFIG.levels.length) {
        victory();
    } else {
        gameState.score += 500;
        updateHUD();
        initLevel();
    }
}

function gameOver() {
    cancelAnimationFrame(gameState.animationId);
    saveScore();
    
    document.getElementById('final-player-name').textContent = gameState.playerName;
    document.getElementById('final-score').textContent = gameState.score;
    document.getElementById('final-level').textContent = gameState.currentLevel + 1;
    
    showScreen('gameover');
}

function victory() {
    cancelAnimationFrame(gameState.animationId);
    gameState.score += 5000;
    saveScore();
    
    document.getElementById('victory-player-name').textContent = gameState.playerName;
    document.getElementById('victory-score').textContent = gameState.score;
    
    showScreen('victory');
}

function saveScore() {
    const scores = getLeaderboard();
    scores.push({
        name: gameState.playerName,
        score: gameState.score,
        level: gameState.currentLevel + 1,
        date: new Date().toISOString()
    });
    
    scores.sort((a, b) => b.score - a.score);
    
    const topScores = scores.slice(0, 10);
    localStorage.setItem('spaceDefenderLeaderboard', JSON.stringify(topScores));
}

function getLeaderboard() {
    const data = localStorage.getItem('spaceDefenderLeaderboard');
    return data ? JSON.parse(data) : [];
}

function displayLeaderboard() {
    const scores = getLeaderboard();
    const leaderboardList = document.getElementById('leaderboard-list');
    
    if (scores.length === 0) {
        leaderboardList.innerHTML = '<div class="no-scores">No scores yet. Be the first to play!</div>';
        return;
    }
    
    leaderboardList.innerHTML = scores.map((entry, index) => {
        const rankClass = index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : '';
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
        
        return `
            <div class="leaderboard-entry ${rankClass}">
                <span class="rank">${medal} #${index + 1}</span>
                <span class="player-name">${entry.name}</span>
                <span class="score">${entry.score} pts</span>
            </div>
        `;
    }).join('');
}
