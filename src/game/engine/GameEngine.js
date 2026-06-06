import {
  CANVAS_WIDTH, CANVAS_HEIGHT,
  ENEMY_ROWS, ENEMY_COLS, ENEMY_WIDTH, ENEMY_HEIGHT,
  ENEMY_H_GAP, ENEMY_V_GAP, ENEMY_START_X, ENEMY_START_Y,
  NUM_SHIELDS, SHIELD_Y, SHIELD_COLS, SHIELD_ROWS, SHIELD_BLOCK_SIZE,
  INITIAL_LIVES,
} from '../constants.js';
import { InputHandler } from './InputHandler.js';
import { CollisionDetector } from './CollisionDetector.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Shield } from '../entities/Shield.js';
import { Explosion } from '../entities/Explosion.js';

/**
 * GameEngine – główna pętla gry.
 * Zarządza stanem, aktualizacją i rysowaniem wszystkich obiektów.
 */
export class GameEngine {
  #canvas;
  #ctx;
  #config;
  #input;
  #audioLoader;
  #animFrameId = null;
  #lastTime = 0;

  // Encje
  #player;
  #enemies = [];
  #playerBullets = [];
  #enemyBullets = [];
  #shields = [];
  #explosions = [];

  // Ruch floty
  #fleetDir = 1; // 1=prawo, -1=lewo
  #fleetSpeed;
  #fleetDropY = 0;
  #fleetMoveTimer = 0;
  #fleetMoveInterval = 800; // ms między krokami

  // Strzelanie wrogów
  #enemyShootTimer = 0;

  // Tło (gwiazdy)
  #stars = [];
  #scrollOffset = 0;

  // Stan gry
  #score = 0;
  #lives = INITIAL_LIVES;
  #wave = 1;
  #gameOver = false;
  #victory = false;
  #playerDead = false;
  #respawnTimer = 0;

  // Callback do React
  #onStateChange;
  #onGameOver;

  constructor(canvas, config, audioLoader, onStateChange, onGameOver) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext('2d');
    this.#config = config;
    this.#audioLoader = audioLoader;
    this.#input = new InputHandler();
    this.#onStateChange = onStateChange;
    this.#onGameOver = onGameOver;
    this.#fleetSpeed = config.enemySpeed;

