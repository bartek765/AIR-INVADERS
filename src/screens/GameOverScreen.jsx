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

    const color = victory ? '#c840ff' : '#ff2a6d';
    const particles = Array.from({ length: victory ? 60 : 40 }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 200,
      y: canvas.height / 2 + (Math.random() - 0.5) * 100,
      vx: (Math.random() - 0.5) * (victory ? 3 : 4),
      vy: -(Math.random() * (victory ? 3 : 2) + 0.5),
      size: victory ? 2 + Math.random() * 3 : 1 + Math.random() * 4,
      alpha: 1,
      decay: 0.012 + Math.random() * 0.015,
      gravity: victory ? 0.04 : 0.08,
      color,
    }));

    const stars = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1,
      b: Math.random(),
    }));

    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#050008';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid
      ctx.strokeStyle = `rgba(${victory ? '200,64,255' : '255,42,109'}, 0.03)`;
      ctx.lineWidth = 1;
      for (let c = 0; c <= 16; c++) {
        ctx.beginPath(); ctx.moveTo((canvas.width/16)*c, 0); ctx.lineTo((canvas.width/16)*c, canvas.height); ctx.stroke();
      }
      for (let r = 0; r <= 10; r++) {
        ctx.beginPath(); ctx.moveTo(0, (canvas.height/10)*r); ctx.lineTo(canvas.width, (canvas.height/10)*r); ctx.stroke();
      }

      frame++;
      // Stars
      for (const s of stars) {
        ctx.globalAlpha = s.b * 0.5;
        ctx.fillStyle = victory ? '#c840ff' : '#ff6b88';
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }

      // Particles
      for (const p of particles) {
        if (p.alpha <= 0) continue;
        p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.alpha -= p.decay;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.fillRect(p.x, p.y, p.size, p.size);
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
      <canvas ref={canvasRef} style={{ position:'absolute',inset:0,width:'100%',height:'100%' }} />
      <div style={{ position:'relative', zIndex:2, display:'flex', flexDirection:'column', alignItems:'center', gap:'1.5rem' }}>

        <div className={`${styles.mainTitle} ${victory ? styles.victory : styles.defeat}`}>
          {victory ? 'RAID\nCOMPLETE' : 'VOID\nCONSUMED'}
        </div>
        <div className={victory ? styles.victoryLabel : styles.defeatLabel}>
          {victory ? '// ALL HOSTILES NEUTRALIZED //' : '// RAIDER DESTROYED //'}
        </div>

        <div className={styles.statsPanel}>
          <div className={styles.panelTitle}>── RAID REPORT ──────────────────</div>
          <div className={styles.statRow}>
            <span className={styles.statKey}>SCORE</span>
            <span className={`${styles.statValue} ${styles.statValueHighlight}`}>{score?.toLocaleString()}</span>
          </div>
          <div className={styles.statRow}>
            <span className={styles.statKey}>WAVE</span>
            <span className={styles.statValue}>{wave}</span>
          </div>
          <div className={styles.statRow}>
            <span className={styles.statKey}>DIFFICULTY</span>
            <span className={styles.statValue}>{difficulty?.toUpperCase()}</span>
          </div>
        </div>

        {victory && (
          <div className={styles.victoryMsg}>
            &gt; HOSTILE FLEET OBLITERATED<br />
            &gt; ORBITAL ZONE SECURED<br />
            &gt; RETURNING TO STATION...
          </div>
        )}

        <div className={styles.buttons}>
          <button id="restart-btn" className={styles.primaryBtn} onClick={onRestart}>
            ↺ RETRY RAID
          </button>
          <button id="menu-btn" className={styles.secondaryBtn} onClick={onMenu}>
            ⌂ MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
