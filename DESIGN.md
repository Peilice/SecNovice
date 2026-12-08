---
name: 資安新手村 SecNovice
description: 連載漫畫裡的學習 app：故事用粗墨線漫畫講，課程用厚底邊按鈕、即時回饋的互動 app 上。
colors:
  ink: "#22223B"
  soft: "#5B5B76"
  faint: "#8A8676"
  line: "#E4E2DC"
  paper: "#FFFFFF"
  ground: "#F4F3EF"
  code-bg: "#F1EFE9"
  well: "#F6F5F1"
  track: "#EEECE6"
  sea: "#BFE3EC"
  mint: "#D8EEE3"
  cream: "#FFF4D6"
  sky: "#DCE3F5"
  blush: "#F8E0D6"
  crust: "#F26B3A"
  crust-d: "#C9502A"
  crust-t: "#B4461F"
  action: "#C9502A"
  action-d: "#9A3B1E"
  ok: "#2E9E68"
  ok-d: "#1F7A4F"
  ok-bg: "#E3F5EC"
  no: "#D9473A"
  no-d: "#A3291F"
  no-bg: "#FCE6E3"
  sel: "#4A78D8"
  sel-bg: "#EEF3FF"
  mark: "#FFE27A"
typography:
  display:
    fontFamily: "Huninn, Noto Sans TC, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1.3
  headline:
    fontFamily: "Huninn, Noto Sans TC, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 400
    lineHeight: 1.35
  title:
    fontFamily: "Huninn, Noto Sans TC, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Noto Sans TC, PingFang TC, Microsoft JhengHei, sans-serif"
    fontSize: "16.5px"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, Noto Sans TC, PingFang TC, Microsoft JhengHei, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  mono:
    fontFamily: "ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "14px"
    fontWeight: 400
rounded:
  tag: "6px"
  panel: "8px"
  chip-sm: "12px"
  control: "16px"
  card: "18px"
  sheet: "22px"
  player: "28px"
  pill: "99px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "22px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.crust}"
    textColor: "{colors.paper}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
  button-primary-disabled:
    backgroundColor: "#D9D6CE"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
  button-primary-good:
    backgroundColor: "{colors.ok}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
  button-primary-bad:
    backgroundColor: "{colors.no}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
  button-ghost:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
  option:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
  option-selected:
    backgroundColor: "{colors.sel-bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  option-right:
    backgroundColor: "{colors.ok-bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  option-wrong:
    backgroundColor: "{colors.no-bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  chip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.soft}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "3px 12px"
  player-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.player}"
  comic-panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.panel}"
  caption-box:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "4px 12px"
  speech-bubble:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "8px 13px"
  xp-chip:
    backgroundColor: "#FFF1DA"
    textColor: "#7A3E0C"
    rounded: "{rounded.pill}"
---

# Design System: 資安新手村 SecNovice

## Overview

**Creative North Star: "連載漫畫裡的學習 app"**

網站有兩種畫面語言，而且刻意分開。**故事**用漫畫講：Gemini 生成的手繪感分鏡圖，加上粗墨線外框、黃色旁白框、白底黑框的對話泡泡，讀起來像一本連載。**課程**用互動學習 app 上：一次只講一個重點的播放器、厚底邊會往下沉的按鈕、答題當下變色的選項，加上從角色口中說出的回饋。兩者共用同一支墨色線條和同一組米白底色，所以切換時不會像換了一個網站。

整體密度偏寬鬆、溫和。畫面上永遠只有一個主要動作，主色橘只出現在那個動作上。角色（小安、阿哲等 7 人）是情緒的載體：答對時笑、答錯時擔心，取代大部分的圖示和裝飾。

刻意避開的東西（使用者確認過）：軟木板、牛皮紙、膠帶、印章、打字機字體、「CASE 08｜」這類案件編號標籤、歪斜的卡片、制式的行銷文案、裝飾性 emoji 圖示。這些都會讓畫面有很重的 AI 感。

**Key Characteristics:**
- 粗墨線（ink #22223B）是唯一的強調線條：漫畫格框、播放器外框、對話泡泡都用它。
- 厚底邊「實體按鈕」：零模糊的下緣色塊，按下時往下沉。
- 回饋即時、說白話：選項直接變綠或變紅，解釋接在題目下方。
- 角色表情代替圖示。
- 全站繁體中文，標題用帶手寫感的 Huninn，內文用系統黑體。

