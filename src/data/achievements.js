// Achievements: `check(state, derivedStats)` returns true once unlocked.

export const ACHIEVEMENTS = [
  {
    id: "first_lick",
    icon: "😋",
    title: "初次試吃 Chococar",
    desc: "舔了 Chococar 第 1 下",
    check: (s) => s.totalLicks >= 1,
  },
  {
    id: "fifty_licks",
    icon: "💦",
    title: "臉頰濕答答",
    desc: "累積舔了 50 下",
    check: (s) => s.totalLicks >= 50,
  },
  {
    id: "five_hundred",
    icon: "😳",
    title: "Chococar 已經習慣了",
    desc: "累積舔了 500 下",
    check: (s) => s.totalLicks >= 500,
  },
  {
    id: "five_thousand",
    icon: "👑",
    title: "傳說級舔舔大師",
    desc: "累積舔了 5,000 下",
    check: (s) => s.totalLicks >= 5000,
  },
  {
    id: "fever_mode",
    icon: "🔥",
    title: "進入舔舔狂熱！",
    desc: "達成 45 連擊啟動 x5 FEVER 模式",
    check: (s) => s.maxCombo >= 45,
  },
  {
    id: "auto_army",
    icon: "🤖",
    title: "全自動舔舔工廠",
    desc: "每秒自動舔達到 50 下以上",
    check: (_, derived) => derived.lps >= 50,
  },
];
