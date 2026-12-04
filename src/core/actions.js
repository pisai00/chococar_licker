// Game actions: licking, buying skills, achievements, reset, per-frame tick.
import { ACHIEVEMENTS } from "../data/achievements.js";
import { SKILL_MAP } from "../data/skills.js";
import { ZONE_QUOTES } from "../data/quotes.js";
import { game, saveState, resetState } from "./state.js";
import { getDerivedStats, getSkillCost, isSkillUnlocked, skillLevel } from "./stats.js";
import { detectZone } from "./zones.js";
import { playAchSound, playBuySound, playLickSound } from "../audio.js";
import { pickRandom } from "../utils.js";
import { dom } from "../ui/dom.js";
import { setSpeech, showToast } from "../ui/feedback.js";
import { spawnLickFX, syncOrbitHelpers, triggerWobble } from "../ui/effects.js";
import { renderStats, renderSoundBtn } from "../ui/hud.js";
import { renderAchievements } from "../ui/achievements.js";
import { renderSkillTree } from "../ui/skillTree.js";
import { renderSkillPanel } from "../ui/skillPanel.js";

export function renderAll() {
  renderStats();
  renderSkillPanel();
  renderSkillTree();
}

/** One lick on Chococar. Without pointer coords (keyboard), picks a face spot. */
export function performLick(clientX, clientY) {
  const now = performance.now();
  if (now - game.lastClickTime <= getDerivedStats().comboWindow) {
    game.comboCount += 1;
  } else {
    game.comboCount = 1;
  }
  game.lastClickTime = now;
  game.comboHeat = Math.min(100, game.comboHeat + 11);

  const state = game.state;
  if (game.comboCount > state.maxCombo) {
    state.maxCombo = game.comboCount;
  }

  const derived = getDerivedStats();
  const isCrit = Math.random() < derived.critChance;
  const gained = derived.clickPower * derived.multiplier * (isCrit ? 3 : 1);
  state.licks += gained;
  state.totalLicks += gained;
  state.manualClicks += 1;

  const isFever = derived.isFever;
  if (isFever && !game.wasFever) {
    playAchSound();
    showToast(`🔥 舔舔狂熱啟動！點擊收益 x${derived.multiplier}！`);
  }
  game.wasFever = isFever;

  // Coordinates relative to stage & character button
  const stageRect = dom.stage.getBoundingClientRect();
  const btnRect = dom.chococarBtn.getBoundingClientRect();

  const hasPointer = typeof clientX === "number" && typeof clientY === "number" && clientX > 0;
  const targetX = hasPointer ? clientX : btnRect.left + btnRect.width * (0.42 + Math.random() * 0.16);
  const targetY = hasPointer ? clientY : btnRect.top + btnRect.height * (0.48 + Math.random() * 0.12);

  const stageX = targetX - stageRect.left;
  const stageY = targetY - stageRect.top;
  const normX = Math.max(0, Math.min(1, (targetX - btnRect.left) / btnRect.width));
  const normY = Math.max(0, Math.min(1, (targetY - btnRect.top) / btnRect.height));

  spawnLickFX(stageX, stageY, gained, isFever, isCrit);
  triggerWobble(normX);
  playLickSound(game.comboCount);

  // Speech reactions occasionally or on zone change
  if (isFever && state.manualClicks % 5 === 1) {
    setSpeech(pickRandom(ZONE_QUOTES.fever));
  } else if (state.manualClicks === 1) {
    setSpeech("欸？！等一下，不要突然舔過來啦！！");
  } else if (state.manualClicks % 4 === 0) {
    const zone = detectZone(normX, normY);
    setSpeech(pickRandom(ZONE_QUOTES[zone]));
  }

  checkAchievements();
  renderAll();
}

/** Skill tree: open a skill (Lv.0 → Lv.1). */
export function openSkill(id) {
  const skill = SKILL_MAP[id];
  if (!skill || skillLevel(id) !== 0) return;
  if (purchaseLevel(skill)) {
    setSpeech(`開放了「${skill.name}」！等、等一下會有點可怕吧…`);
  }
}

/** Side panel: level up an opened skill. */
export function upgradeSkill(id) {
  const skill = SKILL_MAP[id];
  if (!skill || skillLevel(id) === 0) return;
  if (purchaseLevel(skill)) {
    setSpeech(`「${skill.name}」升到 Lv.${skillLevel(id)}！舌頭越來越厲害了…`);
  }
}

function purchaseLevel(skill) {
  const state = game.state;
  if (!isSkillUnlocked(skill)) return false;
  const level = skillLevel(skill.id);
  if (level >= skill.maxLevel) return false;
  const cost = getSkillCost(skill, level);
  if (state.licks < cost) return false;

  state.licks -= cost;
  state.skills[skill.id] = level + 1;
  playBuySound();

  syncOrbitHelpers();
  checkAchievements();
  saveState();
  renderAll();
  return true;
}

export function checkAchievements() {
  const derived = getDerivedStats();
  let unlockedAny = false;
  for (const ach of ACHIEVEMENTS) {
    if (!game.state.unlockedAch[ach.id] && ach.check(game.state, derived)) {
      game.state.unlockedAch[ach.id] = true;
      unlockedAny = true;
      playAchSound();
      showToast(`🏆 成就解鎖：${ach.title}`);
    }
  }
  if (unlockedAny) {
    renderAchievements();
  }
}

export function toggleSound() {
  game.state.soundOn = !game.state.soundOn;
  renderSoundBtn();
  saveState();
  if (game.state.soundOn) playBuySound();
}

export function resetProgress() {
  resetState();
  syncOrbitHelpers();
  renderSoundBtn();
  renderAchievements();
  renderAll();
  setSpeech("記憶清零了！我還是全新乾淨的 Chococar！");
}

/** Per-frame simulation: auto-lick income and combo heat decay. */
export function tick(dt, now) {
  const derived = getDerivedStats();
  if (derived.lps > 0) {
    const autoGain = derived.lps * dt;
    game.state.licks += autoGain;
    game.state.totalLicks += autoGain;
  }

  // Combo decay (slowed by the 持久熱度 skill)
  if (game.comboHeat > 0) {
    const elapsedSinceClick = now - game.lastClickTime;
    const decayRate = (elapsedSinceClick > derived.comboWindow ? 38 : 9) * derived.heatDecayFactor;
    game.comboHeat = Math.max(0, game.comboHeat - decayRate * dt);
    if (game.comboHeat === 0 && game.comboCount > 0) {
      game.comboCount = 0;
      game.wasFever = false;
    }
  }
}
