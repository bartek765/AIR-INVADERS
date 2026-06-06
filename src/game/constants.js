/**
 * Stałe konfiguracyjne gry.
 */
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

/**
 * Konfiguracja poziomów trudności.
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
    color: '#00ff88',
    description: 'Powolni wrogowie, mało pocisków',
  },
  normal: {
    label: 'Normal',
    playerSpeed: 5,
    bulletSpeed: 7,
    enemySpeed: 1.0,
    enemyBulletSpeed: 4,
    maxEnemyBullets: 2,
    shootInterval: 1800,
    color: '#4488ff',
    description: 'Standardowa rozgrywka',
  },
  hard: {
    label: 'Hard',
    playerSpeed: 6,
    bulletSpeed: 8,
    enemySpeed: 1.6,
    enemyBulletSpeed: 5.5,
    maxEnemyBullets: 3,
    shootInterval: 1200,
    color: '#ff8800',
    description: 'Szybcy wrogowie, dużo pocisków',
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
    description: 'Chaos i śmierć – tylko dla odważnych',
  },
};

/**
 * Układ wrogów (rzędy i kolumny).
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
 * Parametry gracza.
 */
export const PLAYER_WIDTH = 56;
export const PLAYER_HEIGHT = 44;
export const PLAYER_SHOOT_COOLDOWN = 200; // ms – nieograniczone pociski z cooldown

/**
 * Parametry pocisków.
 */
export const BULLET_WIDTH = 4;
export const BULLET_HEIGHT = 14;

/**
 * Parametry osłon.
 */
export const SHIELD_BLOCK_SIZE = 6;
export const SHIELD_COLS = 9;
export const SHIELD_ROWS = 5;
export const NUM_SHIELDS = 4;
export const SHIELD_Y = 460;

/**
 * Ikony żyć.
 */
export const INITIAL_LIVES = 3;
export const INITIAL_SCORE = 0;

/**
 * Punkty za typ wroga (rząd).
 */
export const ENEMY_SCORE = [30, 20, 20, 10];
