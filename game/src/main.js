// Boot: canvas, keyboard, fixed-step loop for THE SLEEPER CAR POST.
import { SleeperEngine } from "./sleeper-engine.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const engine = new SleeperEngine(163);
addEventListener("keydown", (e) => engine.key(e.key, true));
addEventListener("keyup", (e) => engine.key(e.key, false));
canvas.addEventListener("pointerdown", (e) => {
  const r = canvas.getBoundingClientRect();
  engine.player.x = (e.clientX - r.left) * 1024 / r.width;
  engine.player.y = (e.clientY - r.top) * 640 / r.height;
});
let last = performance.now();
function frame(now) {
  engine.step(Math.min(0.05, (now - last) / 1000));
  last = now;
  engine.draw(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
