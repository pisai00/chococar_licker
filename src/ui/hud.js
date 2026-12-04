// Stats bar, combo gauge, blush, and the sound toggle label.
import { game } from "../core/state.js";
import { getDerivedStats } from "../core/stats.js";
import { formatNum } from "../utils.js";
import { dom } from "./dom.js";

export function renderStats() {
  const { state, comboCount, comboHeat } = game;
  const derived = getDerivedStats();
  dom.lickCount.textContent = formatNum(state.licks);
  dom.clickPower.textContent = formatNum(derived.clickPower * derived.multiplier);
  dom.lpsValue.textContent = formatNum(derived.lps);

  const isFever = derived.isFever;
  dom.comboLabel.textContent = isFever
    ? `🔥 舔舔狂熱中！${comboCount} 連舔`
    : `連擊熱度：${comboCount} 連舔`;
  dom.multiplierBadge.textContent = isFever ? `x${derived.multiplier} FEVER!` : `x${derived.multiplier}`;
  dom.multiplierBadge.classList.toggle("fever", isFever);

  dom.comboFill.style.width = `${Math.round(comboHeat)}%`;
  dom.comboFill.classList.toggle("fever", isFever);
  dom.feverAura.classList.toggle("active", isFever);

  const blushOpacity = Math.min(0.9, comboHeat / 100 + (state.totalLicks > 20 ? 0.12 : 0));
  dom.blushLeft.style.opacity = blushOpacity.toFixed(2);
  dom.blushRight.style.opacity = blushOpacity.toFixed(2);
}

export function renderSoundBtn() {
  const on = game.state.soundOn;
  dom.btnSound.textContent = on ? "🔊 音效：開" : "🔇 音效：關";
  dom.btnSound.setAttribute("aria-pressed", String(on));
}
