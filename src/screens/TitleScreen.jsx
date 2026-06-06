import { useState, useEffect, useRef } from 'react';
import { DIFFICULTY_CONFIG } from '../game/constants.js';
import styles from './TitleScreen.module.css';

const DIFFICULTIES = Object.entries(DIFFICULTY_CONFIG);

// Prosta animacja ASCII samolotów w tle
const NUM_PLANES = 8;

export default function TitleScreen({ onStart }) {
  const [selected, setSelected] = useState('normal');
  const [hoveredKey, setHoveredKey] = useState(null);
  const canvasRef = useRef(null);
  const planesRef = useRef([]);
  const animRef = useRef(null);

  // Animacja tła z latającymi samolotami
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Inicjalizacja samolotów
    planesRef.current = Array.from({ length: NUM_PLANES }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: 0.4 + Math.random() * 0.8,
      size: 0.4 + Math.random() * 0.6,
      opacity: 0.05 + Math.random() * 0.12,
      type: Math.floor(Math.random() * 3),
    }));

    // Gwiazdy
    const stars = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      b: Math.random(),
    }));

    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Tło
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#020a1a');
      grad.addColorStop(1, '#0a1a2e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Gwiazdy
      frame++;
      for (const s of stars) {
        ctx.globalAlpha = s.b * (0.4 + Math.sin(frame * 0.02 + s.x) * 0.3);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Samoloty-duchy w tle
      for (const p of planesRef.current) {
        p.x += p.speed;
        if (p.x > canvas.width + 60) {
          p.x = -60;
          p.y = Math.random() * canvas.height;
        }
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = '#4488ff';
        ctx.shadowColor = '#4488ff';
        ctx.shadowBlur = 6;
        drawPlaneShape(ctx, p.x, p.y, p.size * 40, p.size * 30);
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animRef.current);
  }, []);

  function drawPlaneShape(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w / 2 + 8, y + h - 4);
    ctx.lineTo(x + w / 2, y + h - 8);
    ctx.lineTo(x + w / 2 - 8, y + h - 4);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  }

  const handleStart = () => {
    onStart(DIFFICULTY_CONFIG[selected]);
  };

  return (
    <div className={styles.wrapper}>
      <canvas ref={canvasRef} className={styles.bgCanvas} />

      <div className={styles.content}>
        {/* Logo */}
        <div className={styles.logoWrapper}>
          <div className={styles.logoSubtitle}>★ UWAGA NAJEŹDŹCY ★</div>
          <h1 className={styles.logo}>AIR INVADERS</h1>
          <div className={styles.logoTagline}>Obroń niebo. Zniszcz wszystkich.</div>
        </div>

        {/* Wybór trudności */}
        <div className={styles.difficultySection}>
          <h2 className={styles.sectionTitle}>— WYBIERZ POZIOM TRUDNOŚCI —</h2>
          <div className={styles.difficultyGrid}>
            {DIFFICULTIES.map(([key, cfg]) => (
              <button
                key={key}
                id={`difficulty-${key}`}
                className={`${styles.diffCard} ${selected === key ? styles.selected : ''}`}
                style={{
                  '--card-color': cfg.color,
                }}
                onClick={() => setSelected(key)}
                onMouseEnter={() => setHoveredKey(key)}
                onMouseLeave={() => setHoveredKey(null)}
              >
                <div className={styles.cardGlow} />
                <div className={styles.cardLabel}>{cfg.label}</div>
                <div className={styles.cardDesc}>{cfg.description}</div>
                <div className={styles.cardStats}>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Gracz</span>
                    <div className={styles.statBar}>
                      <div
                        className={styles.statFill}
                        style={{ width: `${(cfg.playerSpeed / 8) * 100}%`, background: cfg.color }}
                      />
                    </div>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Wrogowie</span>
                    <div className={styles.statBar}>
                      <div
                        className={styles.statFill}
                        style={{ width: `${(cfg.enemySpeed / 2.5) * 100}%`, background: cfg.color }}
                      />
                    </div>
                  </div>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Pociski</span>
                    <div className={styles.statBar}>
                      <div
                        className={styles.statFill}
                        style={{ width: `${(cfg.maxEnemyBullets / 5) * 100}%`, background: cfg.color }}
                      />
                    </div>
                  </div>
                </div>
                {selected === key && (
                  <div className={styles.selectedBadge}>✓ WYBRANY</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Przycisk startu */}
        <button
          id="start-game-btn"
          className={styles.startBtn}
          style={{ '--btn-color': DIFFICULTY_CONFIG[selected].color }}
          onClick={handleStart}
        >
          <span className={styles.startBtnInner}>▶ ROZPOCZNIJ GRĘ</span>
        </button>

        {/* Instrukcja */}
        <div className={styles.controls}>
          <div className={styles.controlItem}><kbd>← →</kbd> Ruch</div>
          <div className={styles.controlItem}><kbd>SPACJA</kbd> Strzał</div>
          <div className={styles.controlItem}><kbd>M</kbd> Wycisz</div>
        </div>

        <div className={styles.footer}>AIR INVADERS © 2025 · Inspirowane Space Invaders (1978)</div>
      </div>
    </div>
  );
}
