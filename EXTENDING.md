# 擴充指南

資安新手村是純靜態網站：內容都在 `js/data/`，`js/app.js` 只負責把內容畫出來。
加新內容通常只要改資料檔，不用碰 `app.js`。

## 檔案地圖

| 檔案 | 放什麼 |
| :--- | :--- |
| `js/boot.js` | 載入清單和版本號。**新增任何 JS 檔都要加在這裡**（一開始就載入的放 `FILES`，用到才載入的放 `LAZY`，見下方「載入方式」）；改完 JS 把 `VERSION` 加 1，`index.html` 裡 `boot.js?v=` 也要一起改 |
| `js/data/site.js` | 登場人物 `CAST`、等級 `LEVELS`、XP 規則 |
| `js/data/modules.js` | 路線（模組）清單、路線封面 |
| `js/data/moduleN.js` | 各路線的關卡 |
| `js/data/glossary.js` | 術語辭典與分類 |
| `js/data/comics.js` | 手工漫畫分鏡（選填） |
| `js/data/steps.js` | 手工互動上課步驟（選填） |
| `js/data/machines.js` | 模擬終端機的假主機：檔案、權限、行程、連線、排程（`TERM_MACHINES`） |
| `js/data/exam-ipas.js` | 模擬考的 iPAS 風格練習題（`EXAM_BANK`、分科 `EXAM_SETS`），全部自己寫，不抄官方試題 |
| `js/data/labs.js` | 靶場導引的平台清單（`LABS`）；`after` 寫上完哪幾關，該關的上課總結畫面就會自動列出 |
| `js/data/packets.js` | 封包檢視器的封包資料（`CAPTURES`），用 `PKT.tcp / udp / dnsQ / dnsA / arp` 產生 |
| `js/ext/*.js` | 新題型、新上課步驟、新內容區塊、新頁面 |
| `css/fonts/huninn-sub.woff2` | 網站自帶的精簡版 Huninn 字型（只含網站用到的字）。**新增或修改文字後**在外層專案跑 `python tools/font/make_font.py` 重新產生（`--check` 只檢查有沒有缺字）；沒跑的話新字會用備用字型顯示 |

## 三條規則

1. **關卡 id 上線後不能改**，也不能重複。進度紀錄（localStorage）、`COMICS[id]`、`STEPS[id]`、網址都靠它。
   新關卡的 id 選一個沒用過的就好，不用連號，例如進階路線用 101、102…。
2. **畫面上的「第 N 關」是自動算的**：依照「路線的 `order` → 關卡的 `order`（沒寫就用 id）」排序後的位置。
   想把關卡插在中間，調整 `order` 就好，其他關卡的編號會自動往後推。
3. **內容裡不要寫死「第 9 關」**，改寫成 `{{lesson:9}}`（9 是 id），畫面上會變成指向那一關、編號正確的連結。

## 新增一條路線

1. 在 `js/data/modules.js` 加一筆：`{ id: 'linux', order: 110, tier: '進階', area: '地下機房', name: '…', sub: '…', img: 'img/covers/linux.webp' }`
   - `order` 決定排列位置，用 10、20、30 這種有間隔的數字，方便之後插入
   - 只要有一條路線的 `tier` 跟其他路線不同，首頁分頁就會標出「基礎／進階」
   - 還沒有關卡時先加 `soon: true`，首頁會顯示「籌備中」
   - 封面圖 `img`：960×390 webp（Gemini 生成，比例 320:130）；沒有圖可以改給 `cover`（SVG），兩個都沒給會用預設封面
2. 新增 `js/data/module4.js`（寫法照 `module1.js`），每關的 `module` 填路線的 id。
3. 把新檔名加進 `js/boot.js`。

## 新增一關

照 `module1.js` 的格式寫一個物件 `push` 進 `window.LESSONS`。必填欄位：
`id, module, minutes, title, teaser, story, core, versus, takeaways, cliff, terms, quiz`。

