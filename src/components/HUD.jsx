import styles from './HUD.module.css';
import { CANVAS_WIDTH } from '../game/constants.js';

export default function HUD({ score, lives, wave, difficulty, difficultyColor, muted, onToggleMute, onBack }) {
  return (
    <div className={styles.hud} style={{ width: CANVAS_WIDTH }}>
      {/* Lewy panel – wynik */}
      <div className={styles.left}>
        <div className={styles.label}>SCORE</div>
        <div className={styles.scoreValue}>{score.toLocaleString().padStart(6, '0')}</div>
      </div>

      {/* Środek – życia + fala */}
      <div className={styles.center}>
        <div className={styles.label}>LIVES</div>
        <div className={styles.lives}>
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className={`${styles.lifeIcon} ${i >= lives ? styles.dead : ''}`}>♦</span>
          ))}
        </div>
        <div className={styles.centerInfo}>SYS:ACTIVE</div>
      </div>

      {/* Prawy panel – fala + trudność */}
      <div className={styles.right}>
        <div className={styles.label}>WAVE</div>
        <div className={styles.waveValue}>{String(wave).padStart(2, '0')}</div>
        <span
          className={styles.diffBadge}
          style={{ borderColor: difficultyColor, color: difficultyColor }}
        >
          {difficulty?.toUpperCase()}
        </span>
      </div>

      {/* Przyciski */}
      <div className={styles.btns}>
        <button id="hud-mute-btn" className={styles.iconBtn} onClick={onToggleMute} title="Mute (M)">
          {muted ? 'M✕' : 'M♪'}
        </button>
        <button id="hud-back-btn" className={styles.iconBtn} onClick={onBack} title="Menu (Esc)">
          ✕
        </button>
      </div>
    </div>
  );
}
