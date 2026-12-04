// Left column: level up skills that have been opened in the skill tree.
// The list is rebuilt only when the set of opened skills changes;
// per-frame updates just refresh levels, costs and button states.
import { SKILL_BRANCHES, SKILLS } from "../data/skills.js";
import { game } from "../core/state.js";
import { getSkillCost, isSkillOpen, skillLevel } from "../core/stats.js";
import { formatNum } from "../utils.js";
import { dom } from "./dom.js";

let onUpgradeSkill = () => {};
let builtKey = null;
const itemEls = {}; // id -> { level, effect, next, btn, cost }

/** Register handlers (keeps this module free of game-action imports). */
export function initSkillPanel({ onUpgrade, onOpenTree }) {
  onUpgradeSkill = onUpgrade;
  dom.skillPanelList.addEventListener("click", (e) => {
    if (e.target.closest("[data-action='open-tree']")) onOpenTree();
  });
}

/** Current total effect of a skill at `level`, in words. */
function describeEffect(skill, level) {
  if (skill.power) return `目前：每次點擊 +${formatNum(skill.power * level)}`;
  if (skill.lps) return `目前：每秒自動舔 +${formatNum(skill.lps * level)}`;
  switch (skill.id) {
    case "heat_retain":
      return `目前：連擊判定 +${(0.15 * level).toFixed(2)} 秒、消退 -${12 * level}%`;
    case "crit_lick":
      return `目前：${5 * level}% 機率 3 倍暴擊`;
    case "fever_power":
      return `目前：FEVER 倍率 x${5 + level}`;
    default:
      return "";
  }
}

/** Hint about the next skill in the branch that this one unlocks. */
function describeNext(skill, level) {
  const child = SKILLS.find((s) => s.parent === skill.id);
  if (!child || isSkillOpen(child)) return "";
  if (level >= child.reqLevel) return `🌳 可在技能樹開放「${child.name}」`;
  return `Lv.${child.reqLevel} 時可開放「${child.name}」`;
}

function build(openSkills) {
  const list = dom.skillPanelList;
  list.innerHTML = "";
  for (const key of Object.keys(itemEls)) delete itemEls[key];

  if (openSkills.length === 0) {
    list.innerHTML = `
      <div class="lv-empty">
        <p>還沒有開放任何技能。</p>
        <p>先到技能樹開放第一個技能吧！</p>
        <button type="button" class="pill-btn pill-btn-shop" data-action="open-tree">🌳 開啟技能樹</button>
      </div>
    `;
    return;
  }

  for (const branch of SKILL_BRANCHES) {
    const skills = openSkills.filter((s) => s.branch === branch.id);
    if (!skills.length) continue;

    const heading = document.createElement("h3");
    heading.className = "lv-heading";
    heading.textContent = `${branch.label}・${branch.hint}`;
    list.appendChild(heading);

    for (const skill of skills) {
      const item = document.createElement("div");
      item.className = `lv-item branch-${branch.id}`;
      item.innerHTML = `
        <div class="lv-icon">${skill.icon}</div>
        <div class="lv-info">
          <div class="lv-name">
            <span>${skill.name}</span>
            <span class="lv-level" data-role="level"></span>
          </div>
          <div class="lv-effect" data-role="effect"></div>
          <div class="lv-next" data-role="next"></div>
        </div>
        <button type="button" class="lv-btn" data-role="btn">
          <span class="lv-btn-label" data-role="label">升級</span>
          <span class="lv-btn-cost" data-role="cost"></span>
        </button>
      `;
      const btn = item.querySelector('[data-role="btn"]');
      btn.addEventListener("click", () => onUpgradeSkill(skill.id));
      list.appendChild(item);

      itemEls[skill.id] = {
        item,
        btn,
        level: item.querySelector('[data-role="level"]'),
        effect: item.querySelector('[data-role="effect"]'),
        next: item.querySelector('[data-role="next"]'),
        cost: item.querySelector('[data-role="cost"]'),
        label: item.querySelector('[data-role="label"]'),
      };
    }
  }
}

export function renderSkillPanel() {
  const openSkills = SKILLS.filter((s) => isSkillOpen(s));
  const key = openSkills.map((s) => s.id).join(",");
  if (key !== builtKey) {
    build(openSkills);
    builtKey = key;
  }

  const licks = game.state.licks;
  for (const skill of openSkills) {
    const els = itemEls[skill.id];
    const level = skillLevel(skill.id);
    const maxed = level >= skill.maxLevel;
    const cost = getSkillCost(skill, level);
    const affordable = !maxed && licks >= cost;

    els.item.classList.toggle("maxed", maxed);
    els.level.textContent = `Lv.${level}/${skill.maxLevel}`;
    els.effect.textContent = describeEffect(skill, level);
    const next = describeNext(skill, level);
    els.next.textContent = next;
    els.next.hidden = !next;
    els.btn.disabled = !affordable;
    els.btn.setAttribute(
      "aria-label",
      maxed ? `${skill.name} 已滿級` : `升級 ${skill.name} 到 Lv.${level + 1}，${formatNum(cost)} 舔`
    );
    els.label.textContent = maxed ? "滿級" : "升級";
    els.cost.textContent = maxed ? "MAX" : `${formatNum(cost)} 舔`;
  }
}
