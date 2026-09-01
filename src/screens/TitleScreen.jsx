import { useState, useEffect, useRef } from 'react';
import { DIFFICULTY_CONFIG } from '../game/constants.js';
import styles from './TitleScreen.module.css';

const DIFFICULTIES = Object.entries(DIFFICULTY_CONFIG);

export default function TitleScreen({ onStart }) {
  const [selected, setSelected] = useState('normal');
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const ctx = canvas.getContext('2d');

    // Gwiazdy z efektem neonowym (fioletowo-niebieskie)
    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.2,
      speed: 0.1 + Math.random() * 0.3,
      brightness: Math.random(),
      hue: 260 + Math.random() * 60, // fioletowo-niebieski odcień
    }));

    // Linie siatki (cyber-grid look)
    const gridCols = 20;
    const gridRows = 12;

    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Tło
      ctx.fillStyle = '#050008';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Siatka w tle
      ctx.strokeStyle = 'rgba(200, 64, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let c = 0; c <= gridCols; c++) {
        const x = (canvas.width / gridCols) * c;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let r = 0; r <= gridRows; r++) {
        const y = (canvas.height / gridRows) * r;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Linia horyzontu – glow
      const horizY = canvas.height * 0.72;
      const grad = ctx.createLinearGradient(0, horizY - 30, 0, horizY + 30);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, 'rgba(200, 64, 255, 0.08)');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, horizY - 30, canvas.width, 60);
      ctx.strokeStyle = 'rgba(200, 64, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizY);
      ctx.lineTo(canvas.width, horizY);
      ctx.stroke();

      // Gwiazdy
      frame++;
      for (const s of stars) {
        s.y += s.speed;
        if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; }
        const flicker = 0.4 + Math.sin(frame * 0.05 + s.x * 0.01) * 0.4 * s.brightness;
        ctx.globalAlpha = flicker;
        ctx.fillStyle = `hsl(${s.hue}, 100%, 70%)`;
        ctx.shadowColor = `hsl(${s.hue}, 100%, 70%)`;
        ctx.shadowBlur = 4;
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <div className={styles.wrapper}>
      <canvas ref={canvasRef} className={styles.bgCanvas} />

      <div className={styles.content}>
        {/* Top bar */}
        <div className={styles.topBar}>
          <span>SYS://VOID-RAIDERS-v1.0</span>
          <span className={styles.topBarBlink}>█ READY</span>
          <span>MEM:OK &nbsp; GPU:ACTIVE</span>
        </div>

        {/* Logo */}
        <div className={styles.logoWrapper}>
          <div className={styles.logoEyebrow}>★ INTERCEPT &amp; ANNIHILATE ★</div>
          <h1 className={styles.logo}>VOID RAIDERS</h1>
          <div className={styles.logoSub}>ORBITAL DEFENSE PROTOCOL // VERSION 1.0</div>
        </div>

        {/* Divider */}
        <div className={styles.divider}>SELECT DIFFICULTY</div>

        {/* Difficulty cards */}
        <div className={styles.difficultyGrid}>
          {DIFFICULTIES.map(([key, cfg], i) => (
            <button
              key={key}
              id={`difficulty-${key}`}
              className={`${styles.diffCard} ${selected === key ? styles.selected : ''}`}
              style={{ '--card-color': cfg.color }}
              onClick={() => setSelected(key)}
            >
              <div className={styles.cardIndex}>[0{i + 1}]</div>
              <div className={styles.cardLabel}>{cfg.label}</div>
              <div className={styles.cardDesc}>{cfg.description}</div>
              <div className={styles.cardStats}>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>PLR</span>
                  <div className={styles.statBar}>
                    <div className={styles.statFill} style={{ width: `${(cfg.playerSpeed / 8) * 100}%` }} />
                  </div>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>ENM</span>
                  <div className={styles.statBar}>
                    <div className={styles.statFill} style={{ width: `${(cfg.enemySpeed / 2.5) * 100}%` }} />
                  </div>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statLabel}>FIRE</span>
                  <div className={styles.statBar}>
                    <div className={styles.statFill} style={{ width: `${(cfg.maxEnemyBullets / 5) * 100}%` }} />
                  </div>
                </div>
              </div>
              {selected === key && <div className={styles.selectedBadge}>◄ SELECTED</div>}
            </button>
          ))}
        </div>

        {/* Start */}
        <button
          id="start-game-btn"
          className={styles.startBtn}
          onClick={() => onStart(DIFFICULTY_CONFIG[selected])}
        >
          <div className={styles.startBtnOuter}>
            DEPLOY RAIDER
            <span className={styles.startBtnArrow}>▶</span>
          </div>
        </button>

        {/* Controls */}
        <div className={styles.controls}>
          <div className={styles.controlItem}><kbd>← →</kbd> MOVE</div>
          <div className={styles.controlItem}><kbd>SPACE</kbd> FIRE</div>
          <div className={styles.controlItem}><kbd>M</kbd> MUTE</div>
          <div className={styles.controlItem}><kbd>ESC</kbd> MENU</div>
        </div>

        <div className={styles.footer}>
          VOID RAIDERS © 2025 &nbsp;·&nbsp; INSPIRED BY SPACE INVADERS (TAITO, 1978)
        </div>
      </div>
    </div>
  );
}
