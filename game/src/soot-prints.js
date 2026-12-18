// Soot prints: running lays dark prints Odile can read; tiptoeing lays
// faint ones; the steam vent sweep washes a band of floor pale again.
export class SootPrints {
  constructor() { this.pts = []; this.stepAcc = 0; }
  lay(x, y, running, dt, speed) {
    this.stepAcc += speed * dt;
    if (this.stepAcc < 26) return;
    this.stepAcc = 0;
    this.pts.push({ x, y, alpha: running ? 0.92 : 0.4, side: this.pts.length % 2 });
    if (this.pts.length > 42) this.pts.shift();
  }
  washBand(x0, x1) {
    let washed = 0;
    for (const p of this.pts) if (p.x >= x0 && p.x <= x1 && p.alpha > 0.25) { p.alpha = 0.18; washed++; }
    return washed;
  }
  fade(dt) { for (const p of this.pts) p.alpha = Math.max(0.1, p.alpha - dt * 0.012); }
  darkest() { return this.pts.reduce((m, p) => Math.max(m, p.alpha), 0); }
}
