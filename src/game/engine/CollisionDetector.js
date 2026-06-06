/**
 * CollisionDetector – wykrywa kolizje metodą AABB (Axis-Aligned Bounding Box).
 * Klasa ES6+ z metodami statycznymi.
 */
export class CollisionDetector {
  /**
   * Sprawdza kolizję między dwoma prostokątami (AABB).
   * @param {{x, y, width, height}} a
   * @param {{x, y, width, height}} b
   * @returns {boolean}
   */
  static checkAABB(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  /**
   * Sprawdza kolizję pocisku ze zbiorem obiektów.
   * @param {Bullet} bullet
   * @param {Array} targets
   * @returns {{ target: Object, index: number } | null}
   */
  static bulletVsTargets(bullet, targets) {
    for (let i = 0; i < targets.length; i++) {
      if (CollisionDetector.checkAABB(bullet.bounds, targets[i].bounds)) {
        return { target: targets[i], index: i };
      }
    }
    return null;
  }

  /**
   * Sprawdza kolizję pocisku z tablicą bloków osłony.
   * Zwraca indeks pierwszego trafionego bloku lub -1.
   * @param {Bullet} bullet
   * @param {Array<{x, y, width, height, alive}>} blocks
   * @returns {number} index lub -1
   */
  static bulletVsShieldBlocks(bullet, blocks) {
    for (let i = 0; i < blocks.length; i++) {
      if (blocks[i].alive && CollisionDetector.checkAABB(bullet.bounds, blocks[i])) {
        return i;
      }
    }
    return -1;
  }
}
