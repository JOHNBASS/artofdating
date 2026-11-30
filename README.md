# 關係練習室

給單身的關係練習網站。主力是一場給單身的情感劇本殺，五堂課是想更深入時的下一步：

- **劇本殺**《沒寄出的信》：一場 2.5 小時、6 人（3 男 3 女）的情感推理劇本殺，含最後 30 分鐘的出戲討論和回家功課。劇情從五堂課（聆聽、吵架、選擇、靠近、冒險）發想，讓玩家在角色裡親身走過大家都會遇到的情感問題：說了他不懂、一吵就冷戰、熱戀過後還要不要選擇、怕婚姻、一個人過得很好為什麼要另一半、喜歡一個人怎麼知道該不該在一起。一句話：結婚不是目的，幸福才是。首頁就是它的介紹；網站上不寫哪個角色對應哪個問題，保留神秘感。
- **課程版**：五堂課的介紹、每一堂的上課內容與互動練習，以及帶領者用的投影片和計時器。

學員在練習裡填寫的內容只存在自己的瀏覽器（localStorage），不會上傳。

## 本機預覽

```sh
npm install
npm run dev
```

打開終端機顯示的網址（預設 http://localhost:4321/artofdating/）。

## 修改內容

| 想改什麼 | 檔案 |
|---|---|
| 上課時間（幾點入場、吃哪一餐，或不安排用餐） | `src/data/sessions.js` 最上面的 `schedule` |
| 五堂課的標題、副標、摘要、上課流程（每段幾分鐘） | `src/data/sessions.js` |
| 每一堂的上課內容與練習 | `src/pages/sessions/1.mdx` ～ `5.mdx` |
| 首頁（劇本殺的介紹和報名） | `src/pages/index.astro` |
| 課程介紹頁（介紹、課程列表、流程、常見問題） | `src/pages/course/index.astro` |
| 課程介紹頁「關於愛情的四個擔心」與資料來源 | `src/data/worries.js` |
| 帶領者投影片 | `src/data/slides/1.js` ～ `5.js`（格式說明在 `src/data/slides/index.js`） |
| 帶領者計時器 | `src/pages/timer.astro` |
| 課程頁的顏色與字體 | `src/styles/global.css` |
| 課程介紹頁的顏色與字體 | `src/layouts/Landing.astro` 裡的 `:root` |
| 劇本殺的介紹、五堂課裡的情感問題（themes）、角色、流程、互動、安心承諾、回家功課、規則（不會劇透的部分） | `src/data/mystery.js` |
| 劇本殺版的劇本、線索、結局、密碼 | `private/沒寄出的信/`（不進 git，見下方「劇本殺版」） |
| 近期場次（首頁、測驗、抽卡、留言頁的報名區塊） | `src/data/events.js` |
| 流量統計、留言收信的信箱 | `src/data/site.js` |
| 「你是哪一種聆聽者？」測驗的題目和結果 | `src/data/quiz.js` |
| 好問題抽卡的題目（第 1 堂的問題卡也用這份） | `src/data/questions.js` |
| 分享到 LINE／FB／Threads 的預覽圖 | `public/og/`，用 `python3 scripts/make-og.py` 重新產生 |

課程頁是 MDX：一般文字用 Markdown 寫，練習用元件插入，例如：

```mdx
<Exercise title="練習名稱" mode="pair" minutes={10}>
說明文字
<Reflect id="唯一的代號" label="題目" />
</Exercise>
```

- `mode`：`self`（自己）、`pair`（兩人）、`table`（桌組）
- 可用元件：`Reflect`（文字框）、`Spectrum`（光譜滑桿）、`Checklist`（勾選）、`Chips`（標籤多選）、`Lists`（清單）、`Rank`（排序）、`Rewrite`（改寫練習）、`Cards`（抽卡）、`Callout`（提示框）
- 同一頁裡每個 `id` 必須不同，學員的填寫內容是用它來儲存的。改掉 `id` 會讓學員之前填的內容讀不到。

