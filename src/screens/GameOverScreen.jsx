import { useEffect, useRef } from 'react';
import styles from './GameOverScreen.module.css';

export default function GameOverScreen({ result, onRestart, onMenu }) {
  const { score, victory, wave, difficulty } = result || {};
  const canvasRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const ctx = canvas.getContext('2d');

    const particles = [];
    const colors = victory
      ? ['#00ff88', '#44ffcc', '#88ffff', '#ffffff', '#ffff00']
      : ['#ff4400', '#ff8800', '#ffaa00', '#ff0044', '#ffffff'];

    // Spawn confetti / debris
    for (let i = 0; i < (victory ? 80 : 50); i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        vx: (Math.random() - 0.5) * 3,
        vy: 1 + Math.random() * 3,
        size: 3 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.2,
        alpha: 1,
      });
    }

    const stars = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5,
      b: Math.random(),
    }));

    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#020a1a');
      grad.addColorStop(1, '#0a1a2e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      frame++;
      for (const s of stars) {
        ctx.globalAlpha = s.b * 0.6;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        p.vy += 0.05;
        if (p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 4;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size / 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [victory]);

  return (
    <div className={styles.wrapper}>
      <canvas ref={canvasRef} className={styles.bgCanvas} />
      <div className={styles.content}>
        <div className={`${styles.mainTitle} ${victory ? styles.victory : styles.defeat}`}>
          {victory ? '🏆 ZWYCIĘSTWO!' : '💥 GAME OVER'}
        </div>

        <div className={styles.statsPanel}>
          <div className={styles.statRow}>
            <span className={styles.statKey}>WYNIK</span>
            <span className={styles.statValue} style={{ color: '#00ffcc' }}>{score?.toLocaleString()}</span>
          </div>
          <div className={styles.statRow}>
            <span className={styles.statKey}>FALA</span>
            <span className={styles.statValue}>{wave}</span>
          </div>
          <div className={styles.statRow}>
            <span className={styles.statKey}>TRUDNOŚĆ</span>
            <span className={styles.statValue}>{difficulty}</span>
          </div>
        </div>

        {victory && (
          <div className={styles.victoryMsg}>
            Wszystkie wrogie samoloty zniszczone!<br />
            Niebo jest bezpieczne.
          </div>
        )}

        <div className={styles.buttons}>
          <button id="restart-btn" className={styles.primaryBtn} onClick={onRestart}>
            ↺ ZAGRAJ PONOWNIE
          </button>
          <button id="menu-btn" className={styles.secondaryBtn} onClick={onMenu}>
            ⌂ MENU GŁÓWNE
          </button>
        </div>
      </div>
    </div>
  );
}