- 漫畫和互動步驟可以之後再補：沒有 `COMICS[id]` 時，會用 `story.lines` 自動排分鏡；沒有 `STEPS[id]` 時，會用 `core` 自動拆成步驟。
- `terms` 裡的術語要先在 `glossary.js` 建好。
- 每關都要寫學習目標 `goals`（2～4 句，上課第一步會先列出來），並在 `STEPS[id]` 裡教完那一件的步驟寫 `teaches: N`（第 N 件，從 1 數），例如 `{ kind: 'choice', teaches: 2, q: … }`；同一步教完兩件就寫 `teaches: [1, 2]`。上課時離開那一步，右欄「這一關要學會」就勾那一件，進度記在 localStorage（`goals` 欄位）；整關上完一定全部打勾。因為標記跟著步驟走，插入或刪除步驟不用改別處。每一件都要有步驟教、N 不能超過目標數，內容檢查會提醒。沒有 `STEPS[id]` 的關卡，就是整關上完才一起打勾。
- 改完內容在外層專案跑 `node tools/check_content.js`，會列出問題：id 重複、少欄位、術語或 `{{lesson:N}}` 不存在、題型／步驟／內容區塊沒有對應的程式、延後載入的種類沒在 `KINDS` 登記、選擇題正解數量不對、模擬考題庫的 id／關卡／分科不對等等。`python sync_repo.py --apply` 同步前會自動跑，有問題就不同步。規則在 `tools/content/check.js`，改規則後跑 `node --test "tools/content/*.test.js"`。（網頁本身不再做內容檢查。）

## 載入方式（2026-12-10 起）

為了讓首頁快一點，`boot.js` 把檔案分成兩種：

- **`FILES`：一開始就載入**，依順序執行。首頁、辭典、進度計算會用到的都在這裡：各路線的關卡資料、辭典、互動步驟、iPAS 題庫（首頁地圖要算題數）、地圖、`app.js`。
- **`LAZY`：用到才載入**，一組一組列：漫畫分鏡 `comics`、靶場 `labs`、模擬終端機 `term`、案件調查 `case`、封包檢視器 `pkt`、模擬考 `exam`。每組寫成 `{ files: [...], provides: { quiz: [...], steps: [...], blocks: [...] } }`，`provides` 是這一組註冊的題型／上課步驟／內容區塊名稱，**只寫這一次**；`KINDS`（名稱 → 組名）和模擬考要先載的組都由它推算。
  - 進到某一關之前，`app.js` 會看這一關的題型（`quiz.type`）、上課步驟（`kind`）、內容區塊（`type`），對照 `provides` 推算出的 `KINDS` 決定要先載哪幾組；漫畫和靶場每一關都會載。
  - 進到延後載入的頁面（`PAGES`，例如模擬考）之前，先載它的組；主選單的連結一開始就放好。
  - 還沒載完時畫面顯示「載入中」；首頁載完約 1.5 秒後會在背景把全部的組先載好，所以通常不會看到。
  - `app.js` 不複製擴充的種類，每次用到都即時查 `window.SECNOVICE`，所以晚載入的擴充檔註冊完就能用，不必通知 `app.js`。

新增的擴充檔要決定放哪邊：

- 題型／步驟／區塊只有某些關卡用到 → 放進 `LAZY` 的一組，名稱寫進那一組的 `provides`。有提供題型的組，模擬考會自動先載入。漏寫、多寫或兩組撞名，內容檢查都會比對擴充檔真正註冊的名稱指出來。
- 新頁面 → 放進 `LAZY`，並在 `PAGES` 登記 `{ nav: '選單文字', groups: [...] }`；頁面要用到所有題型的話加 `quizzes: true`（模擬考就是這樣），有提供題型的組會自動加進去。
- 首頁一打開就要用到的 → 放進 `FILES`、在 `app.js` 前面。

## 新增題型、步驟、區塊、頁面

在 `js/ext/` 新增檔案（並照上一節加進 `boot.js`），把東西掛到 `window.SECNOVICE`。
每個函式最後一個參數 `H` 是工具箱：`$ $$ esc md mdi plain shuffle shuffleIdx reflow ART G CATS Store lessons modules lessonById lessonLabel modOf toast quiz qLabel`（`quiz(type)` 查題型、沒有就回傳 undefined，頁面可以拿來出題，模擬考就是這樣做的）。

`H.Store` 是學習進度（`js/progress.js`）。擴充只用查詢，不要直接讀寫存檔資料：`status(id)`（new／read／done）、`touched(id)`（上完課或做完測驗）、`isRead(id)`、`isDone(id)`、`nextLesson()`（全部完成時是 null）、`countOf(關卡陣列)` → `{ total, done, touched }`、`quizOf(id)`、`warmed()`。規則的測試：`node --test tools/progress/progress.test.js`。

