// Entry point: wires events, modals, and the game loop.
import { saveState } from "./core/state.js";
import {
  checkAchievements,
  openSkill,
  performLick,
  renderAll,
  resetProgress,
  tick,
  toggleSound,
  upgradeSkill,
} from "./core/actions.js";
import { dom } from "./ui/dom.js";
import { syncOrbitHelpers, updateOrbit } from "./ui/effects.js";
import { renderStats, renderSoundBtn } from "./ui/hud.js";
import { renderAchievements } from "./ui/achievements.js";
import { initSkillTree, layoutSkillLinks, renderSkillTree } from "./ui/skillTree.js";
import { initSkillPanel, renderSkillPanel } from "./ui/skillPanel.js";
import { setupModal } from "./ui/modal.js";

// --- Character input ---
dom.chococarBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  performLick(e.clientX, e.clientY);
});

dom.chococarBtn.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    performLick();
  }
});

dom.btnSound.addEventListener("click", toggleSound);

// --- Modals ---
const resetModal = setupModal({
  modal: dom.resetModal,
  opener: dom.btnReset,
  initialFocus: dom.resetCancel, // safe default: Enter won't wipe progress
  closeButtons: [dom.resetCancel],
});

dom.resetConfirm.addEventListener("click", () => {
  resetModal.close();
  resetProgress();
});

initSkillTree({ onOpen: openSkill });

const shopModal = setupModal({
  modal: dom.shopModal,
  opener: dom.btnShop,
  initialFocus: dom.shopClose,
  closeButtons: [dom.shopClose],
  onOpen: () => {
    renderSkillTree();
    layoutSkillLinks();
  },
});

initSkillPanel({ onUpgrade: upgradeSkill, onOpenTree: () => shopModal.open() });

window.addEventListener("resize", () => {
  if (shopModal.isOpen()) layoutSkillLinks();
});
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    if (shopModal.isOpen()) layoutSkillLinks();
  });
}

// --- Game loop ---
let lastTick = performance.now();
function gameLoop(now) {
  const dt = Math.min(0.25, (now - lastTick) / 1000);
  lastTick = now;

  tick(dt, now);
  updateOrbit(dt);

  renderStats();
  renderSkillPanel();
  if (shopModal.isOpen()) renderSkillTree();
  requestAnimationFrame(gameLoop);
}

// Periodic save & achievement check (for LPS milestones)
setInterval(() => {
  checkAchievements();
  saveState();
}, 2500);

// --- Init ---
syncOrbitHelpers();
renderSoundBtn();
renderAchievements();
renderAll();
requestAnimationFrame(gameLoop);