## Colors

米白紙張底加上一支深墨藍，只用一個暖橘當主色；綠、紅、藍三色只用來表達答題狀態。

### Primary
- **烤麵包皮橘 Crust Orange**（crust）：focus 外框、框線、進度條、插畫裡的橘色這些沒有文字的地方。**行動橘 Action**（action，和 crust-d 同色 #C9502A）：所有橘底白字的元素（主要按鈕、首頁「接著上」、等級徽章、目前位置的小圓章），白字對比 4.5:1；**行動橘厚底**（action-d #9A3B1E）當按鈕厚底。v142 使用者看過實際頁面比對後選定。深一階的 **焦邊橘**（crust-d）保留給配對題等邊框；**烤色文字橘**（crust-t）用在需要達到文字對比的橘色字，例如「第 N 關」和 XP 獲得提示。

### Secondary
- **答對綠 Pass Green**（ok）：答對的選項外框、進度條、完成打勾。淺底 ok-bg 是答對的回饋區，深字 ok-d 是回饋文字。
- **答錯紅 Miss Red**（no）：答錯的選項與回饋。淺底 no-bg、深字 no-d。
- **選取藍 Pick Blue**（sel）：選項「選了但還沒送出」的狀態、連結文字；淺底 sel-bg。

### Tertiary
- **分鏡四色**：薄荷 mint、奶油 cream、天空 sky、腮紅 blush。手工 SVG 分鏡和自動分鏡的格子底色依序輪流。
- **螢光筆黃 Highlighter**（mark）：漫畫旁白框、重點標記、流程圖裡被強調的節點。

### Neutral
- **墨色 Ink**（ink）：內文、標題、所有粗外框和厚投影。
- **次要字 Soft**（soft）：說明文字、麵包屑、未選中的分頁。
- **淡字 Faint**（faint）：最不重要的輔助資訊。
- **分隔線 Line**（line）：卡片細外框、選項外框、分隔線、ghost 按鈕的厚底。
- **紙白 Paper**（paper）：頁面底色與卡片底色。
- **米灰底 Ground**（ground）：標籤、區塊淺底、展開的術語、進度軌道附近的淺色面。
- **程式碼底**（code-bg）：行內 `code` 的底色，也是深色程式碼框裡的文字色。
- **內凹淺底 Well**（well）：卡片裡的內嵌區塊，例如網址判讀框、流程圖底、步驟清單、表頭。
- **軌道灰 Track**（track）：進度條、分段條還沒走到的部分。
- **海面藍 Sea**（sea）：首頁世界地圖的海。
- **終端機配色**（tty-bar、tty-dim、tty-ok、tty-warn）：只用在終端機模擬元件的標題列、淡字、成功與提示文字。

### Named Rules
**The One Orange Rule.** 橘色只給「下一步要按的那一個東西」。不要拿主色做大面積背景、分隔線或裝飾。

**The Status-Only Rule.** 綠、紅、藍只表達答題狀態（答對／答錯／選取中），不拿來當裝飾色或分類色。

## Typography

**Display Font:** Huninn（後備 Noto Sans TC、system-ui）
**Body Font:** 系統黑體（system-ui、Segoe UI、Noto Sans TC、PingFang TC、微軟正黑體）
**Label/Mono Font:** ui-monospace、Cascadia Mono、Consolas（只用在指令、網址、網域、紀錄檔）

**Character:** Huninn 圓潤帶手寫感，負責「說話」的地方：標題、按鈕、數字、題目。系統黑體負責長段閱讀，讓中文在各平台都清楚。Huninn 只有一種字重，從 Google Fonts 載入。

### Hierarchy
- **Display**（Huninn 400, 30px, 1.3）：頁面主標，例如辭典、模擬考的頁首。
- **Headline**（Huninn 400, 26px, 1.35）：課程頁的關卡名稱（「第 N 關」用 crust-t），測驗開始畫面的標題。
- **Title**（Huninn 400, 22px, 1.45）：播放器的題目、答題結果標題、漫畫的集數標題。手機版降到 20px。
- **Body**（系統黑體 400, 16.5px, 1.75）：內文、選項文字。答題解釋 17px。
- **Label**（系統黑體 400, 13.5–15px）：標籤、麵包屑、說明、旁白框（14px 600）、對話泡泡（15px 500）。

