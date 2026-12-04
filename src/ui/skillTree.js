// Skill tree (modal): only decides whether a skill is OPEN.
// Opening costs the Lv.1 price and grants Lv.1; levelling up happens in
// the side panel (ui/skillPanel.js).
// Horizontal tree: root → branch labels → chained skill nodes (left to right).
// Built once on first render; per-frame updates only touch classes/text.
import { SKILL_BRANCHES, SKILLS, SKILL_MAP } from "../data/skills.js";
import { game } from "../core/state.js";
import { skillLevel, isSkillUnlocked, isSkillOpen, getSkillCost } from "../core/stats.js";
import { formatNum } from "../utils.js";
import { dom } from "./dom.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const skillNodeEls = {}; // id -> { btn, orb, level, cost }
const skillEdges = []; // { from: Element, to: Element, path: SVGPathElement, targetId|null }
let selectedSkillId = SKILLS[0].id;
let onOpenSkill = () => {};

/** Register the open handler (keeps this module free of game-action imports). */
export function initSkillTree({ onOpen }) {
  onOpenSkill = onOpen;
}

function selectSkill(id) {
  selectedSkillId = id;
  renderSkillTree();
}

function buildSkillTree() {
  const tree = dom.skillTree;
  const root = document.createElement("div");
  root.className = "skill-root";
  root.style.gridColumn = "1";
  root.style.gridRow = `1 / span ${SKILL_BRANCHES.length}`;
  root.innerHTML = `<span class="skill-root-icon">👅</span><span class="skill-root-name">Chococar</span>`;
  tree.appendChild(root);

  SKILL_BRANCHES.forEach((branch, branchIdx) => {
    const label = document.createElement("div");
    label.className = `skill-branch-label branch-${branch.id}`;
    label.style.gridColumn = "2";
    label.style.gridRow = String(branchIdx + 1);
    label.innerHTML = `<span>${branch.label}</span><small>${branch.hint}</small>`;
    tree.appendChild(label);
    addSkillEdge(root, label, null, branch.id);

    let prevAnchor = label;
    for (const skill of SKILLS.filter((s) => s.branch === branch.id)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `skill-node branch-${branch.id}`;
      btn.dataset.id = skill.id;
      btn.style.gridColumn = String(skill.tier + 3);
      btn.style.gridRow = String(branchIdx + 1);
      btn.innerHTML = `
        <span class="skill-orb">
          <span class="skill-icon">${skill.icon}</span>
          <span class="skill-level" data-role="level"></span>
        </span>
        <span class="skill-name">${skill.name}</span>
        <span class="skill-cost" data-role="cost"></span>
      `;
      btn.addEventListener("click", () => {
        selectedSkillId = skill.id;
        onOpenSkill(skill.id);
        renderSkillTree();
      });
      btn.addEventListener("mouseenter", () => selectSkill(skill.id));
      btn.addEventListener("focus", () => selectSkill(skill.id));
      tree.appendChild(btn);

      const orb = btn.querySelector(".skill-orb");
      skillNodeEls[skill.id] = {
        btn,
        orb,
        level: btn.querySelector('[data-role="level"]'),
        cost: btn.querySelector('[data-role="cost"]'),
      };
      addSkillEdge(prevAnchor, orb, skill.id, branch.id);
      prevAnchor = orb;
    }
  });
}

function addSkillEdge(from, to, targetId, branchId) {
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("class", `skill-link branch-${branchId}`);
  dom.skillLinks.appendChild(path);
  skillEdges.push({ from, to, path, targetId });
}

// Element box in tree-local layout coordinates. Uses offset* (not
// getBoundingClientRect) so CSS transforms — the modal's pop-in scale,
// hovered node lift — don't skew the connector endpoints.
function boxInTree(el) {
  let x = 0;
  let y = 0;
  let node = el;
  while (node && node !== dom.skillTree) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent;
  }
  return { left: x, right: x + el.offsetWidth, midY: y + el.offsetHeight / 2 };
}

