// All DOM references in one place. Module scripts run after parsing,
// so every element already exists here.
const byId = (id) => document.getElementById(id);

export const dom = {
  // Stats & combo
  lickCount: byId("lick-count"),
  clickPower: byId("click-power"),
  lpsValue: byId("lps-value"),
  comboLabel: byId("combo-label"),
  multiplierBadge: byId("multiplier-badge"),
  comboFill: byId("combo-fill"),
  speech: byId("speech-bubble"),

  // Character stage
  stage: byId("character-stage"),
  chococarBtn: byId("chococar-btn"),
  rig: byId("chococar-rig"),
  blushLeft: byId("blush-left"),
  blushRight: byId("blush-right"),
  wetSparkles: byId("wet-sparkles"),
  feverAura: byId("fever-aura"),
  orbitLayer: byId("orbit-layer"),
  fxLayer: byId("fx-layer"),
  tongueTemplate: byId("tongue-template"),

  // Skill tree (shop modal)
  shopModal: byId("shop-modal"),
  shopClose: byId("shop-close"),
  shopLicks: byId("shop-licks"),
  skillTree: byId("skill-tree"),
  skillLinks: byId("skill-links"),
  skillDetail: byId("skill-detail"),

  // Skill level panel (left column)
  skillPanelList: byId("skill-panel-list"),

  // Achievements
  achList: byId("achievements-list"),
  achCount: byId("ach-count"),
  achTotal: byId("ach-total"),

  // Top bar & reset modal
  btnShop: byId("btn-shop"),
  btnSound: byId("btn-sound"),
  btnReset: byId("btn-reset"),
  resetModal: byId("reset-modal"),
  resetConfirm: byId("reset-confirm"),
  resetCancel: byId("reset-cancel"),

  toastContainer: byId("toast-container"),
};