### Named Rules
**The No Fake Bold Rule.** Huninn 沒有粗體。Huninn 的文字不可以設 font-weight 700，瀏覽器的模擬粗體會讓字糊掉。要強調就放大字級，或改用系統黑體的粗體。

**The Code Is Real Rule.** 等寬字只用在真的指令、網址、檔名、紀錄檔，不拿來營造「很技術」的感覺。

## Layout

- **容器**：一般頁面最寬 1120px；課程頁和它的頂端列放寬到 1360px。左右留白至少 16px。
- **課程頁（≥761px）**：左欄 172px 直式分頁（看漫畫／上課／測驗＋術語表，sticky），主欄放關卡名稱和內容。寬度 ≥1200px 時，上課和測驗分頁再加右欄 280px 的「本關筆記」（sticky，學習目標＋本關術語）。看漫畫分頁不顯示右欄，漫畫維持全寬。
- **課程頁（≤760px）**：分頁變成頂端黏住的一排膠囊，內容單欄。播放器底部列分兩列：頭像＋結果、上一步＋繼續。
- **播放器**：高度跟著內容走，不設固定高度；按鈕列緊接在內容下方。
- **漫畫**：桌機三欄格線，格子可跨 1–3 欄；寬格（跨 2–3 欄）固定 21:9，一般格 4:3。手機單欄。
- **節奏**：元件內間距 10–14px，元件之間 14–22px，區塊之間 32px 以上。標題上方的空間大於下方。
- **斷點**：760px（手機／桌機分界）、1200px（課程頁三欄）；另有 420、560、600、860、900、980px 的局部調整。

### Named Rules
**The Not-Just-Bigger Rule.** 桌機版不是手機版放大：寬螢幕要用多出來的空間放有用的東西（例如本關筆記），不能讓內容縮在中間、兩側留一大片空白。

## Elevation & Depth

這套系統沒有柔和的環境陰影，深度靠「實體厚度」表現：零模糊、往下偏移的實色色塊，讓卡片和按鈕像有厚度的實物。這是刻意選擇的 app 手感（偵測器會標「hard offset shadow」，屬於刻意設計）。頂端列和浮動分頁例外，用很淡的柔和陰影跟內容分開。

### Shadow Vocabulary
- **墨色厚底**（`box-shadow: var(--slab)`，即 `0 6px 0 var(--ink)`）：播放器、測驗卡、熱身卡這類主要互動卡片。
- **按鈕厚底**（`box-shadow: 0 5px 0 var(--action-d)`）：主要按鈕；答對時換成 ok-d、答錯時換成 no-d；ghost 按鈕用 `0 4px 0 var(--line)`。按下時 translateY(3px)，厚底縮成 2px。
- **選項厚底**（下邊框 4px）：選項按鈕用加粗的下邊框表現厚度，不用 box-shadow。
- **浮動分頁**（`box-shadow: 0 6px 16px -10px #0003`）：頂端黏住的分頁列。

### Named Rules
**The Solid Depth Rule.** 有厚度的東西用零模糊的實色厚底；不要混用柔和的大範圍陰影。

## Shapes

圓潤、友善、一致：

- **標籤** 6px：行內程式碼、focus 外框。
- **漫畫格** 8px：格框 3px 墨線，接近直角，像漫畫格子。
- **小選項** 12px、**按鈕與選項** 16px、**卡片** 18px、**右欄與側邊面板** 22px、**播放器與測驗卡** 28px。
- **膠囊** 99px：標籤、XP 徽章、分頁、進度條。
- 外框粗細有三級：細分隔 1.5px（line）、元件外框 2px、漫畫格 3px（ink）。

## Components

### Buttons
厚實、會被按下去的實體按鈕。
- **Shape:** 圓角 16px，padding 13px 22px，Huninn 18px。
- **Primary:** 行動橘（action）底白字，加 action-d 厚底。答題結果出來後，按鈕跟著變成綠或紅。停用時是灰底（#D9D6CE）。
- **Ghost:** 白底墨字、2px 分隔線外框、分隔線色厚底；用在「上一步」「不會，看答案」這類次要動作。
- **Light:** 白底，用在深色區塊上。
- **Focus:** 3px 橘色外框，offset 2px。
- **對比：** 白字在行動橘上是 4.5:1（v142 起；之前用 crust 只有 3.0:1）。

