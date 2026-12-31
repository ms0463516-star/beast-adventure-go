# 《今天去哪耍》伺服器版（好友團 + GM）

伺服器版 = 大家連同一個網址玩同一個世界：存檔在伺服器、共同排行、每週共鬥、好友切磋，
**第一位團員就是 GM（團長）**，可以產生邀請碼、發公告、寄獎勵、金幣倍率、怪物強度、停權、備份/還原。
GitHub Pages 單機版不受影響，兩邊存檔分開。

## 架構

- `server.mjs`：Node 20+、零外部依賴。serve 打包後的 `dist/index.html`（自動切連線模式），
  `POST /api` 處理所有操作，規則沿用 `js/office.js`（與單機版同一套，避免兩邊數值不一致）。
- `GET /healthz`：健康檢查（回傳團員數與運行時間）。
- 存檔：`DATA_DIR`（預設 `./data-server/`）下的 `room.json`（全團進度）+ `accounts.json`（暱稱/通行字雜湊），
  原子寫入並保留 `.bak` 備份；檔案損壞時自動讀備份。
- 登入方式：
  - **GM**：用 `GM_CODE` 認領（見下）。
  - **朋友**：GM 在「GM 管理室 → 團員」產生一次性邀請碼（24 小時有效），朋友開網址填
    暱稱 + 邀請碼 + 自訂通行字加入；之後用暱稱 + 通行字登入，換裝置也可以。
  - 每人另有個人登入碼（旅人證裡可看），貼上也能登入，請勿分享。
- 上限 10 人（office.js 既有設定）。

## GM 如何認領（重要）

部署時設定環境變數 **`GM_CODE`** = 一組夠長的隨機字串（例如 20 字以上的亂碼，不要用生日或常用密碼）。
伺服器第一次啟動會自動建立 GM 帳號（第一位團員，暱稱 = `GM_NAME`，預設「團長」，進遊戲可改名）。

認領方式（任一）：
1. 開遊戲 →「已經加入過／GM 登入」→ 暱稱任意填、通行字填 `GM_CODE`。
2. 或把 `GM_CODE` 直接貼進「個人登入碼」欄位登入。

登入後左上角旅人證會顯示 GM，點進去有「GM 管理室」。
建議登入後在旅人證裡設定自己的通行字，之後用暱稱 + 通行字登入即可。

注意：
- `GM_CODE` 就是 GM 的鑰匙，**不要傳給朋友、不要寫進 GitHub repo**（render.yaml 用 `sync: false`，部署時在後台填）。
- 部署後**不要改 `GM_CODE`**，改了會與既有存檔不符、伺服器拒絕啟動（防別人搶 GM）。真的要換，先備份存檔再處理。
- 沒設定 `GM_CODE` 時，伺服器會在 `DATA_DIR/owner.key` 產生 GM 登入碼並印在啟動 log（本機測試用；雲端請務必設定 GM_CODE）。

## 部署：Render（免費方案，推薦先試）

1. 註冊 [Render](https://render.com)（可用 GitHub 帳號登入）。
2. 把整個 `TodayTrip` 資料夾推到一個 GitHub repo（`data-server/`、`dist/` 已在 `.gitignore`，不會被推上去）。
3. Render 後台 → **New → Blueprint** → 選該 repo（會自動讀 `render.yaml`）。
4. 填 `GM_CODE`（自己想一組長隨機字串），按 Apply 部署。
5. 部署完成會得到 `https://todaytrip-xxxx.onrender.com` 網址，自己先開、用 GM_CODE 登入確認 GM 身分，
   再到 GM 管理室產生邀請碼，連同網址傳給朋友。

其他平台也可以：Railway / Fly.io / 自己的 VPS 都是 `npm run build && npm start`（`Procfile` 已附），
記得設定 `GM_CODE`，平台給的 `PORT` 會自動使用。

## 環境變數

| 變數 | 說明 | 預設 |
|---|---|---|
| `PORT` | 監聽埠（雲端平台自動提供） | `8787` |
| `HOST` | 監聽位址 | `0.0.0.0` |
| `GM_CODE` | GM 認領碼（部署必填，夠長的隨機字串） | 無（產生 owner.key） |
| `GM_NAME` | GM 初始暱稱 | `團長` |
| `DATA_DIR` | 存檔目錄（持久磁碟掛載路徑） | `./data-server` |

## 免費方案限制（先知道再玩）

- **休眠**：Render 免費方案閒置約 15 分鐘會休眠，下一個人開啟要等約 30～60 秒喚醒，屬正常。
- **存檔會消失**：免費方案磁碟是暫時的，**重新部署、重啟或休眠喚醒後存檔可能被清空**
  （全團進度、帳號、GM 身分一起歸零，需要重新認領與邀請）。
  先試玩、確認朋友有興趣再升級。
- **升級持久存檔**：Render 付費方案（約 US$7/月起）加 Persistent Disk，
  把 `render.yaml` 裡 disk 註解打開、`DATA_DIR` 改成 `/var/data` 重新部署，存檔就長期保留。
  也可以改用 Railway / Fly.io 的 volume，原理相同：`DATA_DIR` 指向掛載的持久目錄。
- 免費方案流量與運算有限，10 人好友團綽綽有餘；遊戲頁面約 9MB，第一次開啟較慢，之後瀏覽器會快取驗證。

## 本機測試

```bash
node scripts/build-data.mjs && node scripts/pack.mjs   # 打包遊戲
GM_CODE=自己想一組長碼 node server.mjs                  # 開 http://127.0.0.1:8787/
node scripts/test-server.mjs                            # 自動化測試（GM/邀請/存檔/重啟保留）
```

更新遊戲版本：改完專案後重新部署即可（build 會重新打包），存檔在 `DATA_DIR` 不受影響（付費持久磁碟時）。

<!-- 登入強化版同步 -->
<!-- 邀請訊息複製版同步 -->
