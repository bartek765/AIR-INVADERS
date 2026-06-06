/**
 * Explosion – animacja cząsteczkowego wybuchu.
 * Klasa ES6+ z systemem cząsteczek (particle system).
 */
export class Explosion {
  #particles = [];
  #x;
  #y;
  #type; // 'enemy' | 'player'
  #age = 0;
  #duration;

  constructor(x, y, type = 'enemy') {
    this.#x = x;
    this.#y = y;
    this.#type = type;
    this.#duration = type === 'player' ? 80 : 45;
    this.active = true;
    this.#spawnParticles();
  }

  #spawnParticles() {
    const count = this.#type === 'player' ? 30 : 18;
    const colors = this.#type === 'player'
      ? ['#ff4400', '#ff8800', '#ffcc00', '#ffffff', '#ff0088']
      : ['#ffaa00', '#ff6600', '#ffee00', '#ffffff', '#ff4488'];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.8;
      const speed = 1.5 + Math.random() * 4;
      const size = 2 + Math.random() * (this.#type === 'player' ? 6 : 4);
      this.#particles.push({
        x: this.#x,
        y: this.#y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: 0.015 + Math.random() * 0.02,
        gravity: 0.05,
      });
    }

    // Kilka dużych fragmentów
    const shrapnelCount = this.#type === 'player' ? 8 : 4;
    for (let i = 0; i < shrapnelCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 3;
      this.#particles.push({
        x: this.#x,
        y: this.#y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4 + Math.random() * 5,
        color: '#ffffff',
        alpha: 1,
        decay: 0.025,
        gravity: 0.08,
        isShrapnel: true,
      });
    }
  }

  /**
   * Aktualizuje cząsteczki wybuchu.
   */
  update() {
    this.#age++;
    for (const p of this.#particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.98;
      p.alpha = Math.max(0, p.alpha - p.decay);
      p.size *= 0.98;
    }
    if (this.#age >= this.#duration) {
      this.active = false;
    }
  }

  /**
   * Rysuje wybuch.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (!this.active) return;

    // Flash na początku wybuchu
    if (this.#age < 6) {
      const flashAlpha = (6 - this.#age) / 6 * 0.6;
      ctx.fillStyle = `rgba(255, 255, 200, ${flashAlpha})`;
      const flashR = (6 - this.#age) * 8;
      ctx.beginPath();
      ctx.arc(this.#x, this.#y, flashR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cząsteczki
    for (const p of this.#particles) {
      if (p.alpha <= 0) continue;
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.isShrapnel ? 6 : 4;

      if (p.isShrapnel) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(this.#age * 0.2);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  get isDone() { return !this.active; }
}
