// Berth cover: bunks, luggage racks and curtains break line of sight.
// Sleeping passengers wake if you run past: wake 22% a pass, tiptoe is safe.
export const BERTHS = [
  { x: 40, y: 150, w: 210, h: 92, kind: "berth", sleeper: "Z z" },
  { x: 290, y: 150, w: 210, h: 92, kind: "berth", sleeper: "Z z" },
  { x: 540, y: 150, w: 210, h: 92, kind: "luggage", sleeper: "" },
  { x: 40, y: 300, w: 180, h: 84, kind: "curtain", sleeper: "Z z" },
  { x: 760, y: 150, w: 220, h: 92, kind: "berth", sleeper: "Z z" },
];
export function blocksSight(x0, y0, x1, y1) {
  for (const b of BERTHS) {
    for (let i = 1; i < 12; i++) {
      const x = x0 + (x1 - x0) * i / 12, y = y0 + (y1 - y0) * i / 12;
      if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return true;
    }
  }
  return false;
}
export class Sleepers {
  constructor() { this.wake = 0; this.cool = 0; }
  step(dt, player, running, masked) {
    const near = BERTHS.some((b) => b.sleeper &&
      player.x > b.x - 30 && player.x < b.x + b.w + 30 && Math.abs(player.y - (b.y + b.h)) < 70);
    if (near && running && !masked) this.wake = Math.min(100, this.wake + dt * 22);
    else this.wake = Math.max(0, this.wake - dt * 9);
    return this.wake;
  }
  label() { return "sleepers wake 22% if you run"; }
}
