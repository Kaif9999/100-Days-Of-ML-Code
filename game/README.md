# 🚀 Space Defender - 10 Levels Challenge

A browser-based space shooter game with 10 challenging levels, unique enemy types, boss battles, and a global leaderboard system.

## 🎮 Game Features

### Levels
- **10 Progressive Levels** with increasing difficulty
- **Level 1**: Basic Scouts - Simple enemies to warm up
- **Level 2**: Fast Interceptors - Quick-moving enemies
- **Level 3**: Armored Tanks - Enemies with 2 health points
- **Level 4**: Zigzag Fighters - Enemies with unpredictable movement
- **Level 5**: BOSS LEVEL - The Destroyer (20 HP)
- **Level 6**: Swarm Attack - Large number of enemies
- **Level 7**: Heavy Cruisers - Tough enemies with 3 HP
- **Level 8**: Elite Squadron - Fast and armored enemies
- **Level 9**: Chaos Fleet - Chaotic movement patterns
- **Level 10**: FINAL BOSS - The Annihilator (50 HP)

### Enemy Types
Each level features unique enemy designs with different:
- **Visual appearance** (colors, shapes, animations)
- **Movement patterns** (straight, zigzag, circular, chaotic)
- **Health points** (1-50 HP)
- **Speed variations**
- **Boss enemies** that shoot back at the player

### Gameplay Features
- **Player Controls**: 
  - Arrow keys or WASD to move
  - Spacebar to shoot
- **Lives System**: Start with 3 lives
- **Score System**: Points based on level difficulty multipliers
- **Leaderboard**: Persistent storage of top 10 scores
- **Player Names**: Enter your name to compete on the leaderboard

### Leaderboard System
- Stores top 10 scores using browser localStorage
- Displays player name, score, and ranking
- Medal system (🥇🥈🥉) for top 3 players
- Accessible from start screen and after game completion
- Persistent across browser sessions

## 🚀 How to Play

1. Open `index.html` in a web browser
2. Enter your name
3. Click "START GAME"
4. Use arrow keys or WASD to move your ship
5. Press SPACEBAR to shoot
6. Destroy all enemies to advance to the next level
7. Defeat the bosses on levels 5 and 10
8. Try to get the highest score!

## 📁 File Structure

```
game/
├── index.html      # Main HTML structure
├── style.css       # Game styling and animations
├── game.js         # Game logic and mechanics
└── README.md       # This file
```

## 🎯 Game Mechanics

### Scoring
- Base points per enemy: 100
- Multiplied by level difficulty (1x to 10x)
- Bonus 500 points for completing each level
- Bonus 5000 points for completing all 10 levels

### Enemy Behaviors
- **Basic**: Slow vertical movement with slight horizontal drift
- **Fast**: Quick horizontal movement with direction changes
- **Tank**: Slow but durable with 2 HP
- **Zigzag**: Sine wave movement pattern
- **Boss**: Large enemy with 20 HP that shoots projectiles
- **Swarm**: Circular movement patterns
- **Heavy**: Slow, durable (3 HP) with horizontal movement
- **Elite**: Fast with 2 HP and complex movement
- **Chaos**: Unpredictable circular patterns with 2 HP
- **Final Boss**: Massive enemy with 50 HP and projectile attacks

### Boss Mechanics
- Levels 5 and 10 feature boss enemies
- Bosses have health bars displayed above them
- Bosses shoot projectiles at the player
- Defeating bosses grants high score bonuses

## 🛠️ Technical Details

- **Pure JavaScript** - No external libraries required
- **HTML5 Canvas** - For game rendering
- **LocalStorage API** - For leaderboard persistence
- **Responsive Design** - Works on different screen sizes
- **60 FPS** - Smooth animation using requestAnimationFrame

## 🎨 Visual Design

- Neon-themed UI with cyan and magenta colors
- Animated starfield background
- Glowing text effects
- Unique visual design for each enemy type
- Health bars for enemies with multiple HP
- Smooth animations and transitions

## 🏆 Leaderboard

The leaderboard tracks:
- Player name
- Final score
- Level reached
- Date of play

Top 10 scores are saved and displayed with special highlighting for the top 3 positions.

## 📱 Browser Compatibility

Works on all modern browsers that support:
- HTML5 Canvas
- ES6 JavaScript
- LocalStorage API

Tested on:
- Chrome
- Firefox
- Safari
- Edge

## 🎮 Tips for High Scores

1. Keep moving to avoid enemy collisions
2. Focus on boss weak points (shoot continuously)
3. Complete levels quickly for time bonuses
4. Don't lose lives - each life is valuable
5. Master the movement patterns of each enemy type
6. Stay near the bottom for better reaction time
7. Use the full width of the screen to dodge

## 🔧 Customization

You can easily modify the game by editing `game.js`:
- Adjust `CONFIG` object for game parameters
- Modify enemy behaviors in `updateEnemies()`
- Change visual styles in `drawEnemies()`
- Add new enemy types by extending the switch cases
- Adjust difficulty by modifying level configurations

Enjoy the game and aim for the top of the leaderboard! 🚀
