import { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../game/engine/GameEngine.js';
import { AudioLoader, generateShootSound, generateEnemyExplosionSound, generatePlayerExplosionSound, generateShieldHitSound, generateChiptuneMusic } from '../game/audio/AudioLoader.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT, INITIAL_LIVES } from '../game/constants.js';
import HUD from '../components/HUD.jsx';
import styles from './GameScreen.module.css';

export default function GameScreen({ config, onGameOver, onBack }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const audioRef = useRef(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [wave, setWave] = useState(1);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    let mounted = true;
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Inicjalizacja AudioLoader
    const audio = new AudioLoader();
    audioRef.current = audio;

    // Rejestracja dźwięków
    const loadSounds = async () => {
      await Promise.all([
        audio.register('shoot', generateShootSound),
        audio.register('enemyExplode', generateEnemyExplosionSound),
        audio.register('playerExplode', generatePlayerExplosionSound),
        audio.register('shieldHit', generateShieldHitSound),
        audio.register('music', generateChiptuneMusic),
      ]);

      if (!mounted) return;

      // Inicjalizacja silnika
      const engine = new GameEngine(
        canvas,
        config,
        audio,
        ({ score: s, lives: l }) => {
          if (!mounted) return;
          setScore(s);
          setLives(l);
        },
        ({ score: s, victory, wave: w }) => {
          if (!mounted) return;
          onGameOver({ score: s, victory, wave: w, difficulty: config.label });
        }
      );
      engineRef.current = engine;
      engine.start();
    };

    // Obsługa klawisza M – wyciszenie
    const handleKeyM = (e) => {
      if (e.code === 'KeyM') {
        const newMuted = !audioRef.current?.enabled;
        if (audioRef.current) audioRef.current.enabled = !newMuted;
        setMuted(newMuted);
      }
      if (e.code === 'Escape') onBack?.();
    };
    window.addEventListener('keydown', handleKeyM);

    loadSounds();

    return () => {
      mounted = false;
      engineRef.current?.stop();
      window.removeEventListener('keydown', handleKeyM);
    };
  }, [config]);

  // Synchronizacja wave ze stanem silnika
  useEffect(() => {
    const interval = setInterval(() => {
      if (engineRef.current) {
        setWave(engineRef.current.wave);
      }
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.enabled = muted;
      setMuted(!muted);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.gameContainer}>
        <HUD
          score={score}
          lives={lives}
          wave={wave}
          difficulty={config.label}
          difficultyColor={config.color}
          muted={muted}
          onToggleMute={toggleMute}
          onBack={onBack}
        />
        <canvas
          ref={canvasRef}
          id="game-canvas"
          className={styles.canvas}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
        />
      </div>
    </div>
  );
}
