/**
 * Core game configuration constants.
 */
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

/**
 * Difficulty presets.
 */
export const DIFFICULTY_CONFIG = {
  easy: {
    label: 'Easy',
    playerSpeed: 4,
    bulletSpeed: 5,
    enemySpeed: 0.6,
    enemyBulletSpeed: 3,
    maxEnemyBullets: 1,
    shootInterval: 2500,
    color: '#00e5ff',
    description: 'Slow hostiles, minimal fire',
  },
  normal: {
    label: 'Normal',
    playerSpeed: 5,
    bulletSpeed: 7,
    enemySpeed: 1.0,
    enemyBulletSpeed: 4,
    maxEnemyBullets: 2,
    shootInterval: 1800,
    color: '#c840ff',
    description: 'Standard engagement',
  },
  hard: {
    label: 'Hard',
    playerSpeed: 6,
    bulletSpeed: 8,
    enemySpeed: 1.6,
    enemyBulletSpeed: 5.5,
    maxEnemyBullets: 3,
    shootInterval: 1200,
    color: '#ff6b00',
    description: 'Fast targets, heavy barrage',
  },
  insane: {
    label: 'Insane',
    playerSpeed: 7,
    bulletSpeed: 10,
    enemySpeed: 2.4,
    enemyBulletSpeed: 7,
    maxEnemyBullets: 5,
    shootInterval: 700,
    color: '#ff0055',
    description: 'Total chaos – veterans only',
  },
};

/**
 * Enemy grid layout (rows and columns).
 */
export const ENEMY_ROWS = 4;
export const ENEMY_COLS = 10;
export const ENEMY_WIDTH = 48;
export const ENEMY_HEIGHT = 36;
export const ENEMY_H_GAP = 16;
export const ENEMY_V_GAP = 12;
export const ENEMY_START_X = 60;
export const ENEMY_START_Y = 70;

/**
 * Player parameters.
 */
export const PLAYER_WIDTH = 56;
export const PLAYER_HEIGHT = 44;
export const PLAYER_SHOOT_COOLDOWN = 200; // ms – unlimited bullets with cooldown

/**
 * Bullet parameters.
 */
export const BULLET_WIDTH = 4;
export const BULLET_HEIGHT = 14;

/**
 * Shield parameters.
 */
export const SHIELD_BLOCK_SIZE = 6;
export const SHIELD_COLS = 9;
export const SHIELD_ROWS = 5;
export const NUM_SHIELDS = 4;
export const SHIELD_Y = 460;

/**
 * Lives & score.
 */
export const INITIAL_LIVES = 3;
export const INITIAL_SCORE = 0;

/**
 * Score per enemy type (row index).
 */
export const ENEMY_SCORE = [30, 20, 20, 10];
