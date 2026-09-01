import { BULLET_WIDTH, BULLET_HEIGHT } from '../constants.js';

/**
 * Bullet – projectile (player or enemy).
 * ES6+ class with private fields.
 */
export class Bullet {
  static WIDTH = BULLET_WIDTH;
  static HEIGHT = BULLET_HEIGHT;

  #x;
  #y;
  #speed;
  #owner; // 'player' | 'enemy'

  constructor(x, y, speed, owner = 'player') {
    this.#x = x;
    this.#y = y;
    this.#speed = speed;
    this.#owner = owner;
    this.active = true;
  }

  get x() { return this.#x; }
  get y() { return this.#y; }
  get owner() { return this.#owner; }

  get bounds() {
    return {
      x: this.#x - Bullet.WIDTH / 2,
      y: this.#y,
      width: Bullet.WIDTH,
      height: Bullet.HEIGHT,
    };
  }

  /**
   * Updates bullet position.
   * Player bullets fly up (negative speed), enemy bullets fly down.
   */
  update() {
    this.#y += this.#speed;
  }

  /**
   * Checks if bullet is out of bounds.
   * @param {number} canvasHeight
   */
  isOutOfBounds(canvasHeight) {
    return this.#y < -Bullet.HEIGHT || this.#y > canvasHeight + Bullet.HEIGHT;
  }

  /**
   * Renders the bullet on canvas.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.active) return;

    if (this.#owner === 'player') {
      // Player laser – purple-white with glow
      const gradient = ctx.createLinearGradient(
        this.#x, this.#y,
        this.#x, this.#y + Bullet.HEIGHT
      );
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(0.5, '#c840ff');
      gradient.addColorStop(1, 'rgba(200, 64, 255, 0)');

      ctx.shadowColor = '#c840ff';
      ctx.shadowBlur = 10;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(this.#x - Bullet.WIDTH / 2, this.#y, Bullet.WIDTH, Bullet.HEIGHT, 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Enemy bullet – yellow-green
      const gradient = ctx.createLinearGradient(
        this.#x, this.#y,
        this.#x, this.#y + Bullet.HEIGHT
      );
      gradient.addColorStop(0, 'rgba(180, 255, 0, 0)');
      gradient.addColorStop(0.5, '#aaff00');
      gradient.addColorStop(1, '#ffee00');

      ctx.shadowColor = '#aaff00';
      ctx.shadowBlur = 8;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(this.#x - Bullet.WIDTH / 2, this.#y, Bullet.WIDTH, Bullet.HEIGHT, 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}
