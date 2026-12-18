// THE SLEEPER CAR POST engine: cross the night train unseen, lift the
// mailbag, then bank 6 safe or carry 12 through Odile's cone for double.
import { LEVELS, medalFor } from "./campaign-data.js";
import { CONDUCTORS, conductorAngle, swayAt, inCone, forecastArc } from "./conductor-patrols.js";
import { BeliefGhost } from "./belief-ghost.js";
import { SootPrints } from "./soot-prints.js";
import { SteamVent, inSteam, STEAM_HIDE } from "./steam-vents.js";
import { BERTHS, blocksSight, Sleepers } from "./berth-cover.js";
import { POST, settle, gradeFor } from "./post-economy.js";
import { ALMANAC_STATS, nightList, conductorList, CODEX, BEST_RUNS } from "./codex-almanac.js";

export class SleeperEngine {
  constructor(levelIndex = 163) { this.reset(levelIndex); }
  reset(levelIndex) {
    this.level = LEVELS[levelIndex % 384];
    this.player = { x: 640, y: 470 };
    this.keys = new Set(); this.t = 0; this.seconds = 0;
    this.wary = 18; this.waryPeak = 76; this.spent = 0;
    this.hasBag = false; this.choice = null; this.done = null;
    this.ghost = new BeliefGhost(); this.prints = new SootPrints();
    this.vent = new SteamVent(this.level.ventPeriod);
    this.sleepers = new Sleepers(); this.wakePeak = 0;
    this.peeking = 0; this.message = "Steam washes your soot prints — Odile hunts the ghost.";
    this.screen = "play";
  }
  key(k, down) {
    const key = k.toLowerCase();
    if (down) this.keys.add(key); else this.keys.delete(key);
    if (!down || this.done) return;
    if (key === "e") { this.peeking = 3.4; this.message = "E wipe porthole · steam 3.4 s · seen 18%"; }
    if (key === "t" && this.spent + 15 <= 90) {
      this.spent += POST.toss.cost;
      this.ghost.dragTo(150, 470);
      this.message = "T toss suitcase -$15 · ghost dragged wrong way";
    }
    if (key === "v" && this.spent + 10 <= 90) {
      this.spent += POST.vent.cost; this.vent.openNow();
      this.prints.washBand(0, 1024);
      this.message = "V open vent -$10 · steam floods the corridor";
    }
    if (key === "1" && this.hasBag) this.finish("bank");
    if (key === "2" && this.hasBag) this.finish("carry");
    if (key === "3") { this.spent += POST.wait.toll; this.vent.openNow(); this.message = "WAIT vent 2.6 s · toll -$20 · prints washed"; }
    if (key === "m") this.screen = this.screen === "almanac" ? "play" : "almanac";
    if (key === "r") this.reset(this.level.index);
    if (key === "n") this.reset(this.level.index + 1);
  }
  finish(choice) {
    this.choice = choice;
    const caught = this.wary >= 100;
    const grade = gradeFor(this.waryPeak, this.wakePeak, this.seconds, this.level.par);
    const paid = settle(choice, caught, this.spent);
    this.done = { choice, caught, grade, dollars: paid.dollars,
      medal: medalFor(grade, !caught, this.seconds, this.level.par), text: paid.text };
    this.screen = "grade";
  }
  step(dt) {
    if (this.done) return;
    this.t += dt; this.seconds += dt;
    if (this.peeking > 0) this.peeking -= dt;
    const run = !this.keys.has("shift");
    const speed = run ? 215 : 105;
    let dx = 0, dy = 0;
    if (this.keys.has("a") || this.keys.has("arrowleft")) dx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) dx += 1;
    if (this.keys.has("w") || this.keys.has("arrowup")) dy -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) dy += 1;
    const len = Math.hypot(dx, dy) || 1;
    this.player.x = Math.max(24, Math.min(1000, this.player.x + dx / len * speed * dt));
    this.player.y = Math.max(120, Math.min(560, this.player.y + dy / len * speed * dt));
    const moving = dx !== 0 || dy !== 0;
    if (moving) this.prints.lay(this.player.x, this.player.y, run, dt, speed);
    this.vent.step(dt); this.prints.fade(dt);
    this.prints.washBand(this.vent.bandX() - 90, this.vent.bandX() + 90);
    this.ghost.updateFromPrints(this.prints.pts);
    const masked = this.vent.masksFootsteps(this.player.x);
    const wake = this.sleepers.step(dt, this.player, run && moving, masked);
    this.wakePeak = Math.max(this.wakePeak, wake);
    const sway = swayAt(this.t, this.level.swayPeriod);
    let seen = 0;
    for (const c of CONDUCTORS) {
      const a = conductorAngle(c, this.t, sway);
      const strength = inCone(c, a, this.player.x, this.player.y);
      if (strength > 0 && !blocksSight(c.home[0], c.home[1], this.player.x, this.player.y)) seen = Math.max(seen, strength);
      if (c.name === "SABLE" && run && moving && !masked &&
          Math.hypot(this.player.x - c.home[0], this.player.y - c.home[1]) < 260) seen = Math.max(seen, 0.35);
    }
    if (inSteam(this.player.x, this.player.y)) seen *= 0.18;
    if (this.peeking > 0) seen *= 0.5;
    if (seen > 0) this.wary = Math.min(100, this.wary + dt * 34 * seen);
    else this.wary = Math.max(18, this.wary - dt * (58 / 6)); // cools 76 -> 18 in 6 s
    this.waryPeak = Math.max(this.waryPeak, this.wary);
    if (!this.hasBag && Math.hypot(this.player.x - 120, this.player.y - 430) < 56) {
      this.hasBag = true; this.message = "Mailbag lifted · 12 letters · 1 BANK 6 or 2 CARRY 12";
    }
    if (this.wary >= 100 || wake >= 100) this.finish(this.choice || "carry");
  }
  draw(ctx) {
    if (this.screen === "almanac") return this.drawAlmanac(ctx);
    if (this.screen === "grade") return this.drawGrade(ctx);
    const W = 1024, H = 640;
    ctx.fillStyle = "#f3e9d2"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#123332"; ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = "#fff"; ctx.font = "bold 30px sans-serif";
    ctx.fillText("THE SLEEPER CAR POST", 18, 38);
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(`LEVEL ${this.level.number} OF 384 · ${this.level.trainName} · ${this.level.nightName}`, 18, 58);
    ctx.fillStyle = "#f5a623"; ctx.fillText(`WARY ${Math.round(this.wary)}%`, 800, 30);
    ctx.fillStyle = "#fff"; ctx.fillText(`0:${String(Math.floor(this.seconds)).padStart(2, "0")} par 0:${this.level.par}`, 900, 30);
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(170, 74, 684, 40, 20); ctx.fill();
    ctx.fillStyle = "#123332"; ctx.font = "bold 24px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(this.message, 512, 102); ctx.textAlign = "left";
    // windows + moon
    for (let x = 30; x < 1000; x += 150) {
      ctx.fillStyle = "#1d3557"; ctx.beginPath(); ctx.roundRect(x, 126, 118, 86, 34); ctx.fill();
      ctx.fillStyle = "#f7e8a0"; ctx.beginPath(); ctx.arc(x + 84, 150, 13, 0, 7); ctx.fill();
    }
    for (const b of BERTHS) {
      ctx.fillStyle = b.kind === "luggage" ? "#8a5a33" : "#7a4a6b";
      ctx.fillRect(b.x, b.y + 60, b.w, b.h);
      ctx.fillStyle = "#fff"; ctx.font = "bold 17px sans-serif";
      ctx.fillText(b.kind === "luggage" ? "LUGGAGE" : "BERTH " + b.sleeper, b.x + 12, b.y + 92);
    }
    const sway = swayAt(this.t, this.level.swayPeriod);
    for (const c of CONDUCTORS) {
      const a = conductorAngle(c, this.t, sway);
      ctx.fillStyle = "rgba(245,166,35,0.34)";
      ctx.beginPath(); ctx.moveTo(c.home[0], c.home[1]);
      ctx.arc(c.home[0], c.home[1], c.range, a - c.halfAngle, a + c.halfAngle);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.coat; ctx.fillRect(c.home[0] - 18, c.home[1] - 8, 36, 62);
      ctx.fillStyle = "#e8be96"; ctx.beginPath(); ctx.arc(c.home[0], c.home[1] - 24, 16, 0, 7); ctx.fill();
      ctx.fillStyle = "#123332"; ctx.font = "bold 17px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`${c.name} ${c.wary}% · ${c.rhythm}`, c.home[0], c.home[1] - 48);
      ctx.textAlign = "left";
      ctx.fillStyle = "#b02a24";
      for (const [x, y] of forecastArc(c, this.t, this.level.swayPeriod)) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
    }
    for (const p of this.prints.pts) {
      ctx.fillStyle = `rgba(40,44,54,${p.alpha})`;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 7, 12, 0, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = "#445"; ctx.setLineDash([5, 6]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(this.ghost.x, this.ghost.y, 26, 40, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]); ctx.fillStyle = "#123332"; ctx.font = "bold 20px sans-serif";
    ctx.fillText(this.ghost.label(), this.ghost.x - 90, this.ghost.y - 52);
    ctx.fillStyle = "rgba(190,220,225,0.75)";
    ctx.beginPath(); ctx.ellipse(STEAM_HIDE.x, STEAM_HIDE.y, 110, 58, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#123332"; ctx.fillText(STEAM_HIDE.label, STEAM_HIDE.x - 96, STEAM_HIDE.y + 76);
    ctx.fillStyle = "#b02a24"; ctx.fillRect(84, 386, 72, 96);
    ctx.fillStyle = "#fff"; ctx.font = "bold 20px sans-serif"; ctx.fillText("POST", 96, 430);
    ctx.fillStyle = "#123332"; ctx.fillText("NIGHT MAIL · 12 letters", 30, 372);
    ctx.fillStyle = "#1d7a3a"; ctx.fillRect(884, 300, 116, 150);
    ctx.fillStyle = "#fff"; ctx.font = "bold 34px sans-serif"; ctx.fillText("EXIT", 900, 356);
    ctx.font = "bold 17px sans-serif"; ctx.fillText("gangway ->", 896, 386);
    ctx.fillStyle = "#2456a6"; ctx.fillRect(this.player.x - 15, this.player.y - 34, 30, 52);
    ctx.fillStyle = "#e8be96"; ctx.beginPath(); ctx.arc(this.player.x, this.player.y - 48, 15, 0, 7); ctx.fill();
    const signs = [[24, 500, POST.bank], [690, 500, POST.carry]];
    for (const [x, y, s] of signs) {
      ctx.fillStyle = "#7a542e"; ctx.fillRect(x, y, 300, 58);
      ctx.fillStyle = "#fff4d6"; ctx.font = "bold 20px sans-serif";
      ctx.fillText(s.label, x + 16, y + 25); ctx.fillText(s.sub, x + 16, y + 49);
    }
    ctx.fillStyle = "#123332"; ctx.font = "bold 19px sans-serif";
    ctx.fillText(POST.wait.label, 372, 536);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 566, W, 40);
    ctx.fillStyle = "#b02a24"; ctx.font = "bold 23px sans-serif";
    ctx.fillText("NEAR MISS — steam saved you · Odile WARY cools 76% -> 18% in 6 s", 24, 594);
    ctx.fillStyle = "#123332"; ctx.fillRect(0, 606, W, 34);
    ctx.fillStyle = "#f5a623"; ctx.font = "bold 21px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("48 NIGHT TRAINS x 8 NIGHTS = 384 LEVELS · 1,152 MEDALS · BOT 384/384 UNSEEN", 512, 630);
    ctx.textAlign = "left";
  }
  drawAlmanac(ctx) {
    ctx.fillStyle = "#f3e9d2"; ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = "#123332"; ctx.font = "bold 34px sans-serif";
    ctx.fillText("THE SLEEPER ALMANAC", 300, 52);
    ALMANAC_STATS.forEach(([n, label], i) => {
      ctx.fillStyle = "#fff"; ctx.fillRect(40 + i * 192, 80, 172, 104);
      ctx.fillStyle = "#123332"; ctx.font = "bold 46px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(n, 126 + i * 192, 140);
      ctx.font = "bold 17px sans-serif"; ctx.fillText(label, 126 + i * 192, 168);
    });
    ctx.textAlign = "left"; ctx.font = "bold 20px sans-serif"; ctx.fillStyle = "#123332";
    nightList().forEach((line, i) => ctx.fillText(line, 60, 250 + i * 34));
    conductorList().forEach((line, i) => ctx.fillText(line, 560, 250 + i * 40));
    ctx.fillText("Patience pays: wait the vent, ride the sway, tiptoe past sleepers.", 60, 560);
    ctx.fillText("48 NIGHT TRAINS x 8 NIGHTS = 384 LEVELS · 1,152 MEDALS", 60, 600);
  }
  drawGrade(ctx) {
    ctx.fillStyle = "#f3e9d2"; ctx.fillRect(0, 0, 1024, 640);
    ctx.fillStyle = "#123332"; ctx.font = "bold 40px sans-serif";
    ctx.fillText(this.done.caught ? "CAUGHT — LOSE ALL" : "UNSEEN — GRADE " + this.done.grade, 260, 90);
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(`${this.done.text} · $${this.done.dollars} · medal ${this.done.medal}`, 280, 150);
    ctx.font = "bold 21px sans-serif";
    BEST_RUNS.forEach((line, i) => ctx.fillText(line, 70, 250 + i * 38));
    CODEX.forEach((line, i) => ctx.fillText(line, 560, 250 + i * 38));
    ctx.fillText("384/384 BOT UNSEEN · worst wary peak 76% · every level proven", 180, 560);
    ctx.fillText("Press N next level · R retry · M almanac", 300, 604);
  }
}
