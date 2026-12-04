// Skill helpers and stats derived from skill levels + current combo.
import { SKILLS } from "../data/skills.js";
import { game } from "./state.js";

export function skillLevel(id) {
  return game.state.skills[id] || 0;
}

/** Prerequisite met: the previous skill in the branch reached `reqLevel`. */
export function isSkillUnlocked(skill) {
  return !skill.parent || skillLevel(skill.parent) >= skill.reqLevel;
}

/** Opened in the skill tree (opening grants Lv.1; further levels are bought in the side panel). */
export function isSkillOpen(skill) {
  return skillLevel(skill.id) > 0;
}

export function getSkillCost(skill, level) {
  return Math.floor(skill.baseCost * Math.pow(skill.growth, level));
}

export function getDerivedStats() {
  let clickPower = 1;
  let lps = 0;
  for (const s of SKILLS) {
    const lvl = skillLevel(s.id);
    clickPower += lvl * s.power;
    lps += lvl * s.lps;
  }

  const combo = game.comboCount;
  const feverMultiplier = 5 + skillLevel("fever_power");
  const isFever = combo >= 45;
  let multiplier = 1;
  if (isFever) multiplier = feverMultiplier;
  else if (combo >= 25) multiplier = 3;
  else if (combo >= 10) multiplier = 2;

  const heat = skillLevel("heat_retain");
  return {
    clickPower,
    lps,
    multiplier,
    isFever,
    critChance: 0.05 * skillLevel("crit_lick"),
    comboWindow: 1150 + 150 * heat,
    heatDecayFactor: 1 - 0.12 * heat,
  };
}
