// The priced post decision, printed on signs in the scene:
// BANK 6 seen 0% keep $180, or CARRY 12 seen 18% for $360, caught = lose all.
export const POST = {
  bank: { key: "1", letters: 6, seen: 0, dollars: 180, label: "1 BANK 6 · seen 0%", sub: "$180 safe" },
  carry: { key: "2", letters: 12, seen: 18, dollars: 360, label: "2 CARRY 12 · seen 18%", sub: "$360 · caught = lose all" },
  wait: { key: "3", toll: 20, label: "3 WAIT vent 2.6 s · toll -$20", sub: "steam washes prints" },
  toss: { key: "T", cost: 15, label: "T toss suitcase -$15" },
  vent: { key: "V", cost: 10, label: "V open vent -$10" },
};
export function settle(choice, caught, spent) {
  if (caught) return { dollars: 0, text: "caught = lose all" };
  const base = choice === "carry" ? POST.carry.dollars : POST.bank.dollars;
  return { dollars: Math.max(0, base - spent), text: choice === "carry" ? "carried 12 unseen" : "banked 6 safe" };
}
export function gradeFor(waryPeak, wakePeak, seconds, par) {
  if (waryPeak <= 76 && wakePeak < 50 && seconds <= par) return "S";
  if (waryPeak <= 85) return "A";
  if (waryPeak <= 95) return "B";
  return "C";
}
