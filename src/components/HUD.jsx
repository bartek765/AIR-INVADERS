import styles from './HUD.module.css';
import { CANVAS_WIDTH } from '../game/constants.js';

const HeartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M8 14s-6-4.35-6-8a4 4 0 0 1 6-3.46A4 4 0 0 1 14 6c0 3.65-6 8-6 8z"/>
  </svg>
);

export default function HUD({ score, lives, wave, difficulty, difficultyColor, muted, onToggleMute, onBack }) {
  return (
    <div className={styles.hud} style={{ width: CANVAS_WIDTH }}>
      {/* Lewy panel */}
      <div className={styles.left}>
        <div className={styles.scoreLabel}>WYNIK</div>
        <div className={styles.scoreValue}>{score.toLocaleString()}</div>
      </div>

      {/* Środek – żywa */}
      <div className={styles.center}>
        <div className={styles.livesLabel}>ŻYCIA</div>
        <div className={styles.hearts}>
          {Array.from({ length: 3 }).map((_, i) => (
            <span
              key={i}
              className={`${styles.heart} ${i < lives ? styles.heartAlive : styles.heartDead}`}
            >
              <HeartIcon />
            </span>
          ))}
        </div>
      </div>

      {/* Prawy panel */}
      <div className={styles.right}>
        <div className={styles.waveLabel}>FALA</div>
        <div className={styles.waveValue}>{wave}</div>
        <span
          className={styles.diffBadge}
          style={{ borderColor: difficultyColor, color: difficultyColor }}
        >
          {difficulty}
        </span>
      </div>

      {/* Przyciski */}
      <div className={styles.topButtons}>
        <button
          id="hud-mute-btn"
          className={styles.iconBtn}
          onClick={onToggleMute}
          title="Wycisz/Włącz dźwięk (M)"
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button
          id="hud-back-btn"
          className={styles.iconBtn}
          onClick={onBack}
          title="Menu główne (Esc)"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