    this.#initStars();
    this.#initEnemies();
    this.#initShields();
    this.#initPlayer();
  }

  // ─── Inicjalizacja ─────────────────────────────────────────────────────────

  #initStars() {
    for (let i = 0; i < 140; i++) {
      this.#stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() < 0.15 ? 2 : 1, // większość to 1px
        speed: 0.15 + Math.random() * 0.5,
        brightness: Math.random(),
        hue: 140 + Math.random() * 30, // phosphor green
      });
    }
  }

  #initPlayer() {
    this.#player = new Player(CANVAS_WIDTH, CANVAS_HEIGHT, this.#config);
  }

  #initEnemies() {
    this.#enemies = [];
    const speedMult = 1 + (this.#wave - 1) * 0.15;
    this.#fleetSpeed = this.#config.enemySpeed * speedMult;
    this.#fleetMoveInterval = Math.max(200, 800 - (this.#wave - 1) * 80);
    this.#fleetDir = 1;
    this.#fleetDropY = 0;

    for (let row = 0; row < ENEMY_ROWS; row++) {
      for (let col = 0; col < ENEMY_COLS; col++) {
        const x = ENEMY_START_X + col * (ENEMY_WIDTH + ENEMY_H_GAP);
        const y = ENEMY_START_Y + row * (ENEMY_HEIGHT + ENEMY_V_GAP);
        this.#enemies.push(new Enemy(x, y, row, col, CANVAS_WIDTH));
      }
    }
  }

  #initShields() {
    this.#shields = [];
    const shieldWidth = SHIELD_COLS * SHIELD_BLOCK_SIZE;
    const totalWidth = NUM_SHIELDS * shieldWidth + (NUM_SHIELDS - 1) * 40;
    const startX = (CANVAS_WIDTH - totalWidth) / 2;

    for (let i = 0; i < NUM_SHIELDS; i++) {
      const x = startX + i * (shieldWidth + 40);
      this.#shields.push(new Shield(x, SHIELD_Y));
    }
  }

  // ─── Start / Stop ───────────────────────────────────────────────────────────

  start() {
    this.#audioLoader?.playMusic('music');
    this.#animFrameId = requestAnimationFrame((t) => this.#gameLoop(t));
  }

  stop() {
    if (this.#animFrameId) {
      cancelAnimationFrame(this.#animFrameId);
      this.#animFrameId = null;
    }
    this.#audioLoader?.stopMusic();
  }

  // ─── Główna pętla ──────────────────────────────────────────────────────────

  #gameLoop(timestamp) {
    const deltaTime = Math.min(timestamp - this.#lastTime, 50);
    this.#lastTime = timestamp;

    this.#update(deltaTime);
    this.#render();
    this.#input.clearFrameState();

    this.#animFrameId = requestAnimationFrame((t) => this.#gameLoop(t));
  }

  // ─── Update ────────────────────────────────────────────────────────────────

  #update(deltaTime) {
    if (this.#gameOver || this.#victory) return;

    this.#scrollBackground(deltaTime);
    this.#updateExplosions();

    if (this.#playerDead) {
      this.#respawnTimer -= deltaTime;
      if (this.#respawnTimer <= 0) {
        this.#playerDead = false;
        this.#initPlayer();
      }
      return;
    }

    this.#updatePlayer(deltaTime);
    this.#updateFleet(deltaTime);
    this.#updateEnemyShooting(deltaTime);
    this.#updateBullets();
    this.#checkCollisions();
    this.#checkWinCondition();
  }

  #scrollBackground(deltaTime) {
    this.#scrollOffset = (this.#scrollOffset + 0.3) % CANVAS_HEIGHT;
    for (const star of this.#stars) {
      star.y += star.speed;
      star.brightness = 0.4 + Math.abs(Math.sin(Date.now() * 0.001 + star.x)) * 0.6;
      if (star.y > CANVAS_HEIGHT) {
        star.y = -2;
        star.x = Math.random() * CANVAS_WIDTH;
      }
    }
  }

  #updatePlayer(deltaTime) {
    this.#player.update(this.#input, deltaTime);

    if (this.#input.isDown('Space') || this.#input.isDown('KeyZ')) {
      const bullet = this.#player.shoot();
      if (bullet) {
        this.#playerBullets.push(bullet);
        this.#audioLoader?.play('shoot');
      }
    }
  }

  #updateFleet(deltaTime) {
    this.#fleetMoveTimer += deltaTime;
    if (this.#fleetMoveTimer < this.#fleetMoveInterval) {
      // Animacja wrogów
      for (const e of this.#enemies) if (e.active) e.update(deltaTime);
      return;
    }
    this.#fleetMoveTimer = 0;

    const activeEnemies = this.#enemies.filter(e => e.active);
    if (activeEnemies.length === 0) return;

    const step = this.#fleetSpeed * 12;
    let needDrop = false;

    // Sprawdź granice
    for (const e of activeEnemies) {
      if (
        (this.#fleetDir > 0 && e.x + Enemy.WIDTH + step > CANVAS_WIDTH - 10) ||
        (this.#fleetDir < 0 && e.x - step < 10)
      ) {
        needDrop = true;
        break;
      }
    }

    if (needDrop) {
      this.#fleetDir *= -1;
      for (const e of activeEnemies) {
        e.move(0, 20);
      }
      // Sprawdź czy wrogowie dotarli do linii gracza
      for (const e of activeEnemies) {
        if (e.y + Enemy.HEIGHT > CANVAS_HEIGHT - 100) {
          this.#triggerGameOver(false);
          return;
        }
      }
    } else {
      for (const e of activeEnemies) {
        e.move(this.#fleetDir * step, 0);
        e.update(deltaTime);
      }
    }
  }

  #updateEnemyShooting(deltaTime) {
    this.#enemyShootTimer += deltaTime;
    if (this.#enemyShootTimer < this.#config.shootInterval) return;
    this.#enemyShootTimer = 0;

    const activeEnemies = this.#enemies.filter(e => e.active);
    if (activeEnemies.length === 0) return;

    // Wystrzel z dolnych wrogów per kolumna
    const bulletsToShoot = Math.min(this.#config.maxEnemyBullets, activeEnemies.length);
    const shooters = [...activeEnemies].sort(() => Math.random() - 0.5).slice(0, bulletsToShoot);

    for (const shooter of shooters) {
      if (this.#enemyBullets.length < 20) {
        this.#enemyBullets.push(shooter.shoot(this.#config.enemyBulletSpeed));
      }
    }
  }

  #updateBullets() {
    // Pociski gracza
    this.#playerBullets = this.#playerBullets.filter(b => {
      b.update();
      return b.active && !b.isOutOfBounds(CANVAS_HEIGHT);
    });

    // Pociski wrogów
    this.#enemyBullets = this.#enemyBullets.filter(b => {
      b.update();
      return b.active && !b.isOutOfBounds(CANVAS_HEIGHT);
    });
  }

  #updateExplosions() {
    this.#explosions = this.#explosions.filter(e => {
      e.update();
      return !e.isDone;
    });
  }

  // ─── Kolizje ───────────────────────────────────────────────────────────────

  #checkCollisions() {
    // Pociski gracza vs wrogowie
    for (const bullet of this.#playerBullets) {
      if (!bullet.active) continue;
      const hit = CollisionDetector.bulletVsTargets(bullet, this.#enemies.filter(e => e.active));
      if (hit) {
        bullet.active = false;
        hit.target.active = false;
        this.#score += hit.target.scoreValue;
        this.#explosions.push(new Explosion(
          hit.target.x + Enemy.WIDTH / 2,
          hit.target.y + Enemy.HEIGHT / 2,
          'enemy'
        ));
        this.#audioLoader?.play('enemyExplode');
        this.#onStateChange?.({ score: this.#score, lives: this.#lives });
        this.#fleetMoveInterval = Math.max(100, this.#fleetMoveInterval - 5);
        continue;
      }

      // Pociski gracza vs osłony
      for (const shield of this.#shields) {
        if (shield.checkBulletCollision(bullet)) {
          bullet.active = false;
          this.#audioLoader?.play('shieldHit');
          break;
        }
      }
    }

    // Pociski wrogów vs gracz
    if (!this.#player.isInvincible) {
      for (const bullet of this.#enemyBullets) {
        if (!bullet.active) continue;
        if (CollisionDetector.checkAABB(bullet.bounds, this.#player.bounds)) {
          bullet.active = false;
          this.#onPlayerHit();
          break;
        }
      }
    }

    // Pociski wrogów vs osłony
    for (const bullet of this.#enemyBullets) {
      if (!bullet.active) continue;
      for (const shield of this.#shields) {
        if (shield.checkBulletCollision(bullet)) {
          bullet.active = false;
          this.#audioLoader?.play('shieldHit');
          break;
        }
      }
    }
  }

  #onPlayerHit() {
    this.#lives--;
    this.#explosions.push(new Explosion(
      this.#player.x + 28,
      this.#player.y + 22,
      'player'
    ));
    this.#audioLoader?.play('playerExplode');
    this.#onStateChange?.({ score: this.#score, lives: this.#lives });

    if (this.#lives <= 0) {
      this.#triggerGameOver(false);
    } else {
      this.#playerDead = true;
      this.#respawnTimer = 2000;
    }
  }

  #checkWinCondition() {
    const aliveEnemies = this.#enemies.filter(e => e.active);
    if (aliveEnemies.length === 0) {
      this.#wave++;
      setTimeout(() => {
        this.#playerBullets = [];
        this.#enemyBullets = [];
        this.#initEnemies();
        this.#initShields();
      }, 1500);
    }
  }

  #triggerGameOver(isVictory) {
    this.#gameOver = true;
    this.#victory = isVictory;
    this.stop();
    setTimeout(() => {
      this.#onGameOver?.({ score: this.#score, victory: isVictory, wave: this.#wave });
    }, 1500);
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  #render() {
    const ctx = this.#ctx;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.#renderBackground(ctx);
    this.#renderShields(ctx);
    this.#renderEnemies(ctx);

    if (!this.#playerDead) {
      this.#player.render(ctx);
    }

    for (const b of this.#playerBullets) b.render(ctx);
    for (const b of this.#enemyBullets) b.render(ctx);
    for (const e of this.#explosions) e.render(ctx);

    this.#renderGroundLine(ctx);
  }

  #renderBackground(ctx) {
    // Tło – terminal black-green
    ctx.fillStyle = '#000507';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtelna siatka radaru
    ctx.strokeStyle = 'rgba(0, 255, 157, 0.04)';
    ctx.lineWidth = 1;
    const gridW = 40;
    for (let x = 0; x < CANVAS_WIDTH; x += gridW) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT); ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += gridW) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y); ctx.stroke();
    }

    // Phosphor gwiazdy (kwadratowe piksele)
    for (const star of this.#stars) {
      const flicker = 0.3 + Math.abs(Math.sin(Date.now() * 0.001 + star.x * 0.02)) * 0.7 * star.brightness;
      ctx.globalAlpha = flicker;
      ctx.fillStyle = `hsl(${star.hue}, 100%, 70%)`;
      ctx.fillRect(Math.round(star.x), Math.round(star.y), star.size, star.size);
    }
    ctx.globalAlpha = 1;

    // Linia horyzontu – glow
    const gz = ctx.createLinearGradient(0, CANVAS_HEIGHT * 0.7 - 20, 0, CANVAS_HEIGHT * 0.7 + 20);
    gz.addColorStop(0, 'transparent');
    gz.addColorStop(0.5, 'rgba(0, 255, 157, 0.06)');
    gz.addColorStop(1, 'transparent');
    ctx.fillStyle = gz;
    ctx.fillRect(0, CANVAS_HEIGHT * 0.7 - 20, CANVAS_WIDTH, 40);
  }

  #renderShields(ctx) {
    for (const shield of this.#shields) {
      shield.render(ctx);
    }
  }

  #renderEnemies(ctx) {
    for (const enemy of this.#enemies) {
      if (enemy.active) enemy.render(ctx);
    }
  }

  #renderGroundLine(ctx) {
    // Linia ziemi – phosphor green
    ctx.strokeStyle = 'rgba(0, 255, 157, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    ctx.shadowColor = '#00ff9d';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT - 16);
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - 16);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Tekst statusu na dole
    ctx.fillStyle = 'rgba(0, 255, 157, 0.2)';
    ctx.font = '9px "Share Tech Mono", monospace';
    ctx.fillText(`WAVE:${String(this.#wave).padStart(2,'0')}  TARGETS:${this.#enemies.filter(e=>e.active).length}  SYS:ACTIVE`, 8, CANVAS_HEIGHT - 4);
  }

  // ─── Gettery stanu ─────────────────────────────────────────────────────────

  get score() { return this.#score; }
  get lives() { return this.#lives; }
  get wave() { return this.#wave; }
}