### 選項 Option
- 白底、2px 分隔線外框、4px 下邊框、圓角 16px、16.5px 字。
- 選了沒送出時是選取藍；答對變答對綠；答錯變答錯紅，同時把正確答案也標成綠色。
- 測驗的選擇題前面有 A–D 標號（Huninn、soft），解釋直接接在選項下方。

### Chips
- 米灰底、soft 字、14px、膠囊形；用在題數、時間、題型這類資訊標籤。
- 題型標籤（例如「指令題」）用奶油底、Huninn。

### Cards / Containers
- **主要互動卡片**（播放器、測驗卡）：白底、2px 墨線外框、28px 圓角、墨色厚底。
- **資訊卡片**（辭典卡、上一關／下一關）：白底、2px 分隔線外框、18px 圓角、沒有厚底；hover 時外框變墨色。
- **回饋區**：答對 ok-bg、答錯 no-bg，圓角 16–18px，不加外框。

### Navigation
- **頂端列：** 白色 94% 加背景模糊、sticky，下方 1.5px 分隔線；右側是 XP 徽章（淺橘底、深棕字、等級用橘色膠囊）。
- **課程分頁：** 桌機是左側直式膠囊（目前分頁是墨底白字，完成的分頁是綠色打勾）；手機是頂端一排。

### 漫畫分鏡（Signature）
- 格框 3px 墨線、8px 圓角；圖片是 Gemini 生成的分鏡圖，裁切位置預設靠下。
- **旁白框：** 螢光筆黃底、右邊和下邊 3px 墨線（貼齊格子左上角，可改到右上或下方），14px 600。
- **對話泡泡：** 白底、2.5px 墨線、18px 圓角、15px 500，有指向說話者的尾巴。對話框不能蓋到角色的臉，蓋到時把圖縮小移到右下角。

### 上課播放器（Signature）
- 頂端是步驟數（「3 / 11」）加綠色進度條（14px 高、膠囊形）。
- 阿哲以教練身分出現（頭像＋墨線對話框），一次講一個重點。
- 步驟種類：重點說明、選擇、複選、翻卡、網址判讀、分類、終端機、封包、攻防對照、完成頁。
- 答題後，解釋用 17px 顯示在題目下方（綠底或紅底）；底部列只放「上一步」、角色表情、結果標題、「Enter 繼續」提示和主要按鈕。
- 鍵盤：Enter 等於主要按鈕，← 回上一步。

### 本關筆記（Signature）
- 白底、2px 分隔線外框、22px 圓角，sticky 在右欄。
- 「這一關要學會」：編號圓點，上完課後變成綠色打勾。
- 「本關術語」：英文術語（粗體）＋中文說法，點開顯示一句話白話和生活比喻；底部連到完整術語表。

### 術語 Term
- 內文裡的術語是粗體加 1.5px 虛線底線，點了會出現白話解釋卡。

## Do's and Don'ts

### Do:
- **Do** 每個畫面只放一個主要動作，只有它用橘色。
- **Do** 回饋講白話、說明原因，答錯時也要學到東西。
- **Do** 讓角色表情配合情境：答錯 worry、答對 happy、完成時讓小安出場。
- **Do** 有厚度的元件用零模糊的實色厚底（0 5–6px 0）。
- **Do** 桌機寬螢幕把多出來的空間拿來放有用的資訊，例如本關筆記。
- **Do** 角色外型照設定圖：淺膚色、鼻子只畫線條。

### Don't:
- **Don't** 加紙張、材質、膠帶、印章、打字機字體這類道具感裝飾，也不要歪斜的卡片。
- **Don't** 用「CASE 08｜」這類案件編號標籤，或裝飾性 emoji 圖示。
- **Don't** 用主色橘做大面積背景。
- **Don't** 對 Huninn 設粗體。
- **Don't** 讓漫畫的對話框或旁白蓋住角色的臉。
- **Don't** 在卡片裡再套一層卡片（播放器裡不再加灰框）。
- **Don't** 把白字放在 crust（#F26B3A）上：對比只有 3.0:1。橘底白字一律用 action。
