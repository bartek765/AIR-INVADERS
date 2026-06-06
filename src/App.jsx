import { useState, useCallback } from 'react';
import TitleScreen from './screens/TitleScreen.jsx';
import GameScreen from './screens/GameScreen.jsx';
import GameOverScreen from './screens/GameOverScreen.jsx';

// Ekrany gry
const SCREEN = {
  TITLE: 'title',
  GAME: 'game',
  GAME_OVER: 'gameover',
};

export default function App() {
  const [screen, setScreen] = useState(SCREEN.TITLE);
  const [gameConfig, setGameConfig] = useState(null);
  const [gameResult, setGameResult] = useState(null);

  const handleStart = useCallback((config) => {
    setGameConfig(config);
    setScreen(SCREEN.GAME);
  }, []);

  const handleGameOver = useCallback((result) => {
    setGameResult(result);
    setScreen(SCREEN.GAME_OVER);
  }, []);

  const handleRestart = useCallback(() => {
    setScreen(SCREEN.GAME);
  }, []);

  const handleMenu = useCallback(() => {
    setGameConfig(null);
    setGameResult(null);
    setScreen(SCREEN.TITLE);
  }, []);

  return (
    <>
      {screen === SCREEN.TITLE && (
        <TitleScreen onStart={handleStart} />
      )}
      {screen === SCREEN.GAME && gameConfig && (
        <GameScreen
          config={gameConfig}
          onGameOver={handleGameOver}
          onBack={handleMenu}
        />
      )}
      {screen === SCREEN.GAME_OVER && (
        <GameOverScreen
          result={gameResult}
          onRestart={handleRestart}
          onMenu={handleMenu}
        />
      )}
    </>
  );
}