/** Recompute connector geometry; call when the tree is visible (open/resize). */
export function layoutSkillLinks() {
  const tree = dom.skillTree;
  if (tree.offsetWidth === 0) return;
  dom.skillLinks.setAttribute("width", String(tree.scrollWidth));
  dom.skillLinks.setAttribute("height", String(tree.scrollHeight));
  for (const edge of skillEdges) {
    const a = boxInTree(edge.from);
    const b = boxInTree(edge.to);
    const x1 = a.right;
    const y1 = a.midY;
    const x2 = b.left;
    const y2 = b.midY;
    const mx = (x1 + x2) / 2;
    edge.path.setAttribute("d", `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`);
  }
}

export function renderSkillTree() {
  if (!skillEdges.length) buildSkillTree();
  const licks = game.state.licks;
  dom.shopLicks.textContent = formatNum(licks);

  for (const skill of SKILLS) {
    const els = skillNodeEls[skill.id];
    const open = isSkillOpen(skill);
    const unlocked = isSkillUnlocked(skill);
    const cost = getSkillCost(skill, 0);
    const affordable = !open && unlocked && licks >= cost;

    els.btn.classList.toggle("locked", !open && !unlocked);
    els.btn.classList.toggle("learned", open);
    els.btn.classList.toggle("affordable", affordable);
    els.btn.classList.toggle("selected", skill.id === selectedSkillId);
    els.btn.setAttribute("aria-disabled", String(!affordable));
    els.btn.setAttribute(
      "aria-label",
      `${skill.name}${open ? "（已開放）" : unlocked ? `，開放需要 ${formatNum(cost)} 舔` : "（未解鎖）"}`
    );
    els.level.textContent = "✓";
    els.level.hidden = !open;
    els.cost.textContent = open ? "已開放" : unlocked ? `${formatNum(cost)} 舔` : "🔒";
  }

  for (const edge of skillEdges) {
    const target = edge.targetId ? SKILL_MAP[edge.targetId] : null;
    const learned = !target || isSkillOpen(target);
    const reachable = !target || isSkillUnlocked(target);
    edge.path.classList.toggle("learned", learned);
    edge.path.classList.toggle("open", reachable && !learned);
  }

  renderSkillDetail();
}

function renderSkillDetail() {
  const skill = SKILL_MAP[selectedSkillId];
  const licks = game.state.licks;
  const open = isSkillOpen(skill);
  const unlocked = isSkillUnlocked(skill);
  const cost = getSkillCost(skill, 0);

  let status;
  let statusClass = "";
  if (open) {
    status = `✅ 已開放・到左側技能欄升級（Lv.${skillLevel(skill.id)}/${skill.maxLevel}）`;
    statusClass = " maxed";
  } else if (!unlocked) {
    status = `🔒 需要「${SKILL_MAP[skill.parent].name}」達到 Lv.${skill.reqLevel}`;
    statusClass = " locked";
  } else if (licks >= cost) {
    status = `點擊開放：${formatNum(cost)} 舔`;
    statusClass = " ready";
  } else {
    status = `還差 ${formatNum(cost - licks)} 舔（開放需要 ${formatNum(cost)} 舔）`;
  }

  // Only rebuild the markup when something visible changed
  const key = `${skill.id}|${status}`;
  if (dom.skillDetail.dataset.key === key) return;
  dom.skillDetail.dataset.key = key;
  dom.skillDetail.innerHTML = `
    <div class="skill-detail-icon">${skill.icon}</div>
    <div class="skill-detail-info">
      <div class="skill-detail-name">${skill.name}<span class="skill-detail-level">最高 Lv.${skill.maxLevel}</span></div>
      <div class="skill-detail-desc">${skill.desc}</div>
    </div>
    <div class="skill-detail-status${statusClass}">${status}</div>
  `;
}
