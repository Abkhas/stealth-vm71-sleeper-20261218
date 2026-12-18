// Conductors you can learn: each has a named rhythm printed on their body.
// Odile hunts prints, Milo turns fast, Bruno nods off, Sable hears running.
export const CONDUCTORS = [
  { name: "ODILE", wary: 76, rhythm: "hunts prints", period: 5.2, range: 430, halfAngle: 0.42, coat: "#a52a2a", home: [800, 250], sweep: 0.9 },
  { name: "MILO", wary: 34, rhythm: "turns 1.4 s", period: 1.4, range: 300, halfAngle: 0.38, coat: "#b8860b", home: [330, 180], sweep: 1.6 },
  { name: "BRUNO", wary: 12, rhythm: "nods 0.8 s", period: 0.8, range: 240, halfAngle: 0.34, coat: "#2456a6", home: [180, 330], sweep: 0.5 },
  { name: "SABLE", wary: 48, rhythm: "hears running", period: 2.3, range: 320, halfAngle: 0.4, coat: "#14532d", home: [700, 360], sweep: 1.1 },
];
export function conductorAngle(c, t, sway) {
  // Train sway bends every cone the same way every swayPeriod seconds:
  // a timing window you can ride, printed on the cover as "sway bends cones".
  const base = Math.PI + Math.sin(t * (Math.PI * 2 / c.period)) * c.sweep;
  return base + sway;
}
export function swayAt(t, period) {
  return Math.sin(t * Math.PI * 2 / period) * 0.16;
}
export function inCone(c, angle, x, y) {
  const dx = x - c.home[0], dy = y - c.home[1];
  const dist = Math.hypot(dx, dy);
  if (dist > c.range || dist < 8) return 0;
  let diff = Math.atan2(dy, dx) - angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > c.halfAngle) return 0;
  return 1 - dist / c.range;
}
export function forecastArc(c, t, swayPeriod) {
  // Dashed dots: where this conductor's cone will point next second.
  const pts = [];
  for (let i = 0; i < 9; i++) {
    const a = conductorAngle(c, t + i * 0.14, swayAt(t + i * 0.14, swayPeriod));
    pts.push([c.home[0] + Math.cos(a) * 92, c.home[1] + Math.sin(a) * 92]);
  }
  return pts;
}