## 帶領者投影片

網址：`/present/`（頁首選單的「帶領者」）。每一堂一份投影片，照上課流程排好：封面、QR code（學員掃描打開這一堂的手機頁面）、今天的流程（每一段幾分鐘）、段落、重點、每個練習的步驟與分鐘數，最後是帶回家的約會實驗。

- **練習倒數**：有 `minutes` 的練習投影片會顯示倒數計時，按 <kbd>T</kbd> 開始／暫停，<kbd>+</kbd> <kbd>−</kbd> 加減一分鐘。時間到會輕響提示。
- **講者畫面**：按 <kbd>S</kbd> 另開一個視窗，看得到講者備註（每張的 `notes`）、下一張、現在時間，以及離下一段預定時間還有幾分鐘。兩個視窗會同步換頁和計時。
- **其他**：<kbd>F</kbd> 全螢幕、<kbd>O</kbd> 總覽、<kbd>B</kbd> 黑畫面、<kbd>D</kbd> 深色／淺色、<kbd>?</kbd> 所有快捷鍵。簡報筆的翻頁鍵可以直接用。列印（⌘/Ctrl + P）會每張一頁，可以另存 PDF 備用。

投影片的文字是另外寫的精簡版，**不會**自動跟著 `src/pages/sessions/*.mdx` 更新。修改課程頁的練習（名稱、步驟、分鐘數）時，記得也改對應的 `src/data/slides/N.js`。上課流程只寫在 `sessions.js` 一個地方，課程頁和投影片都從那裡讀；投影片的段落用**標題**對到流程裡的那一段，改段落名稱時兩邊要一起改（對不到的話，`npm run build` 會印出提醒）。

課程沒有固定星期幾、也不一定每週上，網站的文字都用「上次／下次」而不是「上週／下週」。

課程也不一定在晚上。網站的文字都用「今天／這堂課」而不是「今晚」，時間則全部從 `sessions.js` 的 `schedule` 算出來：

```js
export const schedule = { start: '18:45', meal: '晚餐' }; // 晚上班
export const schedule = { start: '14:00', meal: '下午茶' }; // 週六下午班
export const schedule = { start: '11:30', meal: '午餐' };   // 週日中午班
export const schedule = { start: '14:00', meal: null };     // 不安排用餐（每堂 2 小時）
```

改了之後，首頁的「每次幾點到幾點」、課程頁和投影片上每一段的時間、用餐投影片的「幾點回到座位」都會跟著變。每一堂的流程寫的是每段**幾分鐘**，不是幾點。

`meal` 寫 `null` 就是不安排用餐：五堂的用餐段（30 分鐘）和用餐投影片會自動拿掉，入場破冰後直接進入第一段，每堂變成 2 小時；首頁、網站說明和第 1 堂投影片備註裡「一起吃飯」的說法也會換成不提吃飯的版本。首頁「每一堂的流程」第一段的照片是晚餐桌，不安排用餐時可以考慮換一張。

## 課程介紹頁的設計系統與動態

