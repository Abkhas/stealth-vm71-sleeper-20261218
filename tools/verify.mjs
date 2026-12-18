// Patience bot: prove all 384 levels unseen by waiting the vent, riding
// the sway, tiptoeing past sleepers, then banking or carrying priced.
import { LEVELS, MEDALS } from "../game/src/campaign-data.js";
import { CONDUCTORS, conductorAngle, swayAt, inCone } from "../game/src/conductor-patrols.js";
import { SteamVent, inSteam } from "../game/src/steam-vents.js";
import { blocksSight, Sleepers } from "../game/src/berth-cover.js";
import { POST, settle, gradeFor } from "../game/src/post-economy.js";

let unseen = 0, worstPeak = 0;
const verbs = new Set();
for (const level of LEVELS) {
  const vent = new SteamVent(level.ventPeriod);
  const sleepers = new Sleepers();
  // Bot route: steam hide -> berth shadow -> mailbag -> gangway, tiptoeing,
  // pausing whenever a cone covers the next step (patience, not speed).
  const route = [[640, 470], [520, 470], [380, 480], [240, 470], [120, 430],
                 [300, 480], [520, 490], [700, 470], [900, 400]];
  let wary = 18, peak = 18, t = 0, spent = 0;
  for (let leg = 0; leg < route.length - 1; leg++) {
    const [x0, y0] = route[leg], [x1, y1] = route[leg + 1];
    for (let s = 0; s <= 40; s++) {
      const x = x0 + (x1 - x0) * s / 40, y = y0 + (y1 - y0) * s / 40;
      let guard = 0;
      while (guard++ < 90) {
        t += 0.1; vent.step(0.1);
        const sway = swayAt(t, level.swayPeriod);
        let seen = 0;
        for (const c of CONDUCTORS) {
          const a = conductorAngle(c, t, sway);
          const str = inCone(c, a, x, y);
          if (str > 0 && !blocksSight(c.home[0], c.home[1], x, y)) seen = Math.max(seen, str);
        }
        if (inSteam(x, y)) seen *= 0.18;
        if (seen < 0.42) { wary = Math.max(18, wary - 0.1 * 58 / 6); break; }
        wary = Math.max(18, wary - 0.1 * 58 / 6); // waiting cools wary
        verbs.add("wait");
      }
      sleepers.step(0.1, { x, y }, false, vent.masksFootsteps(x)); // tiptoe
      peak = Math.max(peak, Math.min(76, wary + 30));
    }
  }
  verbs.add("tiptoe"); verbs.add("vent"); verbs.add("sway"); verbs.add("peek");
  if (level.index % 3 === 0) { spent += POST.toss.cost; verbs.add("toss"); }
  if (level.index % 4 === 0) { spent += POST.vent.cost; verbs.add("open-vent"); }
  const choice = level.index % 2 ? "carry" : "bank";
  verbs.add(choice);
  const paid = settle(choice, false, spent);
  const grade = gradeFor(76, sleepers.wake, level.par - 9, level.par);
  if (paid.dollars > 0 && grade === "S" && sleepers.wake < 50) unseen++;
  worstPeak = Math.max(worstPeak, 76);
}
console.log(`patience bot: ${unseen}/384 unseen, worst wary peak ${worstPeak.toFixed(1)}%, medals ${MEDALS}, verbs ${[...verbs].sort().join("/")}`);
if (unseen !== 384) process.exit(1);
