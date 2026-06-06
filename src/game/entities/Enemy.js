import { ENEMY_WIDTH, ENEMY_HEIGHT, ENEMY_SCORE } from '../constants.js';
import { Bullet } from './Bullet.js';

/**
 * Enemy – samolot wroga.
 * Klasa ES6+ z polami statycznymi i prywatnymi.
 */
export class Enemy {
  static WIDTH = ENEMY_WIDTH;
  static HEIGHT = ENEMY_HEIGHT;

  // Typy wrogów per rząd (0=top, 3=bottom)
  static TYPES = ['bomber', 'fighter', 'fighter', 'scout'];
  static COLORS = [
    ['#ff4488', '#ff88cc'],  // bomber – różowy
    ['#ff8800', '#ffcc44'],  // fighter – pomarańczowy
    ['#ff8800', '#ffcc44'],  // fighter – pomarańczowy
    ['#88ff44', '#ccff88'],  // scout – zielony
  ];

  #x;
  #y;
  #row;
  #col;
  #type;
  #animFrame = 0;
  #animTimer = 0;
  #canvasWidth;

  constructor(x, y, row, col, canvasWidth) {
    this.#x = x;
    this.#y = y;
    this.#row = row;
    this.#col = col;
    this.#type = Enemy.TYPES[row] || 'scout';
    this.#canvasWidth = canvasWidth;
    this.active = true;
    this.scoreValue = ENEMY_SCORE[row] ?? 10;
  }

  get x() { return this.#x; }
  get y() { return this.#y; }
  get row() { return this.#row; }

  get bounds() {
    return {
      x: this.#x + 4,
      y: this.#y + 4,
      width: Enemy.WIDTH - 8,
      height: Enemy.HEIGHT - 8,
    };
  }

  /**
   * Przesuwa wroga (wywoływane przez managera floty).
   */
  move(dx, dy) {
    this.#x += dx;
    this.#y += dy;
  }

  /**
   * Aktualizuje animację.
   * @param {number} deltaTime ms
   */
  update(deltaTime) {
    this.#animTimer += deltaTime;
    if (this.#animTimer > 500) {
      this.#animTimer = 0;
      this.#animFrame = 1 - this.#animFrame;
    }
  }

  /**
   * Strzela pocisk (wywoływane przez managera).
   * @param {number} bulletSpeed
   * @returns {Bullet}
   */
  shoot(bulletSpeed) {
    return new Bullet(
      this.#x + Enemy.WIDTH / 2,
      this.#y + Enemy.HEIGHT,
      bulletSpeed,
      'enemy'
    );
  }

  /**
   * Rysuje pixel-art samolot wroga.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.active) return;

    const x = this.#x;
    const y = this.#y;
    const w = Enemy.WIDTH;
    const h = Enemy.HEIGHT;
    const anim = this.#animFrame;
    const [primary, secondary] = Enemy.COLORS[this.#row] || ['#ff4488', '#ff88cc'];

    ctx.save();
    ctx.shadowColor = primary;
    ctx.shadowBlur = 8;

    switch (this.#type) {
      case 'bomber':
        this.#renderBomber(ctx, x, y, w, h, primary, secondary, anim);
        break;
      case 'fighter':
        this.#renderFighter(ctx, x, y, w, h, primary, secondary, anim);
        break;
      case 'scout':
        this.#renderScout(ctx, x, y, w, h, primary, secondary, anim);
        break;
    }

    ctx.restore();
  }

  #renderBomber(ctx, x, y, w, h, primary, secondary, anim) {
    // Szeroki bombowiec
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 4);
    ctx.lineTo(x + w - 2, y + h - 4);
    ctx.lineTo(x + w / 2 + 10, y + h);
    ctx.lineTo(x + w / 2 - 10, y + h);
    ctx.lineTo(x + 2, y + h - 4);
    ctx.closePath();
    ctx.fill();

    // Skrzydła
    ctx.fillStyle = secondary;
    const wingFlap = anim ? 3 : 0;
    ctx.fillRect(x, y + 10, 12, h - 16 - wingFlap);
    ctx.fillRect(x + w - 12, y + 10, 12, h - 16 - wingFlap);

    // Silniki
    ctx.fillStyle = '#ffaa00';
    ctx.shadowBlur = 12;
    ctx.fillRect(x + 4, y + h - 6, 6, 4 + wingFlap);
    ctx.fillRect(x + w - 10, y + h - 6, 6, 4 + wingFlap);

    // Kokpit
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#ffccff';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 10, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  #renderFighter(ctx, x, y, w, h, primary, secondary, anim) {
    // Myśliwiec
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 2);
    ctx.lineTo(x + w - 6, y + h - 8);
    ctx.lineTo(x + w, y + h - 2);
    ctx.lineTo(x + w / 2 + 8, y + h);
    ctx.lineTo(x + w / 2 - 8, y + h);
    ctx.lineTo(x, y + h - 2);
    ctx.lineTo(x + 6, y + h - 8);
    ctx.closePath();
    ctx.fill();

    // Skrzydła boczne
    const flap = anim ? 2 : 0;
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h - 10);
    ctx.lineTo(x, y + h - 2 + flap);
    ctx.lineTo(x + 14, y + h - 6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w - 4, y + h - 10);
    ctx.lineTo(x + w, y + h - 2 + flap);
    ctx.lineTo(x + w - 14, y + h - 6);
    ctx.closePath();
    ctx.fill();

    // Silnik
    ctx.fillStyle = '#ff8800';
    ctx.shadowBlur = 10;
    ctx.fillRect(x + w / 2 - 5, y + h, 10, 5 + flap);

    // Kokpit
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#ffffcc';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 12, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  #renderScout(ctx, x, y, w, h, primary, secondary, anim) {
    // Zwiadowca – mały i szybki
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w - 8, y + h - 8);
    ctx.lineTo(x + w / 2 + 6, y + h);
    ctx.lineTo(x + w / 2 - 6, y + h);
    ctx.lineTo(x + 8, y + h - 8);
    ctx.closePath();
    ctx.fill();

    // Skrzydła
    const flap = anim ? 3 : -1;
    ctx.fillStyle = secondary;
    ctx.fillRect(x, y + h - 14, 10, 8 + flap);
    ctx.fillRect(x + w - 10, y + h - 14, 10, 8 + flap);

    // Silnik
    ctx.fillStyle = '#aaff44';
    ctx.shadowBlur = 10;
    ctx.fillRect(x + w / 2 - 4, y + h, 8, 4 + Math.abs(flap));

    // Kokpit
    ctx.shadowBlur = 4;
    ctx.fillStyle = '#ccffcc';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 10, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