```js
window.SECNOVICE = window.SECNOVICE || {};

/* 測驗題型：作答完呼叫 done(答對與否, 說明 HTML)，回饋、計分、下一題都會自動處理 */
(window.SECNOVICE.quiz = window.SECNOVICE.quiz || {}).cmd = {
  label: '指令題',
  render(q, ui, done, H) {               // ui = { body, actions, fb }
    ui.body.innerHTML = '<input class="cmd-in">';
    ui.actions.innerHTML = '<button type="button" class="btn primary">送出</button>';
    ui.actions.querySelector('button').onclick = () => {
      const ok = ui.body.querySelector('input').value.trim() === q.answer;
      done(ok, `<p>答案是 <code>${H.esc(q.answer)}</code></p>`);
    };
  }
};

/* 上課步驟：render 回傳 HTML；auto:true 代表不用作答。要作答時寫 pick（點到 .opt/.seg 時）和 check（回傳 { ok, why }） */
(window.SECNOVICE.steps = window.SECNOVICE.steps || {}).terminal = {
  auto: true,
  render: (s, ctx, H) => `<pre class="codebox">$ ${H.esc(s.cmd)}</pre>`
};

/* 內容區塊（core 裡的 { type: 'xxx' }） */
(window.SECNOVICE.blocks = window.SECNOVICE.blocks || {}).packet = (b, title, H) => `<div class="blk">${title}…</div>`;

/* 新頁面：網址 #/exam；nav 有值就會出現在主選單 */
(window.SECNOVICE.pages = window.SECNOVICE.pages || {}).exam = {
  title: 'iPAS 模擬考', nav: '模擬考',
  render: (parts, H) => `<div class="wrap"><h1>模擬考</h1></div>`,
  bind: (parts, H) => { /* 綁事件 */ },
  leave: (H) => { /* 離開這一頁時呼叫：停掉計時器等 */ }
};
```

內建的種類也可以用同樣的名字覆蓋。

## 預計的擴充方向與建議放法

| 方向 | 建議做法 |
| :--- | :--- |
| Linux 指令 | **已完成**：路線 4（`module4.js`）。模擬終端機 `js/ext/terminal.js`（上課步驟 `terminal`、指令題 `cmd`、內容區塊 `tty`），假主機放 `js/data/machines.js`。寫法見 terminal.js 開頭的說明；新增任務後可以用「幫我打好」的指令逐一跑過，確認每個任務都判得到 |
| SOC 實戰 | **已完成**：路線 5（`module5.js`）。案件調查 `js/ext/case.js`（題型 `case`、上課步驟 `case`）；終端機資料用 `machines.js` 的 `soc01` |
| 網路封包判讀 | **已完成**：路線 6（`module6.js`）。封包檢視器 `js/ext/packet.js`（上課步驟 `packets`、題型 `pkt` 的找碴模式和欄位模式、內容區塊 `packets`），封包資料放 `packets.js`；欄位鍵（例如 `tcp.flags`）寫錯時，任務會永遠完成不了，新增後請逐一點過 |
| 資安管理與法規 | **已完成**：路線 7（`module7.js`）。法規內容要標「不是法律意見」和查核日期 |
| 身分與存取管理 | **已完成**：路線 8（`module8.js`）。沿用現有題型 |
| 網路封包判讀 | 新路線 + 「封包欄位」內容區塊；找碴題 `spot` 開 `mono: true` 就能先頂著用 |
| SOC 實戰 | 新路線；Log 判讀沿用 `spot`，多步驟調查可以做成新題型 |
| iPAS 模擬考題庫 | **頁面已完成**（`js/ext/exam.js`，紀錄存 `secnovice:exam:v1`）。新題目放 `js/data/exam-*.js`：`window.EXAM_BANK = (window.EXAM_BANK \|\| []).concat([{ id: 'ipas-001', type: 'choice', lesson: 6, q, options, explain }])`，`type` 用任何已註冊的題型；`lesson` 填對應關卡 id，答錯時會連回那一關 |
| 外部靶場導引 | 新頁面，或在關卡加一個「延伸練習」內容區塊 |

## 本機紀錄

所有 localStorage 鍵都用 `secnovice:` 開頭。頁尾的「重設進度」會清掉全部 `secnovice:` 開頭的鍵，所以新功能自己存資料時照這個規則命名，就會自動被一起清掉。

## 等級

`site.js` 的 `LEVELS` 用固定 XP 門檻，不按總分比例算，所以加了新內容，已經升上去的人也不會被降級。
目前基礎 12 關滿分是 580 XP，加上第二季 20 關共 1780 XP（2026-12-05 已校準等級：最高一級 1700）。門檻只能降低或往後加，不要調高。
