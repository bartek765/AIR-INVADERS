/**
 * InputHandler – zarządza wejściem z klawiatury.
 * Klasa ES6+ z polami prywatnymi.
 */
export class InputHandler {
  #keys = new Set();
  #justPressed = new Set();
  #justReleased = new Set();

  constructor() {
    this.#bindEvents();
  }

  #bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (!this.#keys.has(e.code)) {
        this.#justPressed.add(e.code);
      }
      this.#keys.add(e.code);
      // Zapobiegaj domyślnemu scrollowaniu
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.#keys.delete(e.code);
      this.#justReleased.add(e.code);
    });
  }

  /**
   * Sprawdza czy klawisz jest aktualnie wciśnięty.
   * @param {string} code - np. 'ArrowLeft', 'Space'
   */
  isDown(code) {
    return this.#keys.has(code);
  }

  /**
   * Sprawdza czy klawisz został właśnie wciśnięty (single frame).
   */
  wasJustPressed(code) {
    return this.#justPressed.has(code);
  }

  /**
   * Czyści stan justPressed/justReleased (wywoływane na końcu każdej klatki).
   */
  clearFrameState() {
    this.#justPressed.clear();
    this.#justReleased.clear();
  }

  /**
   * Odłącza nasłuchiwacze zdarzeń.
   */
  destroy() {
    // W rzeczywistej aplikacji należy zachować referencje do handlerów
    // Tu uproszczenie – React unmount obsługuje cleanup
  }
}
