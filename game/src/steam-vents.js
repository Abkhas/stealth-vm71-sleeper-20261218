// Steam vents: a sweep crosses the corridor every 2.6 s, washing prints
// and masking footsteps. Waiting for it costs a $20 toll at the post.
export class SteamVent {
  constructor(period = 2.6) { this.period = period; this.t = 0; this.forced = 0; }
  step(dt) { this.t += dt; if (this.forced > 0) this.forced -= dt; }
  phase() { return (this.t % this.period) / this.period; }
  bandX(width = 1024) { return this.phase() * (width + 240) - 120; }
  active() { return this.forced > 0 || this.phase() < 0.72; }
  openNow() { this.forced = 1.6; this.t = 0; } // V: open vent, -$10
  label() { return "vent sweep 2.6 s"; }
  masksFootsteps(x, width = 1024) { return this.active() && Math.abs(x - this.bandX(width)) < 130; }
}
export const STEAM_HIDE = { x: 640, y: 430, r: 86, label: "YOU · hidden in steam" };
export function inSteam(x, y) {
  return Math.hypot(x - STEAM_HIDE.x, y - STEAM_HIDE.y) < STEAM_HIDE.r;
}
