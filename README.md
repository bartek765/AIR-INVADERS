# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
# AIR-INVADERS - Dokumentacja Projektowa

## 1. Opis Projektu
**AIR-INVADERS** to zręcznościowa gra przeglądarkowa inspirowana klasycznym tytułem "Space Invaders". Gracz steruje statkiem kosmicznym na dole ekranu, broniąc Ziemi przed nadciągającymi falami kosmitów. Projekt łączy nostalgiczną mechanikę gier arcade z nowoczesnym podejściem do budowy aplikacji webowych. Gra oferuje dynamiczną rozgrywkę z rosnącym poziomem trudności, system destrukcyjnych osłon, proceduralnie generowany dźwięk oraz oprawę graficzną w stylu retro.

## 2. Technologie i Architektura

Projekt został zrealizowany przy użyciu nowoczesnych narzędzi, z wyraźnym architektonicznym podziałem na warstwę interfejsu (UI) opartą na bibliotece React oraz wydajny silnik gry wykorzystujący natywne API przeglądarki.

### Główny stos technologiczny:
*   **React (v19)** - Odpowiada za cykl życia aplikacji, routing pomiędzy głównymi widokami (Menu, Rozgrywka, Ekran Końcowy) oraz zarządzanie stanem UI i interfejsem nakładkowym (HUD).
*   **Vite** - Błyskawiczny bundler i środowisko deweloperskie zapewniające szybkie przeładowywanie modułów (HMR).
*   **HTML5 Canvas API** - Główne narzędzie renderujące grafikę (obiekty 2D, animacje, pociski). Zapewnia wysoką wydajność działania niezbędną dla logiki gier arcade bez obciążania drzewa DOM.
*   **Web Audio API** - Wykorzystywane do proceduralnej generacji efektów dźwiękowych (strzały, eksplozje) oraz chiptune'owej muzyki w tle w czasie rzeczywistym. Zdejmuje to konieczność pobierania zewnętrznych plików `.mp3` czy `.wav`.
*   **CSS Modules** - System stylizacji gwarantujący lokalny zakres (scoping) klas CSS w komponentach Reacta.

### Struktura katalogów:
```text
/src
├── components/     # Reużywalne komponenty React (np. nakładka HUD)
├── screens/        # Główne widoki SPA: TitleScreen, GameScreen, GameOverScreen
├── game/           # Niezależna logika i silnik gry
│   ├── audio/      # Syntezatory dźwięków i ładowarka audio
│   ├── engine/     # Główna pętla (GameEngine), fizyka, system detekcji kolizji
│   ├── entities/   # Klasy OOP poszczególnych obiektów (Player, Enemy, Shield, itp.)
│   └── constants.js # Globalne stałe, konfiguracja i parametry poziomów trudności
├── App.jsx         # Główny komponent zawiadujący stanem i routingiem gry
└── main.jsx        # Punkt wejścia aplikacji
```

## 3. Mechanika Gry (Co i Jak)

### Przepływ Aplikacji (User Flow)
Aplikacja funkcjonuje jako SPA i płynnie przechodzi między trzema stanami:
1.  **Ekran Tytułowy (Menu)** - Gracz wita się z grą i wybiera jeden z czterech poziomów trudności (*Easy*, *Normal*, *Hard*, *Insane*), który determinuje parametry fizyki.
2.  **Ekran Gry** - Główna pętla renderowana w `<canvas>` pod spodem, z zamontowanym interfejsem w React (HUD wyświetlający w czasie rzeczywistym wynik, liczbę żyć oraz numer fali). Gra przechwytuje zdarzenia klawiatury.
3.  **Ekran Game Over** - Po stracie żyć lub wygranej (przejściu wszystkich przygotowanych mechanik) wyświetla się podsumowanie. Z tego miejsca gracz może powtórzyć grę lub wrócić do menu.

### Szczegóły Rozgrywki
*   **Sterowanie:** Gracz porusza się w osi poziomej za pomocą strzałek na klawiaturze (lub klawiszy A/D) i oddaje strzały klawiszem Spacji. Posiada zaimplementowany mechanizm *cooldown'u* dla strzałów. Klawiszem 'M' można wyciszyć grę.
*   **Przeciwnicy (Invaders):** Ustawieni są w macierzy (domyślnie 4 rzędy na 10 kolumn). Poruszają się synchronicznie horyzontalnie, opadając niżej po odbiciu od krawędzi ekranu. Posiadają własne zachowania sztucznej inteligencji (strzelanie z określoną częstotliwością w stronę gracza). Poszczególne rzędy mają inną punktację.
*   **System Osłon:** Nad graczem znajdują się 4 tarcze (bunkry) zbudowane z bloków, które ulegają destrukcji zarówno od strzałów kosmitów, jak i własnych. Gwarantują one tymczasową ochronę.
*   **Fale:** Gra składa się z kolejnych fal (waves). Po oczyszczeniu planszy z przeciwników gra płynnie przechodzi do następnego poziomu z odświeżoną formacją wroga, bez przerywania rozgrywki.
*   **Warunki Porażki:** Gra kończy się porażką w momencie, w którym gracz straci pulę dostępnych żyć (domyślnie 3) lub jakikolwiek kosmita zdoła zjechać na poziom rzędów obronnych (przekroczy dolną linię ekranu).

## 4. Konfiguracja i Uruchomienie

Aby rozpocząć pracę z projektem na środowisku lokalnym, upewnij się, że masz zainstalowanego Node.js.

**1. Instalacja zależności:**
```bash
npm install
```

**2. Serwer Deweloperski (Development):**
```bash
npm run dev
```
Otworzy to projekt zazwyczaj pod adresem `http://localhost:5173`. Uruchomiony zostaje serwer Vite z obsługą Hot Module Replacement.

**3. Budowa Wersji Produkcyjnej (Build):**
```bash
npm run build
```
Zoptymalizowana, zminifikowana i gotowa do publikacji paczka plików statycznych zostanie wygenerowana do katalogu `/dist`.

**4. Linter (Analiza Jakości Kodu):**
```bash
npm run lint
```
Uruchamia narzędzie ESLint do weryfikacji zgodności składni i stylu kodu.

## 5. Dobre Praktyki w Projekcie
*   **Pętla Gry (Game Loop):** Oparta o `requestAnimationFrame`, co zapewnia synchronizację klatek z odświeżaniem monitora użytkownika (płynne ~60 FPS).
*   **Wydzielenie Stałych:** Podstawowe parametry balansu gry (szerokość ekranu, prędkości ruchu, opóźnienia, rozmiary boxów kolizyjnych) zgromadzone są w pliku `constants.js`. Ułatwia to szybkie testowanie i rebalansowanie tytułu przez Game Designera, bez konieczności ingerencji w twardy kod komponentów.
*   **Separacja Koncernów:** Silnik zarządzający mechaniką nie wie o istnieniu Reacta – komunikacja obywa się poprzez dedykowane *callbacki* przekazywane przy inicjalizacji. Zwiększa to czytelność kodu i ułatwia testowanie logiki.
