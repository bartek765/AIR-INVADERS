# VOID RAIDERS

Kosmiczna gra arcade zbudowana w React + Canvas, inspirowana klasykiem „Space Invaders". Steruj statkiem raiderskim, eliminuj fale wrogich jednostek i broń orbitalnej strefy obronnej.

## Stos technologiczny

| Technologia | Zastosowanie |
|---|---|
| **React 19** | Zarządzanie widokami (SPA), przejścia między ekranami, nakładka HUD |
| **Vite** | Bundler i serwer deweloperski z natychmiastowym odświeżaniem (HMR) |
| **HTML5 Canvas API** | Renderowanie grafiki 2D w czasie rzeczywistym (statki, pociski, efekty) |
| **Web Audio API** | Proceduralna synteza efektów dźwiękowych i muzyki chiptune |
| **CSS Modules** | Hermetyzacja stylów na poziomie komponentów |

## Architektura projektu

```text
/src
├── components/     # Elementy UI wielokrotnego użytku (HUD)
├── screens/        # Widoki SPA: TitleScreen, GameScreen, GameOverScreen
├── game/           # Autonomiczny silnik gry
│   ├── audio/      # Syntezatory dźwięku i menadżer audio
│   ├── engine/     # Pętla główna (GameEngine), fizyka, kolizje AABB
│   ├── entities/   # Obiekty gry (Player, Enemy, Shield, Bullet, Explosion)
│   └── constants.js # Parametry konfiguracyjne i presety trudności
├── App.jsx         # Komponent nadrzędny – routing stanów
└── main.jsx        # Punkt wejścia
```

## Jak grać

### Sterowanie
| Klawisz | Akcja |
|---|---|
| `← →` lub `A/D` | Ruch statku w osi horyzontalnej |
| `SPACE` | Strzał laserowy |
| `M` | Wyciszenie / przywrócenie dźwięku |
| `ESC` | Powrót do menu |

### Zasady rozgrywki
- **Formacja wrogów**: 4 rzędy × 10 kolumn – różne typy jednostek z różną punktacją
- **Tarcze ochronne**: 4 bariery nad pozycją gracza, niszczone przez oba typy pocisków
- **Fale**: Po oczyszczeniu ekranu z przeciwników, pojawia się kolejna fala o zwiększonej szybkości
- **Porażka**: Utrata 3 żyć lub dotarcie wrogów do strefy obronnej
- **Poziomy trudności**: Easy, Normal, Hard, Insane – wpływają na prędkości i częstotliwość ostrzału

## Uruchomienie

### Wymagania
- Node.js (zalecana wersja LTS)

### Instalacja i start
```bash
# Pobranie zależności
npm install

# Uruchomienie serwera deweloperskiego
npm run dev
```
Aplikacja będzie dostępna pod adresem `http://localhost:5173`.

### Budowanie wersji produkcyjnej
```bash
npm run build
```
Wynikowe pliki statyczne trafią do katalogu `/dist`.

### Analiza kodu
```bash
npm run lint
```

## Dobre praktyki zastosowane w projekcie

- **Pętla gry** oparta na `requestAnimationFrame` – synchronizacja z częstotliwością odświeżania monitora
- **Centralizacja konfiguracji** – wszystkie parametry balansu zgromadzone w `constants.js`
- **Izolacja silnika** – klasa `GameEngine` nie posiada zależności od Reacta; komunikacja przez callbacki
- **Proceduralne audio** – efekty i muzyka generowane w locie, zero zewnętrznych plików dźwiękowych
