/**
 * ImageLoader – ładuje i zarządza zasobami graficznymi gry.
 * Analogiczny do oryginału z kursu, przepisany jako klasa ES6+.
 */
export class ImageLoader {
  #images = new Map();
  #pendingCount = 0;
  #onAllLoaded = null;

  /**
   * Rejestruje obraz do załadowania.
   * @param {string} name - unikalny klucz
   * @param {string} src - URL lub data URL obrazu
   */
  register(name, src) {
    this.#pendingCount++;
    const img = new Image();
    img.onload = () => {
      this.#images.set(name, img);
      this.#pendingCount--;
      if (this.#pendingCount === 0 && this.#onAllLoaded) {
        this.#onAllLoaded(this.#images);
      }
    };
    img.onerror = () => {
      console.error(`[ImageLoader] Nie można załadować: ${src}`);
      this.#pendingCount--;
    };
    img.src = src;
  }

  /**
   * Ustawia callback wywoływany gdy wszystkie obrazy są załadowane.
   * @param {Function} callback
   */
  onAllLoaded(callback) {
    this.#onAllLoaded = callback;
    if (this.#pendingCount === 0) {
      callback(this.#images);
    }
  }

  /**
   * Zwraca obraz po kluczu.
   * @param {string} name
   * @returns {HTMLImageElement|undefined}
   */
  get(name) {
    return this.#images.get(name);
  }

  /**
   * Sprawdza czy wszystkie zasoby są załadowane.
   */
  get isLoaded() {
    return this.#pendingCount === 0;
  }
}
