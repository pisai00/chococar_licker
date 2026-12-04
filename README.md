# 👅 Chococar Licker

點一下 Chococar，就能舔一下的互動式 Clicker 小遊戲！

## ✨ 特色功能
- **點一下舔一下**：點擊 Chococar 會觸發 SVG 舌頭動畫、水光特效與 `+N 舔` 浮動數字。
- **部位反應台詞**：點擊 **頭髮、紅藍異色瞳、臉頰、西裝領帶** 會有不同的吐槽對話，角色還會彈跳與臉紅。
- **連擊狂熱 (FEVER)**：快速連點累積連擊熱度，最高可觸發 **x5 FEVER** 模式。
- **舔舔商店與成就**：可購買點擊強化與自動舔舔幫手，並支援 `localStorage` 自動存檔與 Web Audio API 合成音效。

## 🚀 本機執行 / GitHub Pages 部署
本專案為純靜態網頁（HTML / CSS / JavaScript ES Modules），無須建置步驟。
因為使用 ES Modules，**不能直接雙擊 `index.html`**（瀏覽器會擋 `file://` 的模組載入），請用任一靜態伺服器開啟：

```bash
npx http-server . -p 5500 -c-1
# 然後打開 http://127.0.0.1:5500
```

推上 GitHub 後，可在 Repository 的 **Settings → Pages** 將 Branch 設為 `main`（`/ (root)`），即可直接透過 GitHub Pages 線上遊玩！

## 🗂️ 專案結構
```
index.html            頁面骨架與彈出視窗
css/
  base.css            色彩變數、reset、背景
  layout.css          頂欄、按鈕、主版面格線、卡片
  modal.css           彈出視窗
  stage.css           數值列、連擊條、對話框、角色舞台與特效
  skill-tree.css      技能樹（開放技能）
  skill-panel.css     左側技能等級欄（升級技能）
  achievements.css    成就列表
  toast.css           通知
  responsive.css      RWD 斷點
src/
  main.js             進入點：事件綁定、彈窗、遊戲迴圈
  audio.js            Web Audio 合成音效
  utils.js            數字格式化等小工具
  data/               純資料：技能樹、成就、台詞
  core/               遊戲邏輯：存檔狀態、數值計算、點擊/購買/重置動作
  ui/                 畫面渲染：DOM 參照、數值列、技能樹、技能等級欄、成就、特效、彈窗
```

想調整平衡（價格、等級上限、效果）只需改 `src/data/skills.js`。

## 📄 授權條款 (License)
本專案採用 [MIT License](LICENSE) 授權。
