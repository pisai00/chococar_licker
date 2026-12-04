(() => {
  "use strict";

  const SAVE_KEY = "chococar_licker_save_v1";

  // --- Skill Tree ---
  // Each branch is a chain: a node unlocks once the previous node in the
  // same branch reaches `reqLevel`. Cost per level = baseCost * growth^level.
  const SKILL_BRANCHES = [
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

  const SKILLS = SKILL_BRANCHES.flatMap((branch, branchIdx) =>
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
  const SKILL_MAP = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

  const ACHIEVEMENTS = [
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

  const ZONE_QUOTES = {
    hair: [
      "嗚哇！金髮會被舔塌掉啦！",
      "這顆頭剛抓好造型欸！！",
      "頭髮是芒果味的嗎？別舔那裡！",
    ],
    leftEye: [
      "紅色的左眼不可以舔！！好癢！",
      "別舔我寶貴的異色瞳啦＞＜",
    ],
    rightEye: [
      "藍色的右眼也不行！！進水了啦！",
      "異色瞳不是拿來當彈珠舔的！",
    ],
    face: [
      "臉頰濕答答的了…！",
      "Chococar 感覺像巧克力一樣快融化了…",
      "好癢哈哈哈哈停一下啦！",
      "味道怎麼樣？是焦糖巧克力味嗎？",
    ],
    suit: [
      "這套西裝跟紅領帶很貴欸！！",
      "口水沾到白襯衫上了啦！",
      "明天還要穿這套去上班欸…！",
    ],
    fever: [
      "🔥 舔舔狂熱！！Chococar 完全投降了！！",
      "🔥 舌速突破音障！！整個畫面都是口水！",
      "🔥 太快了太快了！變成全身拋光模式了！",
    ],
  };

  // --- State ---
  function createDefaultState() {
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

  let state = loadState();
  let comboCount = 0;
  let comboHeat = 0; // 0..100
  let lastClickTime = 0;
  let wasFever = false;
  let wobbleTimer = null;
  let orbitAngle = 0;
  let orbitNodes = [];

  // --- DOM Refs ---
  const elLickCount = document.getElementById("lick-count");
  const elClickPower = document.getElementById("click-power");
  const elLpsValue = document.getElementById("lps-value");
  const elComboLabel = document.getElementById("combo-label");
  const elMultiplierBadge = document.getElementById("multiplier-badge");
  const elComboFill = document.getElementById("combo-fill");
  const elSpeech = document.getElementById("speech-bubble");
  const elStage = document.getElementById("character-stage");
  const elChococarBtn = document.getElementById("chococar-btn");
  const elRig = document.getElementById("chococar-rig");
  const elBlushLeft = document.getElementById("blush-left");
  const elBlushRight = document.getElementById("blush-right");
  const elWetSparkles = document.getElementById("wet-sparkles");
  const elFeverAura = document.getElementById("fever-aura");
  const elOrbitLayer = document.getElementById("orbit-layer");
  const elFxLayer = document.getElementById("fx-layer");
  const elSkillTree = document.getElementById("skill-tree");
  const elSkillLinks = document.getElementById("skill-links");
  const elSkillDetail = document.getElementById("skill-detail");
  const elShopLicks = document.getElementById("shop-licks");
  const elAchList = document.getElementById("achievements-list");
  const elAchCount = document.getElementById("ach-count");
  const elAchTotal = document.getElementById("ach-total");
  const elBtnSound = document.getElementById("btn-sound");
  const elBtnReset = document.getElementById("btn-reset");
  const elToastContainer = document.getElementById("toast-container");
  const tongueTemplate = document.getElementById("tongue-template");

  // --- Audio Synthesizer (Web Audio API) ---
  let audioCtx = null;

  function ensureAudio() {
    if (!state.soundOn) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playLickSound(combo) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Bouncy "mlem / slurp" sweep
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 250 + Math.min(combo, 50) * 6;

    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.95, now + 0.065);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.13);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playTone(freq, duration = 0.14, type = "sine", vol = 0.12, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function playBuySound() {
    playTone(523.25, 0.09, "triangle", 0.12, 0);
    playTone(659.25, 0.12, "triangle", 0.12, 0.07);
  }

  function playAchSound() {
    playTone(587.33, 0.1, "sine", 0.12, 0);
    playTone(783.99, 0.1, "sine", 0.12, 0.08);
    playTone(1046.5, 0.22, "sine", 0.14, 0.16);
  }

  // --- Helpers ---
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

  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function formatNum(n) {
    const num = Math.floor(n);
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + "M";
    return num.toLocaleString("zh-TW");
  }

  function skillLevel(id) {
    return state.skills[id] || 0;
  }

  function isSkillUnlocked(skill) {
    return !skill.parent || skillLevel(skill.parent) >= skill.reqLevel;
  }

  function getSkillCost(skill, level) {
    return Math.floor(skill.baseCost * Math.pow(skill.growth, level));
  }

  function getDerivedStats() {
    let clickPower = 1;
    let lps = 0;
    for (const s of SKILLS) {
      const lvl = skillLevel(s.id);
      clickPower += lvl * s.power;
      lps += lvl * s.lps;
    }

    const feverMultiplier = 5 + skillLevel("fever_power");
    const isFever = comboCount >= 45;
    let multiplier = 1;
    if (isFever) multiplier = feverMultiplier;
    else if (comboCount >= 25) multiplier = 3;
    else if (comboCount >= 10) multiplier = 2;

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

  function showToast(text) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = text;
    elToastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function setSpeech(text) {
    elSpeech.textContent = text;
    elSpeech.classList.remove("pop");
    void elSpeech.offsetWidth;
    elSpeech.classList.add("pop");
  }

  function detectZone(normX, normY) {
    if (normY < 0.36) return "hair";
    if (normY >= 0.36 && normY <= 0.52) {
      if (normX >= 0.24 && normX <= 0.45) return "leftEye";
      if (normX >= 0.55 && normX <= 0.76) return "rightEye";
      return "face";
    }
    if (normY > 0.72) return "suit";
    return "face";
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // --- FX Spawners ---
  function spawnLickFX(stageX, stageY, amount, isFever, isCrit = false) {
    // 1. Tongue swoop
    const tongueClone = tongueTemplate.content.firstElementChild.cloneNode(true);
    tongueClone.style.left = `${stageX}px`;
    tongueClone.style.top = `${stageY}px`;
    elFxLayer.appendChild(tongueClone);
    setTimeout(() => tongueClone.remove(), 380);

    // 2. Wet splash highlight
    const splash = document.createElement("div");
    splash.className = "lick-splash";
    splash.style.left = `${stageX}px`;
    splash.style.top = `${stageY}px`;
    elFxLayer.appendChild(splash);
    setTimeout(() => splash.remove(), 440);

    // 3. Floating +N text
    const floatEl = document.createElement("div");
    floatEl.className = `float-num${isFever || isCrit ? " crit" : ""}`;
    floatEl.textContent = `${isCrit ? "💥 暴擊！" : ""}+${formatNum(amount)} 舔`;
    floatEl.style.left = `${stageX + (Math.random() * 24 - 12)}px`;
    floatEl.style.top = `${stageY - 12}px`;
    elFxLayer.appendChild(floatEl);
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
      elFxLayer.appendChild(p);
      setTimeout(() => p.remove(), 680);
    }

    // 5. Wet glisten drop on Chococar himself
    if (Math.random() < 0.45) {
      const drop = document.createElement("span");
      drop.className = "wet-drop";
      drop.textContent = "💧";
      drop.style.left = `${30 + Math.random() * 40}%`;
      drop.style.top = `${32 + Math.random() * 34}%`;
      elWetSparkles.appendChild(drop);
      setTimeout(() => drop.remove(), 1200);
    }
  }

  function triggerWobble(normX) {
    const tilt = (normX - 0.5) * 14;
    const scaleX = 1.07 + Math.random() * 0.03;
    const scaleY = 0.91 - Math.random() * 0.03;

    elRig.classList.add("licked");
    elRig.style.transform = `scale(${scaleX.toFixed(2)}, ${scaleY.toFixed(2)}) rotate(${tilt.toFixed(1)}deg)`;

    clearTimeout(wobbleTimer);
    wobbleTimer = setTimeout(() => {
      elRig.style.transform = "";
      elRig.classList.remove("licked");
    }, 150);
  }

  // --- Core Lick Action ---
  function performLick(clientX, clientY) {
    const now = performance.now();
    if (now - lastClickTime <= getDerivedStats().comboWindow) {
      comboCount += 1;
    } else {
      comboCount = 1;
    }
    lastClickTime = now;
    comboHeat = Math.min(100, comboHeat + 11);

    if (comboCount > state.maxCombo) {
      state.maxCombo = comboCount;
    }

    const derived = getDerivedStats();
    const isCrit = Math.random() < derived.critChance;
    const gained = derived.clickPower * derived.multiplier * (isCrit ? 3 : 1);
    state.licks += gained;
    state.totalLicks += gained;
    state.manualClicks += 1;

    const isFever = derived.isFever;
    if (isFever && !wasFever) {
      playAchSound();
      showToast(`🔥 舔舔狂熱啟動！點擊收益 x${derived.multiplier}！`);
    }
    wasFever = isFever;

    // Coordinates relative to stage & character button
    const stageRect = elStage.getBoundingClientRect();
    const btnRect = elChococarBtn.getBoundingClientRect();

    const hasPointer = typeof clientX === "number" && typeof clientY === "number" && clientX > 0;
    const targetX = hasPointer ? clientX : btnRect.left + btnRect.width * (0.42 + Math.random() * 0.16);
    const targetY = hasPointer ? clientY : btnRect.top + btnRect.height * (0.48 + Math.random() * 0.12);

    const stageX = targetX - stageRect.left;
    const stageY = targetY - stageRect.top;
    const normX = Math.max(0, Math.min(1, (targetX - btnRect.left) / btnRect.width));
    const normY = Math.max(0, Math.min(1, (targetY - btnRect.top) / btnRect.height));

    spawnLickFX(stageX, stageY, gained, isFever, isCrit);
    triggerWobble(normX);
    playLickSound(comboCount);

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

  // --- Shop & Achievements ---
  function buySkill(id) {
    const skill = SKILL_MAP[id];
    if (!skill || !isSkillUnlocked(skill)) return;
    const level = skillLevel(id);
    if (level >= skill.maxLevel) return;
    const cost = getSkillCost(skill, level);
    if (state.licks < cost) return;

    state.licks -= cost;
    state.skills[id] = level + 1;
    playBuySound();
    setSpeech(`學會了「${skill.name}」Lv.${level + 1}！等、等一下會有點可怕吧…`);

    syncOrbitHelpers();
    checkAchievements();
    saveState();
    renderAll();
  }

  function checkAchievements() {
    const derived = getDerivedStats();
    let unlockedAny = false;
    for (const ach of ACHIEVEMENTS) {
      if (!state.unlockedAch[ach.id] && ach.check(state, derived)) {
        state.unlockedAch[ach.id] = true;
        unlockedAny = true;
        playAchSound();
        showToast(`🏆 成就解鎖：${ach.title}`);
      }
    }
    if (unlockedAny) {
      renderAchievements();
    }
  }

  function syncOrbitHelpers() {
    const icons = [];
    for (const s of SKILLS) {
      if (s.branch !== "helper") continue;
      const count = Math.min(skillLevel(s.id), 4);
      for (let i = 0; i < count; i++) {
        icons.push(s.icon);
      }
    }

    elOrbitLayer.innerHTML = "";
    orbitNodes = icons.map((icon) => {
      const node = document.createElement("span");
      node.className = "orbit-helper";
      node.textContent = icon;
      elOrbitLayer.appendChild(node);
      return node;
    });
  }

  // --- Rendering ---
  function renderStats() {
    const derived = getDerivedStats();
    elLickCount.textContent = formatNum(state.licks);
    elClickPower.textContent = formatNum(derived.clickPower * derived.multiplier);
    elLpsValue.textContent = formatNum(derived.lps);

    const isFever = derived.isFever;
    elComboLabel.textContent = isFever
      ? `🔥 舔舔狂熱中！${comboCount} 連舔`
      : `連擊熱度：${comboCount} 連舔`;
    elMultiplierBadge.textContent = isFever ? `x${derived.multiplier} FEVER!` : `x${derived.multiplier}`;
    elMultiplierBadge.classList.toggle("fever", isFever);

    elComboFill.style.width = `${Math.round(comboHeat)}%`;
    elComboFill.classList.toggle("fever", isFever);
    elFeverAura.classList.toggle("active", isFever);

    const blushOpacity = Math.min(0.9, comboHeat / 100 + (state.totalLicks > 20 ? 0.12 : 0));
    elBlushLeft.style.opacity = blushOpacity.toFixed(2);
    elBlushRight.style.opacity = blushOpacity.toFixed(2);
  }

  // --- Skill Tree Rendering ---
  // Horizontal tree: root → branch labels → chained skill nodes (left to right).
  // Built once; per-frame updates only touch classes/text.
  const SVG_NS = "http://www.w3.org/2000/svg";
  const skillNodeEls = {}; // id -> { btn, level, cost }
  const skillEdges = []; // { from: Element, to: Element, path: SVGPathElement, targetId|null, branchId }
  let selectedSkillId = SKILLS[0].id;

  function buildSkillTree() {
    const root = document.createElement("div");
    root.className = "skill-root";
    root.style.gridColumn = "1";
    root.style.gridRow = `1 / span ${SKILL_BRANCHES.length}`;
    root.innerHTML = `<span class="skill-root-icon">👅</span><span class="skill-root-name">Chococar</span>`;
    elSkillTree.appendChild(root);

    SKILL_BRANCHES.forEach((branch, branchIdx) => {
      const label = document.createElement("div");
      label.className = `skill-branch-label branch-${branch.id}`;
      label.style.gridColumn = "2";
      label.style.gridRow = String(branchIdx + 1);
      label.innerHTML = `<span>${branch.label}</span><small>${branch.hint}</small>`;
      elSkillTree.appendChild(label);
      addSkillEdge(root, label, null, branch.id);

      let prevEl = label;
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
          buySkill(skill.id);
          renderShop();
        });
        btn.addEventListener("mouseenter", () => {
          selectedSkillId = skill.id;
          renderShop();
        });
        btn.addEventListener("focus", () => {
          selectedSkillId = skill.id;
          renderShop();
        });
        elSkillTree.appendChild(btn);

        skillNodeEls[skill.id] = {
          btn,
          orb: btn.querySelector(".skill-orb"),
          level: btn.querySelector('[data-role="level"]'),
          cost: btn.querySelector('[data-role="cost"]'),
        };
        const fromEl = prevEl.classList.contains("skill-node") ? prevEl.querySelector(".skill-orb") : prevEl;
        addSkillEdge(fromEl, skillNodeEls[skill.id].orb, skill.id, branch.id);
        prevEl = btn;
      }
    });
  }

  function addSkillEdge(from, to, targetId, branchId) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("class", `skill-link branch-${branchId}`);
    elSkillLinks.appendChild(path);
    skillEdges.push({ from, to, path, targetId });
  }

  // Element box in tree-local layout coordinates. Uses offset* (not
  // getBoundingClientRect) so CSS transforms — the modal's pop-in scale,
  // hovered node lift — don't skew the connector endpoints.
  function boxInTree(el) {
    let x = 0;
    let y = 0;
    let node = el;
    while (node && node !== elSkillTree) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent;
    }
    return { left: x, right: x + el.offsetWidth, midY: y + el.offsetHeight / 2 };
  }

  // Recompute connector geometry; call when the tree is visible (open/resize).
  function layoutSkillLinks() {
    if (elSkillTree.offsetWidth === 0) return;
    elSkillLinks.setAttribute("width", String(elSkillTree.scrollWidth));
    elSkillLinks.setAttribute("height", String(elSkillTree.scrollHeight));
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

  function renderShop() {
    if (!skillEdges.length) buildSkillTree();
    elShopLicks.textContent = formatNum(state.licks);

    for (const skill of SKILLS) {
      const els = skillNodeEls[skill.id];
      const level = skillLevel(skill.id);
      const unlocked = isSkillUnlocked(skill);
      const maxed = level >= skill.maxLevel;
      const cost = getSkillCost(skill, level);
      const affordable = unlocked && !maxed && state.licks >= cost;

      els.btn.classList.toggle("locked", !unlocked);
      els.btn.classList.toggle("learned", level > 0);
      els.btn.classList.toggle("maxed", maxed);
      els.btn.classList.toggle("affordable", affordable);
      els.btn.classList.toggle("selected", skill.id === selectedSkillId);
      els.btn.setAttribute("aria-disabled", String(!affordable));
      els.btn.setAttribute(
        "aria-label",
        `${skill.name} Lv.${level}/${skill.maxLevel}${maxed ? "（已滿級）" : unlocked ? `，${formatNum(cost)} 舔` : "（未解鎖）"}`
      );
      els.level.textContent = `${level}/${skill.maxLevel}`;
      els.cost.textContent = maxed ? "MAX" : unlocked ? `${formatNum(cost)} 舔` : "🔒";
    }

    for (const edge of skillEdges) {
      const target = edge.targetId ? SKILL_MAP[edge.targetId] : null;
      const learned = !target || skillLevel(target.id) > 0;
      const open = !target || isSkillUnlocked(target);
      edge.path.classList.toggle("learned", learned);
      edge.path.classList.toggle("open", open && !learned);
    }

    renderSkillDetail();
  }

  function renderSkillDetail() {
    const skill = SKILL_MAP[selectedSkillId];
    const level = skillLevel(skill.id);
    const unlocked = isSkillUnlocked(skill);
    const maxed = level >= skill.maxLevel;
    const cost = getSkillCost(skill, level);

    let status;
    if (!unlocked) {
      status = `🔒 需要「${SKILL_MAP[skill.parent].name}」達到 Lv.${skill.reqLevel}`;
    } else if (maxed) {
      status = "🌟 已滿級";
    } else if (state.licks >= cost) {
      status = `點擊學習：${formatNum(cost)} 舔`;
    } else {
      status = `還差 ${formatNum(cost - state.licks)} 舔（需要 ${formatNum(cost)} 舔）`;
    }

    const key = `${skill.id}|${level}|${status}`;
    if (elSkillDetail.dataset.key === key) return;
    elSkillDetail.dataset.key = key;
    elSkillDetail.innerHTML = `
      <div class="skill-detail-icon">${skill.icon}</div>
      <div class="skill-detail-info">
        <div class="skill-detail-name">${skill.name}<span class="skill-detail-level">Lv.${level}/${skill.maxLevel}</span></div>
        <div class="skill-detail-desc">${skill.desc}</div>
      </div>
      <div class="skill-detail-status${!unlocked ? " locked" : maxed ? " maxed" : state.licks >= cost ? " ready" : ""}">${status}</div>
    `;
  }

  function renderAchievements() {
    elAchList.innerHTML = "";
    let unlockedCount = 0;
    for (const ach of ACHIEVEMENTS) {
      const unlocked = Boolean(state.unlockedAch[ach.id]);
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
      elAchList.appendChild(card);
    }
    elAchCount.textContent = unlockedCount;
    elAchTotal.textContent = ACHIEVEMENTS.length;
  }

  function renderSoundBtn() {
    elBtnSound.textContent = state.soundOn ? "🔊 音效：開" : "🔇 音效：關";
    elBtnSound.setAttribute("aria-pressed", String(state.soundOn));
  }

  function renderAll() {
    renderStats();
    renderShop();
  }

  // --- Events ---
  elChococarBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    performLick(e.clientX, e.clientY);
  });

  elChococarBtn.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      performLick();
    }
  });

  elBtnSound.addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    renderSoundBtn();
    saveState();
    if (state.soundOn) playBuySound();
  });

  // --- Modals (reset confirm & shop) ---
  // Each modal: opener button, element to focus on open; closes via
  // its close buttons, backdrop click, or Esc, returning focus to the opener.
  function setupModal(modal, opener, initialFocus, closeButtons, onOpen) {
    const open = () => {
      modal.hidden = false;
      if (onOpen) onOpen();
      initialFocus.focus();
    };
    const close = () => {
      if (modal.hidden) return;
      modal.hidden = true;
      opener.focus();
    };
    opener.addEventListener("click", open);
    closeButtons.forEach((btn) => btn.addEventListener("click", close));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
    return { open, close };
  }

  const elResetCancel = document.getElementById("reset-cancel");
  const resetModal = setupModal(
    document.getElementById("reset-modal"),
    elBtnReset,
    elResetCancel,
    [elResetCancel]
  );
  const closeResetModal = resetModal.close;

  const elShopClose = document.getElementById("shop-close");
  const elShopModal = document.getElementById("shop-modal");
  setupModal(elShopModal, document.getElementById("btn-shop"), elShopClose, [elShopClose], () => {
    renderShop();
    layoutSkillLinks();
  });
  window.addEventListener("resize", () => {
    if (!elShopModal.hidden) layoutSkillLinks();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (!elShopModal.hidden) layoutSkillLinks();
    });
  }

  const elResetConfirm = document.getElementById("reset-confirm");

  elResetConfirm.addEventListener("click", () => {
    closeResetModal();
    state = createDefaultState();
    comboCount = 0;
    comboHeat = 0;
    wasFever = false;
    saveState();
    syncOrbitHelpers();
    renderSoundBtn();
    renderAchievements();
    renderAll();
    setSpeech("記憶清零了！我還是全新乾淨的 Chococar！");
  });


  // --- Loops ---
  let lastTick = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.25, (now - lastTick) / 1000);
    lastTick = now;

    // Auto-lick income
    const derived = getDerivedStats();
    if (derived.lps > 0) {
      const autoGain = derived.lps * dt;
      state.licks += autoGain;
      state.totalLicks += autoGain;
    }

    // Combo decay (slowed by the 持久熱度 skill)
    if (comboHeat > 0) {
      const elapsedSinceClick = now - lastClickTime;
      const decayRate = (elapsedSinceClick > derived.comboWindow ? 38 : 9) * derived.heatDecayFactor;
      comboHeat = Math.max(0, comboHeat - decayRate * dt);
      if (comboHeat === 0 && comboCount > 0) {
        comboCount = 0;
        wasFever = false;
      }
    }

    // Orbit helpers animation
    if (orbitNodes.length > 0) {
      orbitAngle += dt * 0.9;
      const stageRect = elStage.getBoundingClientRect();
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

    renderStats();
    if (!elShopModal.hidden) renderShop();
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
})();
