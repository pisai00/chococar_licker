// Game state: the persisted save (`game.state`) plus transient combo state.
import { SKILL_MAP } from "../data/skills.js";

const SAVE_KEY = "chococar_licker_save_v1";

export function createDefaultState() {
  return {
    licks: 0,
    totalLicks: 0,
    manualClicks: 0,
    maxCombo: 0,
    soundOn: true,
    skills: {},
    unlockedAch: {},
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const loaded = { ...createDefaultState(), ...parsed };
    // Migrate pre-skill-tree saves (unlimited upgrade counts) into skill levels
    if (!parsed.skills && (parsed.clickOwned || parsed.autoOwned)) {
      const owned = { ...parsed.clickOwned, ...parsed.autoOwned };
      loaded.skills = {};
      for (const [id, count] of Object.entries(owned)) {
        const skill = SKILL_MAP[id];
        if (skill && count > 0) loaded.skills[id] = Math.min(count, skill.maxLevel);
      }
    }
    delete loaded.clickOwned;
    delete loaded.autoOwned;
    return loaded;
  } catch {
    return createDefaultState();
  }
}

/** Single mutable store shared by all modules. */
export const game = {
  state: loadState(),
  comboCount: 0,
  comboHeat: 0, // 0..100
  lastClickTime: 0,
  wasFever: false,
};

export function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(game.state));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetState() {
  game.state = createDefaultState();
  game.comboCount = 0;
  game.comboHeat = 0;
  game.wasFever = false;
  saveState();
}
