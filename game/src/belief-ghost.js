// The belief ghost: Odile searches where your soot prints say you went,
// not where you are. Wash the prints or toss a suitcase and she walks wrong.
export class BeliefGhost {
  constructor() { this.x = 560; this.y = 380; this.remembered = false; this.route = []; }
  updateFromPrints(prints) {
    const dark = prints.filter((p) => p.alpha > 0.45);
    if (!dark.length) return false;
    const last = dark[dark.length - 1];
    if (Math.hypot(last.x - this.x, last.y - this.y) > 24) {
      this.route.push([this.x, this.y]);
      if (this.route.length > 6) this.route.shift();
      this.x = last.x; this.y = last.y; this.remembered = true;
      return true;
    }
    return false;
  }
  dragTo(x, y) { // tossed suitcase: ghost dragged to the noise
    this.route.push([this.x, this.y]);
    this.x = x; this.y = y; this.remembered = true;
  }
  label() { return "ODILE thinks: HERE ?"; }
  memoryLabel() { return this.remembered ? "ODILE remembers · route changed" : "ODILE follows prints"; }
}
