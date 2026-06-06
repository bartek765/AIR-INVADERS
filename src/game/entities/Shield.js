import { SHIELD_BLOCK_SIZE, SHIELD_COLS, SHIELD_ROWS } from '../constants.js';

/**
 * Shield – osłona gracza (bunkier w stylu Space Invaders).
 * Składa się z bloków 6x6 px, każdy z własnym HP.
 * Klasa ES6+.
 */
export class Shield {
  static BLOCK_SIZE = SHIELD_BLOCK_SIZE;
  static COLS = SHIELD_COLS;
  static ROWS = SHIELD_ROWS;

  #x;
  #y;
  #blocks = [];

  // Maska kształtu chmurki/bunkra (1=blok, 0=pustka)
  static SHAPE = [
    [0, 0, 1, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 1, 1, 1],
    [1, 1, 0, 0, 0, 0, 0, 1, 1],
  ];

  constructor(x, y) {
    this.#x = x;
    this.#y = y;
    this.#initBlocks();
  }

  #initBlocks() {
    const bs = Shield.BLOCK_SIZE;
    for (let row = 0; row < Shield.ROWS; row++) {
      for (let col = 0; col < Shield.COLS; col++) {
        if (Shield.SHAPE[row]?.[col]) {
          this.#blocks.push({
            x: this.#x + col * bs,
            y: this.#y + row * bs,
            width: bs,
            height: bs,
            hp: 3,
            alive: true,
          });
        }
      }
    }
  }

  get blocks() { return this.#blocks; }

  /**
   * Sprawdza kolizję pocisku z blokami osłony.
   * @param {{bounds: {x,y,width,height}}} bullet
   * @returns {boolean} true jeśli trafiono
   */
  checkBulletCollision(bullet) {
    const b = bullet.bounds;
    for (const block of this.#blocks) {
      if (!block.alive) continue;
      if (
        b.x < block.x + block.width &&
        b.x + b.width > block.x &&
        b.y < block.y + block.height &&
        b.y + b.height > block.y
      ) {
        block.hp--;
        if (block.hp <= 0) block.alive = false;
        return true;
      }
    }
    return false;
  }

  /**
   * Sprawdza czy cała osłona jest zniszczona.
   */
  get isDestroyed() {
    return this.#blocks.every(b => !b.alive);
  }

  /**
   * Rysuje osłonę.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const bs = Shield.BLOCK_SIZE;
    for (const block of this.#blocks) {
      if (!block.alive) continue;

      // Kolor zależny od HP (3=zielony, 2=żółty, 1=czerwony)
      const colors = ['#ff4444', '#ffaa00', '#44ff88'];
      const color = colors[block.hp - 1] || '#44ff88';
      const alpha = 0.5 + block.hp * 0.15;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 4;
      ctx.fillRect(block.x, block.y, bs - 1, bs - 1);
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}