課程介紹頁（`/course/`）用 [tasteskill](https://github.com/Leonxlnx/taste-skill) 的版型系統，檔案在 `public/assets/`（`system.css`、`motion/`、`layout/`、`moments/` 等）。這些是套件原檔，**不要直接修改**；課程介紹頁自己的樣式寫在 `course/index.astro` 開頭的 `<style>`。

課程介紹頁的動態與特效：

| 位置 | 特效 |
|---|---|
| 英雄區 | 載入時標題、說明和按鈕依序浮現；標題裡的「單身／情侶」輪流替換 |
| 關於愛情的四個擔心 | 數字像里程表一樣滾動；小圖捲到時才畫出來（曲線描繪、點陣逐一亮起、長條伸長） |
| 我們相信的事 | 捲動時一個詞一個詞亮起來 |
| 五堂課 | 標題逐行升起；滑過或點一堂，右邊換成那一堂的照片 |
| 每一堂的流程 | 畫面固定，捲動時三個段落依序展開，右邊照片跟著換 |
| 常見問題 | 照片進入畫面時像相片顯影 |
| 結尾 | 五堂課的關鍵字標籤（滑過會變色） |
| 全站 | 按鈕、連結、卡片的滑鼠與按壓回饋 |

系統設定「減少動態效果」的使用者，會直接看到靜止的完成畫面；沒有 JavaScript 時內容也完整。

注意：tasteskill 的規則建議服務類網站每頁只用一到兩個捲動特效，目前的數量是應需求刻意加多的，所以它的檢查器會列出「特效太多」之類的提醒。

另外，tasteskill 原本讓每個區塊剛好佔一屏或兩屏；在比較矮或比較窄的視窗（例如 1000×650）會出現大片空白或把文字切掉，所以課程介紹頁已改成**區塊高度依內容決定**（`course/index.astro` 樣式最後一段）。英雄區至少一屏，放不下時會自己長高。

### 照片

課程介紹頁的 12 張照片（首頁選版本的兩張也從這裡挑）都是用 AI（Codex 圖像生成）做的示意圖，統一成傍晚燭光、台北窗景的色調，畫面裡不出現人臉。如果改成白天上課，這些照片的氣氛會和實際時段不一樣，可以考慮重新生成白天版本或換成現場照。頁尾有一行「照片皆為 AI 生成的示意圖」。有了課程現場的照片後，可以放進 `public/assets/img/`，再改 `course/index.astro` 裡對應的檔名和 `alt`：

| 位置 | 檔名 |
|---|---|
| 英雄區（滿版） | `ai-hero-*.jpg` |
| 四個擔心 | `ai-worries-*.jpg` |
| 五堂課（每堂一張） | `ai-s1-listen`、`ai-s2-repair`、`ai-s3-choose`、`ai-s4-share`、`ai-s5-journey` |
| 每一堂的流程（三段） | `ai-e1-dinner`、`ai-e2-practice`、`ai-e3-home` |
| 常見問題 | `ai-faq-*.jpg` |

## 劇本殺版《沒寄出的信》

| 網址 | 給誰 | 內容 |
|---|---|---|
| `/mystery/` | 所有人 | 完整介紹：六個角色、流程、互動、承諾、行前須知、規則（不劇透） |
| `/mystery/play/` | 玩家 | 掃名牌背面的 QR code（或輸入代碼）打開自己的劇本；第二、三幕要等 DM 公布密碼；第三幕點選結局，畫面出現自己的台詞 |
| `/mystery/dm/` | DM | 流程與倒數、小劇場一覽、老闆（梅姐／梅叔可切換）要說的話、線索、還原與結局、真相、每個角色的劇本、密碼 |
| `/mystery/print/` | DM | 列印包：角色名牌（含 QR code）、線索卡、七封信、問題卡、觀察表、欣賞卡、回家功課卡（雙面）、想再聊聊卡 |

### 角色封面圖

每個角色的劇本最上面有一張封面圖，介紹頁的角色卡片和 DM 控制台也會用到。圖在 `public/assets/img/mystery/cover-<角色>-1024.jpg`、`-600.jpg`，是 AI（Codex 圖像生成）做的虛構人物肖像，和首頁照片同一個暖色調，看得到臉和表情；刻意避開所有線索（不會出現毛帽、登山錶、保溫瓶、信），所以放在公開的地方不會劇透。舊的不露臉版本備份在私人 repo 的 `封面原圖/v1-不露臉/`。換圖時兩個尺寸都要換，比例是 2:3。

### 劇本放在哪裡

這個 repo 是公開的，劇本和真相不能直接放進來。所以：

- **原稿**放在 `private/沒寄出的信/`，這個資料夾在 `.gitignore` 裡，**不會進 git**，只存在原作者的電腦上。請另外備份（例如放進私人雲端硬碟）。
  - `roles/<角色>.md`：六個角色的劇本，用 `## 第一幕／## 第二幕／## 第三幕` 分幕。`{{信}}`、`{{選擇}}`、`{{線索:P1}}` 會自動換成對應的內容。
  - `dm.mjs`：流程、小劇場一覽、老闆要說的話、線索卡、十年前的信、結局小劇場的台詞、還原清單、真相、出戲流程、問題卡。
  - `passwords.json`：DM 密碼、每個角色的代碼、第二三幕的密碼。
- 改完原稿後執行：

  ```sh
  npm run seal
  ```

  會檢查劇本有沒有缺漏，然後加密成 `src/data/mystery-sealed.json`。**這個加密檔可以公開上傳**，沒有密碼看不到內容。記得把它一起 commit。

### 密碼怎麼用

- **角色代碼**：每個角色一組，印在名牌背面，也做成 QR code。只能打開自己的角色，看不到別人的。
- **第二、三幕密碼**：DM 在流程裡唸出來。要同時有角色代碼和幕密碼，才打開得了那一幕，所以沒辦法偷看下一幕。
- **DM 密碼**：打開 DM 控制台和列印包。

改了角色代碼，就要重新印名牌（QR code 會變）。密碼只存在 `passwords.json` 和 DM 控制台裡，不要寫在公開的地方。

### 老闆是男生還是女生

DM 全程扮演咖啡館老闆，戲份很少（開場、叫小劇場、唸密碼、最後一句話）。DM 控制台右上角可以切換**梅姐／梅叔**：

- 切換後，控制台和列印包裡的「梅姐／老闆娘／她」會換成「梅叔／老闆／他」。
- 列印包印出來的名牌 QR code 會帶著這個設定，玩家掃了之後，手機上的劇本也會跟著換。**切換後要重新印名牌。**
- 還沒切換過時用哪一個，由 `src/data/mystery.js` 的 `hostGender` 決定（預設 `'female'`）。

寫劇本原稿時，老闆照常寫「梅姐」「老闆娘」；指老闆的「她」要寫成 `{{她}}`，`npm run seal` 才知道要換。

### 當天怎麼帶

1. 活動前一週照 DM 控制台「流程」分頁最上面的「行前準備」做：分角色、建 LINE 群組、D-5 在群組傳梅姐的訊息、D-2 公布誰演誰、準備道具（上鎖的鐵盒、空椅子、X 卡⋯⋯）。在 DM 控制台選好梅姐或梅叔，再打開列印包印出所有東西。名牌沿中線對折，七封信放進信封；回家功課卡雙面列印（長邊翻頁），背面的「主辦人的話」在 `private/沒寄出的信/dm.mjs` 的 `hostNote`，請換成你自己的話。
2. 當天用平板或手機打開 DM 控制台，照「流程」分頁一段一段帶，共 12 段：入場與開場、讀第一幕、角色破冰（點名、點飲料、你還記得嗎、合照還原）、重逢與密碼鎖、第一輪、讀第二幕、第二輪、還原、第三幕（送出時刻＋結局）、出戲、兩兩討論、回家功課與想再聊聊卡。每段有要做的事、要說的話和倒數。小劇場的台詞都在玩家自己的劇本裡，DM 只要叫場。
3. 不投票。還原時大家一起把故事拼起來，有人說出一件真相，就在「還原與結局」分頁打勾；最後老闆的一句話會依打勾的數量自動選好。結局由每個玩家在手機上選、自己演。
4. 同一場的玩家事先加進同一個 LINE 群組（行前訊息都在群組裡傳），所以大家本來就聯絡得到彼此。「想再聊聊卡」是給不好意思開口的人：當場收回，雙方都勾的，才各別私訊告訴兩個人；沒互勾的不告訴任何人。回家功課卡勾了「願意收到通知」的人，才在兩週內聯絡。
5. 時間從課程的上課時間（`src/data/sessions.js` 的 `schedule.start`）往下算，總長 2.5 小時。

**安全設計：** 整場不需要肢體接觸；說 pass 或用手遮眼低頭就跳過；DM 用 OK 手勢確認大家的狀況；告白和道歉可以看著信或空椅子說，避免角色的感情投射到真人身上。

**AI 影片（選用）：** 適合放在不需要即時回應的段落，例如打開膠囊前 1 分鐘的「舊 DV 拍的畢業那天」（遠景、背影、手、山景，不拍正臉、沒有對白）。老闆的演出、讀信、送出時刻和出戲一定要真人。

## 增加曝光的工具

| 網址 | 做什麼 |
|---|---|
| `/quiz/` | 「你是哪一種聆聽者？」1 分鐘測驗。測完產生一張限時動態尺寸的結果卡（有 QR code 和下一場活動），也可以複製連結給朋友；朋友打開會先看到「你的朋友是〇〇」，再換他測 |
| `/questions/` | 好問題抽卡。約會、聊天都用得到，可以複製題目傳給別人 |
| `/appreciation/` | 欣賞卡產生器（給帶領者用，不會被 Google 收錄）。見下方「欣賞卡怎麼用」 |
| `/contact/` | 留言給我、一起來做這件事 |
| `/sitemap.xml` | 給 Google 的頁面清單 |

首頁有「近期場次」（`#signup`），常見問題旁邊有免費小工具和「留言給我」，每一頁頁尾也有這幾個連結。

### 新增場次

在 `src/data/events.js` 的 `events` 裡多加一筆（`kind`：劇本殺寫 `'mystery'`、課程體驗寫 `'course'`，以及標題、日期、時間、地點、ACCUPASS 報名網址），push 之後首頁、測驗、抽卡、留言頁的報名區塊都會出現，首頁也會附上給 Google 看的活動資料。**場地確定後記得填 `venue`。**

**什麼時候從網頁上消失：** 過了報名截止時間就自動藏起來，不用重新 push。`deadline` 沒寫時，截止時間就是活動開始那一刻（例如 12/12 14:00）；想提早截止就寫 `deadline: '2026-12-11 23:59'`，報名區塊上也會顯示「報名到 12/11（五）23:59」。網站只負責藏起來，ACCUPASS 那邊的報名截止要另外設。

給 Google 看的活動資料是在 push 時產生的，要等下次 push 才會拿掉；Google 本來就不會顯示已經過去的活動，所以沒關係。

### 流量統計（Google Analytics 4）

1. 到 [analytics.google.com](https://analytics.google.com) 建立一個資源，新增「網站」資料串流，網址填 `https://johnbass.github.io/artofdating/`。
2. 複製「評估 ID」（`G-` 開頭），填進 `src/data/site.js` 的 `gaId`，push。
3. 「加強型評估」預設是開的，會自動記錄點了哪些外部連結（包括 ACCUPASS 報名按鈕）。網站另外會送這些事件：

| 事件 | 什麼時候 |
|---|---|
| `signup_click` | 點了報名按鈕（`from` 是從哪一頁點的） |
| `quiz_start`、`quiz_complete` | 開始、做完測驗（`listener_type` 是結果） |
| `quiz_share_image`、`quiz_copy_link` | 分享或下載結果卡、複製測驗連結 |
| `question_draw`、`question_copy` | 抽卡、複製題目 |
| `contact_submit` | 送出留言 |

帶領者、DM、玩家劇本、列印包、計時器、欣賞卡這些頁面不會載入統計。

### 來源標記：知道人是從哪裡來的

在不同地方貼連結時，網址後面加上 `utm_source`，Google Analytics 就分得出來是哪個管道帶來的人：

| 貼在哪裡 | 連結 |
|---|---|
| Threads | `https://johnbass.github.io/artofdating/quiz/?utm_source=threads` |
| Instagram 個人檔案 | `https://johnbass.github.io/artofdating/?utm_source=instagram` |
| LINE | `https://johnbass.github.io/artofdating/?openExternalBrowser=1&utm_source=line` |
| ACCUPASS 活動頁的「相關連結」 | `https://johnbass.github.io/artofdating/?utm_source=accupass` |

結果卡上的 QR code 已經帶著 `utm_source=story`，複製的測驗連結帶著 `utm_source=share`。

### 留言給我：收信設定

信箱寫在 `src/data/site.js` 的 `contact`（拆成兩半，網頁原始碼裡不會出現完整的信箱）。

- **還沒設定時**：訪客按「送出」會打開他自己的 Email App，內容已經填好，再由他按寄出。
- **想讓留言直接寄到信箱**：到 [web3forms.com](https://web3forms.com) 輸入收信的 Email，Access Key 會寄到那個信箱；把它填進 `contact.web3formsKey`，push。免費方案一個月 250 則。這組金鑰本來就是放在網頁上用的，公開沒關係。

### 讓 Google 找到網站

1. 到 [Google Search Console](https://search.google.com/search-console) 新增資源，選「網址前置字元」，填 `https://johnbass.github.io/artofdating/`。如果已經設定好 Google Analytics，可以直接用它來驗證。
2. 在左邊「Sitemap」提交 `sitemap.xml`。

GitHub Pages 的子路徑沒辦法在網域根目錄放 `robots.txt`，所以 sitemap 要像上面這樣手動提交一次。以後換成自己的網域，改 `astro.config.mjs` 的 `site` 和 `base` 就好，分享預覽圖、sitemap、活動資料的網址都會跟著變。

### 分享預覽圖

每一頁分享出去時顯示的圖：首頁和課程頁用 `public/share.jpg`，五堂課、劇本殺、測驗、抽卡、留言頁用 `public/og/` 裡的圖。改了課程標題、劇本殺標題或測驗類型之後，執行 `python3 scripts/make-og.py` 重新產生（需要 Pillow：`pip3 install pillow`）。

LINE 和 Facebook 會把預覽圖存起來一段時間。換了圖卻沒更新時，可以到 [Facebook 分享偵錯工具](https://developers.facebook.com/tools/debug/) 按「再次抓取」。

### 欣賞卡怎麼用

1. 活動最後，大家在紙卡上寫下對每個人的欣賞。
2. 結束後打開 `/appreciation/`，輸入名字和寫給他的話（一行一句，最多 12 句），按「產生圖卡」。
3. 按「複製專屬連結」，用 LINE 傳給他。他打開就看得到自己的卡片，可以存下來或直接分享到限時動態；卡片底部有網站的 QR code。

卡片內容只放在連結 `#` 後面，不會上傳到任何地方，這一頁也不會被 Google 收錄。

## 部署到 GitHub Pages

1. 在 GitHub 建立 repo（免費帳號需為 **public**），名稱和 `astro.config.mjs` 裡的 `base` 一致（預設 `artofdating`）。
2. 推送到 `main` 分支。
3. 到 repo 的 **Settings → Pages → Build and deployment**，Source 選 **GitHub Actions**。
4. 之後每次推送到 `main`，`.github/workflows/deploy.yml` 會自動建置並發布到
   `https://johnbass.github.io/artofdating/`。

如果帳號或 repo 名稱不同，修改 `astro.config.mjs` 的 `site` 和 `base` 即可。

## 分享給學員

學員多半用手機開啟。LINE 的內建瀏覽器無法下載檔案，關掉後筆記也可能不見，所以在 LINE 群組或 QR code 裡分享連結時，請在網址後面加上 `?openExternalBrowser=1`，LINE 就會改用手機的預設瀏覽器開啟：

```
https://johnbass.github.io/artofdating/?openExternalBrowser=1
```

在 Facebook、Instagram 等 App 裡開啟網站時，頁面上方會提示學員改用瀏覽器開啟。

每一堂頁面底部的「保存我的筆記」會依裝置自動調整：手機顯示「傳給自己保存」（打開系統分享選單），電腦以「下載文字檔」為主，所有裝置都可以「複製全部文字」。

## 版權提醒

本課程內容為原創，研究與書籍皆於頁面中註明出處。請勿將其他課程的手冊、影片或逐字稿放進這個 repo。
