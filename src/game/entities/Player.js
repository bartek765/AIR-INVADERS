import { PLAYER_WIDTH, PLAYER_HEIGHT, CANVAS_WIDTH, PLAYER_SHOOT_COOLDOWN } from '../constants.js';
import { Bullet } from './Bullet.js';

/**
 * Player – raider ship.
 * ES6+ class with static and private fields.
 */
export class Player {
  static WIDTH = PLAYER_WIDTH;
  static HEIGHT = PLAYER_HEIGHT;

  #x;
  #y;
  #speed;
  #bulletSpeed;
  #shootCooldown = 0;
  #canvasWidth;
  #blinkTimer = 0; // blink after hit
  #isInvincible = false;

  constructor(canvasWidth, canvasHeight, config) {
    this.#canvasWidth = canvasWidth;
    this.#x = canvasWidth / 2 - Player.WIDTH / 2;
    this.#y = canvasHeight - Player.HEIGHT - 20;
    this.#speed = config.playerSpeed;
    this.#bulletSpeed = config.bulletSpeed;
    this.active = true;
  }

  get x() { return this.#x; }
  get y() { return this.#y; }

  get bounds() {
    return {
      x: this.#x + 6,
      y: this.#y + 8,
      width: Player.WIDTH - 12,
      height: Player.HEIGHT - 8,
    };
  }

  /**
   * Activates invincibility after being hit.
   */
  hit() {
    this.#isInvincible = true;
    this.#blinkTimer = 180; // ~3 seconds at 60fps
    setTimeout(() => { this.#isInvincible = false; }, 3000);
  }

  get isInvincible() { return this.#isInvincible; }

  /**
   * Updates position and shoot cooldown.
   * @param {InputHandler} input
   * @param {number} deltaTime
   */
  update(input, deltaTime) {
    // Move left/right
    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) {
      this.#x = Math.max(0, this.#x - this.#speed);
    }
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) {
      this.#x = Math.min(this.#canvasWidth - Player.WIDTH, this.#x + this.#speed);
    }

    // Shoot cooldown
    if (this.#shootCooldown > 0) this.#shootCooldown -= deltaTime;

    // Blink after hit
    if (this.#blinkTimer > 0) this.#blinkTimer--;
  }

  /**
   * Fires a bullet if cooldown has elapsed.
   * @returns {Bullet|null}
   */
  shoot() {
    if (this.#shootCooldown > 0) return null;
    this.#shootCooldown = PLAYER_SHOOT_COOLDOWN;
    return new Bullet(
      this.#x + Player.WIDTH / 2,
      this.#y,
      -this.#bulletSpeed,
      'player'
    );
  }

  /**
   * Renders the player raider ship.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.active) return;

    // Blink after hit
    if (this.#blinkTimer > 0 && Math.floor(this.#blinkTimer / 5) % 2 === 0) return;

    const x = this.#x;
    const y = this.#y;
    const w = Player.WIDTH;
    const h = Player.HEIGHT;

    ctx.save();

    // Engine glow – neon purple
    ctx.shadowColor = '#c840ff';
    ctx.shadowBlur = 18;

    // Main hull – purple-violet
    ctx.fillStyle = '#9a30cc';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w - 4, y + h - 10);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w - 12, y + h - 6);
    ctx.lineTo(x + w / 2, y + h - 4);
    ctx.lineTo(x + 12, y + h - 6);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + 4, y + h - 10);
    ctx.closePath();
    ctx.fill();

    // Darker hull detail
    ctx.fillStyle = '#6b1f99';
    ctx.fillRect(x + w / 2 - 6, y + 10, 12, h - 20);

    // Cockpit – bright cyan
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#00e5ff';
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 14, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing accents
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#551a80';
    ctx.fillRect(x + 6, y + h - 14, 16, 5);
    ctx.fillRect(x + w - 22, y + h - 14, 16, 5);

    // Engines – magenta/pink flames
    const flameH = 6 + Math.random() * 5;
    ctx.fillStyle = '#ff00aa';
    ctx.shadowColor = '#ff00aa';
    ctx.shadowBlur = 14;
    ctx.fillRect(x + 2, y + h, 8, flameH);
    ctx.fillRect(x + w - 10, y + h, 8, flameH);

    // White flame core
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 4;
    ctx.fillRect(x + 4, y + h, 4, flameH * 0.5);
    ctx.fillRect(x + w - 8, y + h, 4, flameH * 0.5);

    // Gun barrel
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#c840ff';
    ctx.fillStyle = '#c840ff';
    ctx.fillRect(x + w / 2 - 1, y, 3, 10);

    ctx.restore();
  }
}
