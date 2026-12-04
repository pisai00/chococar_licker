// Skill tree definition.
// Each branch is a chain: a node unlocks once the previous node in the
// same branch reaches the branch's `reqLevel`.
// Cost per level = baseCost * growth^level (growth defaults to 1.18).

export const SKILL_BRANCHES = [
  {
    id: "tongue",
    label: "👅 舌技",
    hint: "提升點擊",
    reqLevel: 3,
    nodes: [
      { id: "moist_tip", name: "濕潤舌尖", icon: "💧", desc: "每級：每次點擊 +1 舔", baseCost: 15, maxLevel: 10, power: 1 },
      { id: "cat_tongue", name: "貓咪倒刺舌", icon: "🐱", desc: "每級：每次點擊 +5 舔（有點刺刺的）", baseCost: 85, maxLevel: 10, power: 5 },
      { id: "double_lick", name: "高速殘影雙連舔", icon: "⚡", desc: "每級：每次點擊 +20 舔", baseCost: 420, maxLevel: 10, power: 20 },
      { id: "golden_choco", name: "黃金巧克力舌", icon: "🍫", desc: "每級：每次點擊 +100 舔（甜度爆表）", baseCost: 2200, maxLevel: 15, power: 100 },
    ],
  },
  {
    id: "helper",
    label: "🤖 幫手",
    hint: "每秒自動舔",
    reqLevel: 3,
    nodes: [
      { id: "mini_tongue", name: "迷你浮空小舌頭", icon: "👅", desc: "每級：每秒自動舔 +1 下", baseCost: 25, maxLevel: 10, lps: 1 },
      { id: "shiba_squad", name: "柴犬舔舔突擊隊", icon: "🐕", desc: "每級：每秒自動舔 +5 下", baseCost: 150, maxLevel: 10, lps: 5 },
      { id: "rotary_licker", name: "360° 旋轉舔舔機", icon: "🌀", desc: "每級：每秒自動舔 +25 下", baseCost: 800, maxLevel: 10, lps: 25 },
      { id: "fan_club", name: "Chococar 狂熱後援會", icon: "📣", desc: "每級：每秒自動舔 +120 下", baseCost: 4000, maxLevel: 10, lps: 120 },
      { id: "eye_ritual", name: "紅藍異色瞳召喚陣", icon: "✨", desc: "每級：每秒自動舔 +600 下", baseCost: 20000, maxLevel: 15, lps: 600 },
    ],
  },
  {
    id: "fever",
    label: "🔥 狂熱",
    hint: "連擊與暴擊",
    reqLevel: 2,
    nodes: [
      { id: "heat_retain", name: "持久熱度", icon: "🌡️", desc: "每級：連擊判定時間 +0.15 秒、熱度消退 -12%", baseCost: 200, growth: 1.6, maxLevel: 5 },
      { id: "crit_lick", name: "暴擊舔", icon: "💥", desc: "每級：點擊有 +5% 機率造成 3 倍舔舔", baseCost: 600, growth: 1.7, maxLevel: 5 },
      { id: "fever_power", name: "狂熱覺醒", icon: "🌋", desc: "每級：FEVER 倍率 +1（x5 → 最高 x8）", baseCost: 3000, growth: 2.2, maxLevel: 3 },
    ],
  },
];

/** Flat list of every skill, with defaults and tree position filled in. */
export const SKILLS = SKILL_BRANCHES.flatMap((branch, branchIdx) =>
  branch.nodes.map((node, tier) => ({
    growth: 1.18,
    power: 0,
    lps: 0,
    ...node,
    branch: branch.id,
    branchIdx,
    tier,
    parent: tier > 0 ? branch.nodes[tier - 1].id : null,
    reqLevel: branch.reqLevel,
  }))
);

export const SKILL_MAP = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
