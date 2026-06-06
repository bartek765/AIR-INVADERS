import { PLAYER_WIDTH, PLAYER_HEIGHT, CANVAS_WIDTH, PLAYER_SHOOT_COOLDOWN } from '../constants.js';
import { Bullet } from './Bullet.js';

/**
 * Player – samolot gracza.
 * Klasa ES6+ z polami statycznymi i prywatnymi.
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
  #blinkTimer = 0; // po trafieniu mruga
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
   * Aktywuje nietykalność po trafieniu.
   */
  hit() {
    this.#isInvincible = true;
    this.#blinkTimer = 180; // ~3 sekundy przy 60fps
    setTimeout(() => { this.#isInvincible = false; }, 3000);
  }

  get isInvincible() { return this.#isInvincible; }

  /**
   * Aktualizuje pozycję i cooldown strzału.
   * @param {InputHandler} input
   * @param {number} deltaTime
   */
  update(input, deltaTime) {
    // Ruch lewo/prawo
    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) {
      this.#x = Math.max(0, this.#x - this.#speed);
    }
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) {
      this.#x = Math.min(this.#canvasWidth - Player.WIDTH, this.#x + this.#speed);
    }

    // Cooldown strzelania
    if (this.#shootCooldown > 0) this.#shootCooldown -= deltaTime;

    // Mruganie po trafieniu
    if (this.#blinkTimer > 0) this.#blinkTimer--;
  }

  /**
   * Strzela pocisk jeśli cooldown minął.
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
   * Rysuje pixel-art myśliwiec gracza.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.active) return;

    // Mruganie po trafieniu
    if (this.#blinkTimer > 0 && Math.floor(this.#blinkTimer / 5) % 2 === 0) return;

    const x = this.#x;
    const y = this.#y;
    const w = Player.WIDTH;
    const h = Player.HEIGHT;

    ctx.save();

    // Poświata silnika – phosphor green
    ctx.shadowColor = '#00ff9d';
    ctx.shadowBlur = 18;

    // Kadłub główny – phosphor green
    ctx.fillStyle = '#00cc7a';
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

    // Ciemniejszy detail kadłuba
    ctx.fillStyle = '#008855';
    ctx.fillRect(x + w / 2 - 6, y + 10, 12, h - 20);

    // Kokpit – jaśniejszy zielony
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#aaffcc';
    ctx.fillStyle = '#aaffcc';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 14, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Akcenty skrzydeł
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#006644';
    ctx.fillRect(x + 6, y + h - 14, 16, 5);
    ctx.fillRect(x + w - 22, y + h - 14, 16, 5);

    // Silniki – amber płomienie
    const flameH = 6 + Math.random() * 5;
    ctx.fillStyle = '#ffb700';
    ctx.shadowColor = '#ffb700';
    ctx.shadowBlur = 14;
    ctx.fillRect(x + 2, y + h, 8, flameH);
    ctx.fillRect(x + w - 10, y + h, 8, flameH);

    // Biały rdzeń płomienia
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 4;
    ctx.fillRect(x + 4, y + h, 4, flameH * 0.5);
    ctx.fillRect(x + w - 8, y + h, 4, flameH * 0.5);

    // Linia działa
    ctx.shadowBlur = 6;
    ctx.shadowColor = '#00ff9d';
    ctx.fillStyle = '#00ff9d';
    ctx.fillRect(x + w / 2 - 1, y, 3, 10);

    ctx.restore();
  }
}
