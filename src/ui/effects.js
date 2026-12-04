// Visual effects on the character stage: lick FX, wobble, orbiting helpers.
import { SKILLS } from "../data/skills.js";
import { skillLevel } from "../core/stats.js";
import { formatNum, pickRandom } from "../utils.js";
import { dom } from "./dom.js";

let wobbleTimer = null;
let orbitAngle = 0;
let orbitNodes = [];

export function spawnLickFX(stageX, stageY, amount, isFever, isCrit = false) {
  // 1. Tongue swoop
  const tongueClone = dom.tongueTemplate.content.firstElementChild.cloneNode(true);
  tongueClone.style.left = `${stageX}px`;
  tongueClone.style.top = `${stageY}px`;
  dom.fxLayer.appendChild(tongueClone);
  setTimeout(() => tongueClone.remove(), 380);

  // 2. Wet splash highlight
  const splash = document.createElement("div");
  splash.className = "lick-splash";
  splash.style.left = `${stageX}px`;
  splash.style.top = `${stageY}px`;
  dom.fxLayer.appendChild(splash);
  setTimeout(() => splash.remove(), 440);

  // 3. Floating +N text
  const floatEl = document.createElement("div");
  floatEl.className = `float-num${isFever || isCrit ? " crit" : ""}`;
  floatEl.textContent = `${isCrit ? "💥 暴擊！" : ""}+${formatNum(amount)} 舔`;
  floatEl.style.left = `${stageX + (Math.random() * 24 - 12)}px`;
  floatEl.style.top = `${stageY - 12}px`;
  dom.fxLayer.appendChild(floatEl);
  setTimeout(() => floatEl.remove(), 800);

  // 4. Cute droplets / hearts / stars
  const icons = isFever ? ["✨", "💖", "👅", "💦", "🔥"] : ["💦", "✨", "💗"];
  const count = isFever ? 4 : 2;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.textContent = pickRandom(icons);
    p.style.left = `${stageX}px`;
    p.style.top = `${stageY}px`;
    p.style.setProperty("--tx", `${(Math.random() - 0.5) * 110}px`);
    p.style.setProperty("--ty", `${-25 - Math.random() * 75}px`);
    p.style.setProperty("--rot", `${(Math.random() - 0.5) * 90}deg`);
    dom.fxLayer.appendChild(p);
    setTimeout(() => p.remove(), 680);
  }

  // 5. Wet glisten drop on Chococar himself
  if (Math.random() < 0.45) {
    const drop = document.createElement("span");
    drop.className = "wet-drop";
    drop.textContent = "💧";
    drop.style.left = `${30 + Math.random() * 40}%`;
    drop.style.top = `${32 + Math.random() * 34}%`;
    dom.wetSparkles.appendChild(drop);
    setTimeout(() => drop.remove(), 1200);
  }
}

export function triggerWobble(normX) {
  const tilt = (normX - 0.5) * 14;
  const scaleX = 1.07 + Math.random() * 0.03;
  const scaleY = 0.91 - Math.random() * 0.03;

  dom.rig.classList.add("licked");
  dom.rig.style.transform = `scale(${scaleX.toFixed(2)}, ${scaleY.toFixed(2)}) rotate(${tilt.toFixed(1)}deg)`;

  clearTimeout(wobbleTimer);
  wobbleTimer = setTimeout(() => {
    dom.rig.style.transform = "";
    dom.rig.classList.remove("licked");
  }, 150);
}

/** Rebuild the helper icons circling Chococar (up to 4 per helper skill). */
export function syncOrbitHelpers() {
  const icons = [];
  for (const s of SKILLS) {
    if (s.branch !== "helper") continue;
    const count = Math.min(skillLevel(s.id), 4);
    for (let i = 0; i < count; i++) {
      icons.push(s.icon);
    }
  }

  dom.orbitLayer.innerHTML = "";
  orbitNodes = icons.map((icon) => {
    const node = document.createElement("span");
    node.className = "orbit-helper";
    node.textContent = icon;
    dom.orbitLayer.appendChild(node);
    return node;
  });
}

export function updateOrbit(dt) {
  if (orbitNodes.length === 0) return;
  orbitAngle += dt * 0.9;
  const stageRect = dom.stage.getBoundingClientRect();
  const cx = stageRect.width / 2;
  const cy = stageRect.height / 2;
  const rx = Math.min(stageRect.width * 0.39, 190);
  const ry = Math.min(stageRect.height * 0.39, 155);
  orbitNodes.forEach((node, idx) => {
    const angle = orbitAngle + (idx / orbitNodes.length) * Math.PI * 2;
    const x = cx + Math.cos(angle) * rx - 14;
    const y = cy + Math.sin(angle) * ry - 14;
    node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  });
}
