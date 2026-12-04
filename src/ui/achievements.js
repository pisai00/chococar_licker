// Achievements panel (right column).
import { ACHIEVEMENTS } from "../data/achievements.js";
import { game } from "../core/state.js";
import { dom } from "./dom.js";

export function renderAchievements() {
  dom.achList.innerHTML = "";
  let unlockedCount = 0;
  for (const ach of ACHIEVEMENTS) {
    const unlocked = Boolean(game.state.unlockedAch[ach.id]);
    if (unlocked) unlockedCount++;
    const card = document.createElement("div");
    card.className = `ach-card${unlocked ? " unlocked" : ""}`;
    card.innerHTML = `
      <div class="ach-icon">${unlocked ? ach.icon : "🔒"}</div>
      <div>
        <div class="ach-title">${ach.title}</div>
        <div class="ach-desc">${ach.desc}</div>
      </div>
    `;
    dom.achList.appendChild(card);
  }
  dom.achCount.textContent = unlockedCount;
  dom.achTotal.textContent = ACHIEVEMENTS.length;
}
