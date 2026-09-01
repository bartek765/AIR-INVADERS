import { SHIELD_BLOCK_SIZE, SHIELD_COLS, SHIELD_ROWS } from '../constants.js';

/**
 * Shield – player barrier (Space Invaders-style bunker).
 * Composed of 6x6 px blocks, each with its own HP.
 * ES6+ class.
 */
export class Shield {
  static BLOCK_SIZE = SHIELD_BLOCK_SIZE;
  static COLS = SHIELD_COLS;
  static ROWS = SHIELD_ROWS;

  #x;
  #y;
  #blocks = [];

  // Shape mask (1=block, 0=empty)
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
   * Checks bullet collision with shield blocks.
   * @param {{bounds: {x,y,width,height}}} bullet
   * @returns {boolean} true if hit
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
   * Checks if entire shield is destroyed.
   */
  get isDestroyed() {
    return this.#blocks.every(b => !b.alive);
  }

  /**
   * Renders the shield.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const bs = Shield.BLOCK_SIZE;
    for (const block of this.#blocks) {
      if (!block.alive) continue;

      // Color based on HP (3=cyan, 2=purple, 1=pink)
      const colors = ['#ff2a6d', '#c840ff', '#00e5ff'];
      const color = colors[block.hp - 1] || '#00e5ff';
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
