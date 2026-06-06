import { BULLET_WIDTH, BULLET_HEIGHT } from '../constants.js';

/**
 * Bullet – pocisk (gracza lub wroga).
 * Klasa ES6+ z polami prywatnymi.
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
   * Aktualizuje pozycję pocisku.
   * Pociski gracza lecą w górę (ujemny speed), wrogów w dół.
   */
  update() {
    this.#y += this.#speed;
  }

  /**
   * Sprawdza czy pocisk opuścił pole gry.
   * @param {number} canvasHeight
   */
  isOutOfBounds(canvasHeight) {
    return this.#y < -Bullet.HEIGHT || this.#y > canvasHeight + Bullet.HEIGHT;
  }

  /**
   * Rysuje pocisk na canvasie.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.active) return;

    if (this.#owner === 'player') {
      // Laser gracza – jasnoniebiesko-zielony z glow
      const gradient = ctx.createLinearGradient(
        this.#x, this.#y,
        this.#x, this.#y + Bullet.HEIGHT
      );
      gradient.addColorStop(0, '#00ffff');
      gradient.addColorStop(0.5, '#00ff88');
      gradient.addColorStop(1, 'rgba(0, 255, 136, 0)');

      ctx.shadowColor = '#00ffcc';
      ctx.shadowBlur = 10;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(this.#x - Bullet.WIDTH / 2, this.#y, Bullet.WIDTH, Bullet.HEIGHT, 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Pocisk wroga – czerwono-pomarańczowy
      const gradient = ctx.createLinearGradient(
        this.#x, this.#y,
        this.#x, this.#y + Bullet.HEIGHT
      );
      gradient.addColorStop(0, 'rgba(255, 60, 0, 0)');
      gradient.addColorStop(0.5, '#ff4400');
      gradient.addColorStop(1, '#ffcc00');

      ctx.shadowColor = '#ff4400';
      ctx.shadowBlur = 8;
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(this.#x - Bullet.WIDTH / 2, this.#y, Bullet.WIDTH, Bullet.HEIGHT, 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
}
