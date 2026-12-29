# 日本47城市・日語對話冒險 (Japan 47-City Dialogue Quest)

一款專為手機與電腦打造的日語實用對話闖關網頁遊戲！涵蓋**問候語、旅行交通、過海關、用餐點餐、求助應急、就醫藥局** 6 大主題，共 **47 個日本都道府縣城市關卡**，每關精選 **5 句精簡實用對話**，過 1 關即可在**真實日本47都道府縣向量地圖**上解鎖下一個城市並收集印章！

## 功能特色

- **🗾 真實日本 47 都道府縣向量地圖**：內建在地打包的真實日本行政區輪廓 SVG（[data/japan-map.svg](data/japan-map.svg)，僅 28 KB，不依賴外部地圖 CDN），支援地區快速放大（北海道／東北／關東／中部／關西／中國／四國／九州／沖繩）、`＋／－／⟲` 縮放、拖曳平移與滑鼠懸停提示。
- **💬 每次 5 句獨立實戰對話**：47 城皆有專屬情境（共 235 句），附學習小筆記與過關回顧。
- **🔊 日語發音朗讀**：使用瀏覽器內建 Web Speech API (`ja-JP`)，支援自動朗讀、重播與慢速（0.72x）跟讀。
- **📈 彈性難度與即時詞庫管理**：所有詞庫與難度都在 [data/levels.json](data/levels.json)（標準 `schemaVersion: "1.0"`），點擊右上角 **🗄️ 詞庫 / JSON** 即可匯出／匯入 JSON、新增難度設定或直接修改單句對話。

## 本機啟動

本專案為**純靜態網頁**（無需 Node、無需打包編譯），直接用任意靜態伺服器即可開啟：

```powershell
cd C:\Users\Irene_Lin\.gemini\antigravity\scratch\japan-47-dialogue-quest
python -m http.server 8765
```

- 電腦開啟：`http://localhost:8765`
- 手機測試（同一 Wi-Fi）：開啟 `http://<你的電腦IP>:8765`

## 公開網頁部署（免費靜態託管）

整個資料夾 `japan-47-dialogue-quest` 皆使用相對路徑（`./data/levels.json`、`./data/japan-map.svg`、`./js/...`），可直接整包上傳至以下任一平台立即上線：

- **GitHub Pages**：將整個資料夾推送到 GitHub Repo → Settings → Pages 啟用即可。
- **Cloudflare Pages / Netlify Drop**：直接將 `japan-47-dialogue-quest` 資料夾拖曳上傳即可獲得公開 HTTPS 網址（手機直接點開可玩，也能「加入主畫面」）。

## 地圖資料授權

日本 47 都道府縣 SVG 輪廓資料採用 [Geolonia Japanese Prefectures](https://github.com/geolonia/japanese-prefectures)（MIT License）。
