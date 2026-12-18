// Almanac + codex: the breadth shot. 48 trains, 8 nights, 20 car kinds,
// route planner, best runs, and what the night taught you.
import { NIGHTS, CAR_KINDS } from "./campaign-data.js";
import { CONDUCTORS } from "./conductor-patrols.js";
export const ALMANAC_STATS = [
  ["384", "LEVELS"], ["48", "NIGHT TRAINS"], ["8", "NIGHTS"],
  ["20", "CAR KINDS"], ["1,152", "MEDALS"],
];
export function nightList() {
  return NIGHTS.map((n, i) => `${i + 1}. ${n} · vent ${(2.6).toFixed(1)} s · sway ${(7 - (i % 3) * 0.5).toFixed(1)} s`);
}
export function conductorList() {
  return CONDUCTORS.map((c) => `${c.name} ${c.wary}% · ${c.rhythm}`);
}
export function carKindCount() { return CAR_KINDS.length; }
export const CODEX = [
  "Prints are a letter Odile reads.",
  "Steam washes the page blank.",
  "Sway bends every cone at once.",
  "Sleepers wake at a run, not a tiptoe.",
  "Bank is safe, carry is the gamble.",
];
export const BEST_RUNS = [
  "1. Velvet Sleeper · wary 64% · 0:41 · grade S",
  "2. Copper Night Mail · wary 71% · 0:43 · grade S",
  "3. Moonlit Limited · wary 76% · 0:47 · grade S",
];
