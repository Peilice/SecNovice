---
name: 資安新手村 SecNovice
description: 連載漫畫裡的學習 app：故事用粗墨線漫畫講，課程用厚底邊按鈕、即時回饋的互動 app 上。
colors:
  ink: "#22223B"
  soft: "#5B5B76"
  faint: "#716D5F"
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
  ok: "#218556"
  ok-d: "#17603D"
  ok-bg: "#E3F5EC"
  no: "#C93A2D"
  no-d: "#A3291F"
  no-bg: "#FCE6E3"
  sel: "#3D69C9"
  sel-bg: "#EEF3FF"
  mark: "#FFE27A"
  panel-warm: "#FFFBF4"
  hover-warm: "#F6EFE3"
  disabled: "#D9D6CE"
  xp-bg: "#FFF1DA"
  xp-fg: "#7A3E0C"
  tty-bar: "#34344E"
  tty-dim: "#B9B7C9"
  tty-ok: "#8CCB9B"
  tty-warn: "#FFD66B"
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
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.5
  mono:
    fontFamily: "ui-monospace, Cascadia Mono, Consolas, monospace"
    fontSize: "13.5px"
    fontWeight: 400
rounded:
  tag: "6px"
  panel: "8px"
  sm: "10px"
  chip-sm: "12px"
  inset: "14px"
  control: "16px"
  card: "18px"
  sheet: "22px"
  frame: "24px"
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
    backgroundColor: "{colors.action}"
    textColor: "{colors.paper}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
  button-primary-disabled:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.soft}"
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
  continue-cta:
    backgroundColor: "{colors.action}"
    textColor: "{colors.paper}"
    typography: "{typography.title}"
    rounded: "{rounded.control}"
    padding: "12px 16px"
  info-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px 18px"
  side-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "20px"
  list-item-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.chip-sm}"
    padding: "7px 12px"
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
- **行動橘 Action**（action）：所有橘底白字的元素：主要按鈕、首頁右欄的「接著上」、頂端列的等級徽章、地圖上目前位置的數字小圓章。白字對比 4.5:1（v142 使用者看過實際頁面比對後選定）。**行動橘厚底**（action-d）是它的按鈕厚底。
- **烤麵包皮橘 Crust Orange**（crust）：沒有文字的橘色：目前位置的框線、閱讀進度條、XP 進度條、插畫裡的橘色。比行動橘亮，但白字放在上面只有 3.0:1，在白底和米色底上也不到 3:1，所以不能當文字色，也不當 focus 外框（v144 起 focus 外框改用 action）。
- **焦邊橘**（crust-d）：配對題這類需要較深橘色的邊框。
- **烤色文字橘**（crust-t）：要達到文字對比的橘色字，例如「第 N 關」、出現在哪幾關的關卡編號、XP 獲得提示、首頁路線清單的 Georgia 編號。

### Secondary
- **答對綠 Pass Green**（ok）：答對的選項外框、進度條、完成打勾，也是答對後主要按鈕的底色（白字 4.6:1，v144 加深）。淺底 ok-bg 是答對的回饋區，深字 ok-d 是回饋文字和按鈕厚底。
- **答錯紅 Miss Red**（no）：答錯的選項與回饋，也是答錯後主要按鈕的底色（白字 5.1:1）。淺底 no-bg、深字 no-d（也用在「重設進度」的確認文字）。
- **選取藍 Pick Blue**（sel）：選項「選了但還沒送出」的狀態、連結文字（白底 5.2:1，v144 加深）；淺底 sel-bg。

### Tertiary
- **分鏡四色**：薄荷 mint、奶油 cream、天空 sky、腮紅 blush。手工 SVG 分鏡和自動分鏡的格子底色依序輪流。
- **螢光筆黃 Highlighter**（mark）：漫畫旁白框、重點標記、流程圖裡被強調的節點。

### Neutral
- **墨色 Ink**（ink）：內文、標題、所有粗外框和厚投影。
- **次要字 Soft**（soft）：說明文字、麵包屑、未選中的分頁。
- **淡字 Faint**（faint）：最不重要的輔助資訊（篩選膠囊的數量、地圖說明、終端機還沒做的任務）。v144 從 #8A8676 加深到 #716D5F，白底 5.2:1、米灰底 4.7:1，小字也讀得到。
- **暖色面板**（panel-warm）：首頁右欄的底；**暖色 hover**（hover-warm）：右欄清單的滑過底色。
- **停用灰**（disabled）：停用主按鈕的厚底。
- **XP 徽章**（xp-bg、xp-fg）：頂端列 XP 徽章、等級說明卡的目前等級、上完課的「+10 XP」。
- **分隔線 Line**（line）：卡片細外框、選項外框、分隔線、ghost 按鈕的厚底。
- **紙白 Paper**（paper）：頁面底色與卡片底色。
- **米灰底 Ground**（ground）：標籤、區塊淺底、展開的術語、進度軌道附近的淺色面。
- **程式碼底**（code-bg）：行內 `code` 的底色，也是深色程式碼框裡的文字色。
- **內凹淺底 Well**（well）：卡片裡的內嵌區塊，例如網址判讀框、流程圖底、步驟清單、表頭。
- **軌道灰 Track**（track）：進度條、分段條還沒走到的部分。
- **海面藍 Sea**（sea）：首頁世界地圖的海。
- **熱身場景底 scene-bg**（#D4ECDC）：熱身插畫和對話框頭像的淡綠底。**遮罩 scrim**（ink 50%）：熱身彈窗、術語表抽屜背後。**淺 hover**（hover，#F7F6F2）：選項、術語的滑過底色。
- **終端機配色**（tty-bar、tty-dim、tty-ok、tty-warn）：只用在終端機模擬元件的標題列、淡字、成功與提示文字。

### Named Rules
**The One Orange Rule.** 橘色只給「下一步要按的那一個東西」。不要拿主色做大面積背景、分隔線或裝飾。

**The Status-Only Rule.** 綠、紅、藍只表達答題狀態（答對／答錯／選取中），不拿來當裝飾色或分類色。

## Typography

**Display Font:** Huninn（後備 Noto Sans TC、system-ui）
**Body Font:** 系統黑體（system-ui、Segoe UI、Noto Sans TC、PingFang TC、微軟正黑體）
**Label/Mono Font:** ui-monospace、Cascadia Mono、Consolas（只用在指令、網址、網域、紀錄檔）

**Character:** Huninn 圓潤帶手寫感，負責「說話」的地方：標題、按鈕、數字、題目。系統黑體負責長段閱讀，讓中文在各平台都清楚。Huninn 只有一種字重，用網站自帶的精簡版（`css/fonts/huninn-sub.woff2`，只含網站用到的字，`font-display: swap`）。新字沒收進字型時會用 Noto Sans TC／系統字型顯示。

### Hierarchy
字級只用 11 階（`:root` 的 `--fs-*`，v145 由 26 種收成）：xs 12／sm 13.5／label 15／body 16.5／lead 18／h4 20／title 22／headline 26／display 30／xl 40／score 56。手機內文另用 `--fs-body-m` 16px。新寫的 CSS 一律用變數，不要再寫新的 px 字級；相對字級（em、clamp）只留給行內程式碼和頁首大標。變數本身用 rem（以瀏覽器預設 16px 為基準，例如 body 1.03125rem＝16.5px），使用者在瀏覽器調大預設字型時整站跟著放大；clamp 的上下限也用 rem（audit 12-14）。

- **Display**（Huninn 400, 30px, 1.3）：頁面主標，例如辭典、模擬考的頁首。
- **Headline**（Huninn 400, 26px, 1.35）：課程頁的關卡名稱（「第 N 關」用 crust-t），測驗開始畫面的標題。
- **Title**（Huninn 400, 22px, 1.45）：播放器的題目、答題結果標題、漫畫的集數標題。手機版降到 20px。
- **Body**（系統黑體 400, 16.5px, 1.75）：內文、選項文字。答題解釋、教練對話用 lead 18px。
- **Label**（系統黑體 400, 13.5／15px）：標籤、麵包屑、說明、旁白框（13.5px 600）、對話泡泡（15px 500）。

### Named Rules
**The No Fake Bold Rule.** Huninn 沒有粗體。Huninn 的文字不可以設 font-weight 700，瀏覽器的模擬粗體會讓字糊掉。要強調就放大字級，或改用系統黑體的粗體。

**The Code Is Real Rule.** 等寬字只用在真的指令、網址、檔名、紀錄檔，不拿來營造「很技術」的感覺。

## Layout

- **容器**：寬內容頁（首頁、課程頁、名詞辭典、模擬考）在 ≥1024px 時最寬 1360px，頂端列、內容和頁尾的左邊緣一起對齊；閱讀頁（靶場）維持 1120px。左右留白 28px，手機 16px。
- **首頁**：世界地圖和右欄「路線索引」並排（右欄 360px）。≥1024px 時右欄跟地圖一樣高、清單在欄內捲動，目前所在的路線自動捲到看得到的位置；≤900px 時地圖在上、索引在下。地圖下方是「故事是這樣開始的」（小安頭像＋一段第一人稱的話）和登場人物：≥1024px 兩者並排（5:8），登場人物直接攤開成兩欄卡片；手機收在折疊面板裡。
- **模擬考**：≥1024px 時左邊主卡片、右邊 340px 資訊欄（sticky）。資訊欄依階段換內容：設定時是「這次會考什麼」、錯題本、最近成績；作答中是作答進度、這題對應的關卡；結果頁是各範圍答對率。窄螢幕時資訊欄排在主卡片下面，作答中不顯示。
- **名詞辭典**：≥1024px 的卡片模式改成左邊 340px 清單（依分類分組，分類小標黏在清單頂端）＋右邊詳細內容，兩欄各自捲動，高度約一個視窗。搜尋框寬度對齊清單欄。分類膠囊 ≥1280px 一行橫排，以下換行（不用看不到的橫向捲動）；有搜尋字時膠囊數字改成符合的筆數，0 筆的淡化（`.fchip.zero`）。窄螢幕和速查表維持原樣（卡片牆／表格）。
- **課程頁（≥761px）**：左欄 172px 直式分頁（看漫畫／上課／測驗＋術語表，sticky），主欄放關卡名稱和內容。寬度 ≥1200px 時，上課和測驗分頁再加右欄 280px 的「本關筆記」（sticky，學習目標＋本關術語）。看漫畫分頁不顯示右欄，漫畫維持全寬。
- **課程頁（≤760px）**：分頁變成頂端黏住的一排膠囊，內容單欄。播放器底部列分兩列：頭像＋結果、上一步＋繼續。
- **播放器**：高度跟著內容走，不設固定高度；按鈕列緊接在內容下方。
- **漫畫**：桌機三欄格線，格子可跨 1–3 欄；寬格（跨 2–3 欄）固定 21:9，一般格 4:3。寬格的圖是 1600 寬，另有 900 寬的 `img/comics/sm/同檔名`，用 srcset 讓窄螢幕下載小的（新增寬格的圖要一起產生 sm 版）。平板直放（761～860px）改兩欄：寬格整列，單格兩兩一列（8:7），連續單格是奇數時最後一格（`.lone`）自己一列置中。手機單欄。
- **節奏**：元件內間距 10–14px，元件之間 14–22px，區塊之間 32px 以上。標題上方的空間大於下方。
- **斷點**：760px（手機／桌機分界）、1024px（寬內容頁 1360px、模擬考兩欄、辭典左右分欄）、1200px（課程頁三欄、首頁地圖＋右欄兩欄）；420px 以下，以及 1023px 以下的觸控裝置（直放平板，`(hover: none) and (pointer: coarse)`），主選單改成底部分頁列；340px 以下（約等於手機放大 200%）頂端列只留 logo 圖示；另有 560、600、860、900、980px 的局部調整。

### Named Rules
**The Not-Just-Bigger Rule.** 桌機版不是手機版放大：寬螢幕要用多出來的空間放有用的東西（例如本關筆記、模擬考的作答進度、辭典的詳細內容），不能讓內容縮在中間、兩側留一大片空白。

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
- **小型列與連結** 10px（頂端選單、清單列、小提示框）、**小選項** 12px、**卡片裡的內嵌區塊** 14px（提示框、程式碼框、步驟清單、終端機、封包）、**按鈕與選項** 16px、**卡片** 18px、**右欄與側邊面板** 22px、**大型外框** 24px（世界地圖、首頁右欄、熱身卡、下集預告）、**播放器與測驗卡** 28px。
- CSS 用對應的變數：`--r-tag`、`--r-panel`、`--r-sm`、`--r-chip`、`--r-inset`、`--r-control`、`--r`（卡片）、`--r-sheet`、`--r-frame`、`--r-player`、`--r-pill`。彩色底上的白字用 `--on-fill`。
- **膠囊** 99px：標籤、XP 徽章、分頁、進度條。
- 外框粗細有三級：細分隔 1.5px（line）、元件外框 2px、漫畫格 3px（ink）。

## Components

### Buttons
厚實、會被按下去的實體按鈕。
- **Shape:** 圓角 16px，padding 13px 22px，Huninn 18px。
- **Primary:** 行動橘（action）底白字，加 action-d 厚底。答題結果出來後，按鈕跟著變成綠或紅。停用時是米灰底（ground）、soft 字、disabled 厚底；停用時按鈕上的字改寫成「還差什麼」（例如「先選一個答案」「還有 3 張沒翻」「還有 2 個任務」），不讓人以為壞了。
- **Ghost:** 白底墨字、2px 分隔線外框、分隔線色厚底；用在「上一步」「不會，看答案」這類次要動作。
- **Light:** 白底，用在深色區塊上。
- **Focus:** 3px 行動橘（action）外框，offset 2px（白底 4.5:1、米色底約 4:1）。換頁時程式把焦點放到 h1，h1 不畫外框。
- **對比：** 白字在行動橘上是 4.5:1（v142 起；之前用 crust 只有 3.0:1）。

### 選項 Option
- 白底、2px 分隔線外框、4px 下邊框、圓角 16px、16.5px 字。
- 選了沒送出時是選取藍；答對變答對綠；答錯變答錯紅，同時把正確答案也標成綠色。
- 對錯不能只靠顏色：上課的選擇、複選、網址、分類題送出後，按鈕文字後面加 ✓／✗（`.mk`，ok-d／no-d），再加一段螢幕閱讀器才唸的說明（該選你漏選了、不該選你選了…）；複選題回饋寫出漏選和多選的是哪幾個，分類題寫出選錯的是哪幾列、應該選哪一欄。排序題錯的卡片標 ✗。
- 測驗的選擇題前面有 A–D 標號（Huninn、soft），解釋直接接在選項下方。
- **先選再送出（v144）：** 上課、隨堂測驗、模擬考都一樣：點選項只會選取（選取藍），按「送出答案」或 Enter 才判對錯。鍵盤 1–4 選選項。
- 回饋區只寫「你選了什麼、答案是什麼」，不重複選項裡已經寫的解釋；隨堂測驗的錯題回顧可以點開看當時的作答、答案和阿哲補一句。
- 隨堂測驗送出後，沒選的錯誤選項收在選項下方的「其他選項為什麼不對（N）」（`.opt-others`，白底、line 框、預設收合），點開才看每個選項的原因。
- 測驗按鈕列（`.q-actions`）的主按鈕一律靠右，作答中、送出後位置不變。排序題的送出鈕停用時寫「還有 N 張沒排」。
- 測驗結果頁：順序是分數 → 下集預告 → 主按鈕「下一關」（自己一行置中）→「再挑戰一次」「進階挑戰 N 題（不算分）」文字連結（`.res-more`）→ 錯題回顧。錯題回顧放最後，主按鈕在 1366×768 也在第一屏。
- 已完成關卡的測驗開始畫面：標題「這一關已經完成了」，主按鈕是「下一關：…」，「重新挑戰」「進階挑戰」降成文字連結（同結果頁）。最後一關沒有下一關時，主按鈕維持「重新挑戰」。
- 答錯的回饋標題上課、隨堂測驗、模擬考都寫「沒關係，記起來就好」；回饋區裡的主按鈕跟著對錯換色（答對 ok＋ok-d 厚底、答錯 no＋no-d 厚底），和上課底部按鈕列一致。
- 送出答案後自動捲動回饋區：底部讓出底部分頁列，最多只捲到題目貼齊頂端列下方，題目不會被頂端列切掉。
- 翻卡步驟右上有文字按鈕「全部翻開」，已經懂的人不用一張一張點。排序題卡片都排進左邊後，右邊卡片區收起來。
- 用詞：做完測驗＝「完成」（不論分數，沒有過關門檻，2026-12-13 使用者決定），地圖、路線、結果頁都寫「已完成 N / M」；只有熱身（找到三個破綻）才說「過關」。

### Chips
- 米灰底、soft 字、13.5px、膠囊形；用在題數、時間、題型這類資訊標籤。
- 題型標籤（例如「指令題」）用奶油底、Huninn。

### Cards / Containers
- **主要互動卡片**（播放器、測驗卡）：白底、2px 墨線外框、28px 圓角、墨色厚底。
- **資訊卡片**（辭典卡、上一關／下一關、靶場平台卡、登場人物卡）：白底、分隔線外框（1.5–2px）、18px 圓角、沒有厚底；可以點的 hover 時外框變墨色。
- **側邊資訊欄**（本關筆記、模擬考資訊欄、辭典清單與詳細）：白底、1.5–2px 分隔線外框、22px 圓角；欄內用 1.5px 分隔線分段，小標用 Huninn 18px。
- **回饋區**：答對 ok-bg、答錯 no-bg，圓角 16–18px，不加外框。

### Navigation
- **頂端列：** 白色不透明、sticky（不用半透明＋模糊，自動捲動時標題才不會透出來；也不能加 backdrop-filter，否則底部分頁列會跟著頂端列跑），下方 1.5px 分隔線；右側是 XP 徽章（淺橘底、深棕字、等級用橘色膠囊）。XP 徽章是按鈕，點開等級說明小卡（原生 popover：怎麼拿 XP、離下一級還差多少、全部 9 個等級）。
- **底部分頁列（手機 ≤420px＋直放平板 ≤1023px 觸控裝置；橫放平板維持頂端選單）：** 主選單固定在畫面底部，四格（所有關卡、名詞辭典、模擬考、靶場），每格 50px 高、線條圖示＋文字，目前頁面是米灰底加粗。頁面底部留出分頁列高度（`--tabbar`），播放器的底部按鈕列停在分頁列上方。
- **通知：** 不再用浮動 toast 報 XP（會蓋住按鈕）：上完課的 XP 寫在完成頁標題旁，測驗的 XP 寫在結果卡裡。
- **課程分頁：** 桌機（≥1024px）是左側直式膠囊（目前分頁是墨底白字，完成的分頁是綠色打勾）；平板直放（761～1023px）改成單欄，分頁是標題下方的一排膠囊、捲動時黏在頂端，讓漫畫用滿寬度（左側分頁會把漫畫擠到對話框一行只剩兩三個字），「術語表」是文字按鈕、左邊一條直線分隔（不做成膠囊）；手機是頂端一排。漫畫、上課打勾和學習目標全勾只看「上課有沒有上完」（js/progress.js 的 `isRead`／`goalDone`，app.js 的 refreshStatus 加 `.ok`），直接做測驗只會勾測驗。
- **先修提示（`.pre-hint`）：** 第二季以後的關卡，如果第一季一關都還沒碰過，漫畫上方出現一條米灰底、左邊框線的提示，連回第 1 關。

### 漫畫分鏡（Signature）
- 格框 3px 墨線、8px 圓角；圖片是 Gemini 生成的分鏡圖，裁切位置預設靠下。
- **旁白框：** 螢光筆黃底、右邊和下邊 3px 墨線（貼齊格子左上角，可改到右上或下方），13.5px 600。
- **對話泡泡：** 白底、2.5px 墨線、18px 圓角、15px 500，有指向說話者的尾巴。對話框不能蓋到角色的臉，蓋到時把圖縮小移到右下角。

### 上課播放器（Signature）
- 頂端是步驟數（「3 / 11」）加綠色進度條（14px 高、膠囊形，寬度變化用 ease-out，不回彈）。
- 答題結果（對錯標題＋解釋）同步寫進一個螢幕閱讀器專用的 `role=status`（`#p-live`）。
- 阿哲以教練身分出現（頭像＋墨線對話框），一次講一個重點。
- 步驟種類：重點說明、選擇、複選、翻卡、網址判讀、分類、終端機、封包、攻防對照、完成頁。
- 攻防對照（課程最後一步）：攻擊方灰底（well）、防守方白底加 line 框，標題都用墨色；不用答對綠／答錯紅（Status-Only Rule）。
- 打開不存在的關卡或頁面：回到首頁，頁面最上方奶油底一行說明「找不到…，先帶你回到地圖。」（`.lost-note`，role=status）。
- 答題後，解釋用 18px 顯示在題目下方（綠底或紅底）；底部列只放「上一步」、角色表情、結果標題、「Enter 繼續」提示和主要按鈕。
- 鍵盤：Enter 等於主要按鈕，← 回上一步，1–4 選選項（分類題不提供）。底部的鍵盤提示只顯示當下用得到的那幾個。觸控裝置（`(hover: none), (pointer: coarse)`，平板、手機）一律不顯示鍵盤提示（`.p-kbd`、`.kb-only`）。
- 寬螢幕（≥1200px）右欄已經列出學習目標時，第一步只說「這一關要學會 N 件事，寫在右邊」，不逐字重複。
- 第一步（學習目標）下方有一行小字連結「這些都會了？直接去測驗 →」（`.p-skip`），和對話框左緣對齊，給已經懂的人快轉。

### 本關筆記（Signature）
- 白底、2px 分隔線外框、22px 圓角，sticky 在右欄。
- 「這一關要學會」：編號圓點，上完課後變成綠色打勾。
- 「本關術語」：英文術語（粗體）＋中文說法，點開顯示一句話白話和生活比喻；底部連到完整術語表。

### 首頁地圖與「接著上」（Signature）
- 全景地圖：墨線外框、24px 圓角；地點用白底墨框膠囊標籤，還沒去過的地方蓋一層灰階霧。
- 右欄最上方是「接著上」：行動橘底白字、行動橘厚底、Huninn 18px，小字寫「接著上．第 N 關」。沒有進度時改成「00 熱身」，全部完成時改成「到模擬考檢查一次」。這是首頁唯一的橘色按鈕。回訪者（上過課）的「接著上」和進度一句黏在右欄上方（`.mp-head.back`，≥1200px），清單在下面捲；自動捲到目前路線時不會把它捲走。
- 標題下面一句定位（給第一次來的人和看作品集的人）：「給零基礎的資安漫畫課：每關先看漫畫、再互動上課、最後測驗」，加上關卡、術語、模擬考題數。不放眉標（kicker）。回訪者不顯示這段，標題只留給螢幕閱讀器（`.sr`），讓清單多露幾條。
- 路線清單在框內捲動時，框底有一條淡出漸層＋「還有 N 條路線 ↓」按鈕（`.mp-fade`／`.mp-down`），按了往下捲，捲到底就收起來；漸層只留 16px、按鈕 34px 高（觸控 40px），盡量少蓋到清單；≤1199px 清單不捲動，不顯示。
- 第一次來（還沒有進度）：地圖下方的說明多一句「地圖上還沒去過的地方被霧蓋住了」（放在地圖旁邊，不佔右欄高度），「接著上」下方有小字連結「跳過熱身，直接從第 1 關開始」。
- 路線清單：Georgia 數字編號（刻意的例外，用 crust-t）、路線名稱、完成數；目前路線的完成數用烤色文字橘。第二個分頁叫「路線之間的關係」。
- 版面：≥1200px 地圖＋右欄 360px 兩欄；≤1199px 地圖在上、索引在下。901～1199（平板橫放、小筆電）地圖寬度以畫面高度為上限（`(100svh - 250px) × 1376/768`）並置中，不裁切，「接著上」留在第一屏；761～1199 索引分左右兩塊（左：接著上＋說明，右：分頁＋路線清單），左塊 sticky，往下看清單時跟著停在畫面上。第一次來時不再重複「故事開始前，先熱身一下…」那一行（熱身按鈕已經寫了），右欄讓給路線清單。地圖下方「地圖可以左右滑」只在地圖真的能左右捲時出現（`.mp-scrolls`）。
- 手機（≤900px）地圖比畫面寬時，右上角有「往右滑，看第二季 →」膠囊、右緣淡出，滑到底就收起來。

### 辭典左右分欄（Signature）
- 清單項目：英文術語在左、中文說法靠右（soft）；選中的項目是墨底白字，跟篩選膠囊的選中狀態一致。
- 詳細內容：分類膠囊（分類色底＋圖示，學過的加綠色「學過」）、術語名稱（Huninn 40px）、中文說法、一句話白話解釋（20px）、阿哲的生活比喻（阿哲頭像＋奶油底對話框）、出現在哪幾關（細框小卡，關卡編號用烤色文字橘）、相關術語（細框膠囊）。

### 辭典分類色與學過標示（v162）
- 七個分類各有淡底色＋深色線條圖示（--cat-bg／--cat-fg，style.css 用 [data-cat] 設定）：網路藍、系統綠、加密黃、攻擊紅橘、防禦紫、調查青、管理褐。用在篩選膠囊（選中改分類底色＋分類色外框）、清單分類小標、詳細內容分類膠囊、卡片的分類標籤、手機清單的圓形圖示（不用粗色邊條，圓角卡片配粗邊條會衝突）。
- 學過＝術語出現的關卡至少一關上完課：清單項目後面綠點、卡片與手機清單綠色「學過」小標；頁首「已認識 N / 107 個」＋綠色進度條。
- 手機和平板直放（≤1023px）卡片模式改成可收合清單（761px 以上排兩欄，`align-items: start`，點開一個不會撐高旁邊那個）：只列分類圖示、術語、中文、學過，點開才看解釋、阿哲比喻、出現關卡；搜尋只剩 3 個以內時自動展開，深連結會展開並閃一下那一項。

### 中途離開後接著上（v163）
- 從地圖或清單進到一關（網址沒指定部分）時，打開上次停的部分，網址補上 /core 或 /quiz。
- 上課從上次那一步開始，舞台最上方一條選取藍底說明「接著上次的進度，從第 N 步繼續。」＋「從頭開始」文字按鈕。
- 測驗做到一半：開始畫面改成「上次做到第 N 題」，主按鈕「繼續作答（第 N 題）」、次按鈕「重新開始」。
- 測驗做完就清掉這一關的紀錄（js/progress.js 的 at，recordQuiz 會一起清），下次從漫畫開始；已完成又沒有做到一半的關卡不記。

### 進階挑戰（v170）
- 第一季 1～12 關各有 2 題進階挑戰（`lesson.challenge`），沿用測驗的作答畫面，題型標籤前加「進階挑戰・」。
- 入口：測驗結果頁和已完成的開始畫面，次按鈕「進階挑戰 N 題（不算分）」。第一次測驗前不顯示。
- 不存進度、不改最佳紀錄、不加 XP、不放進模擬考題庫。結果頁有分數、錯題回顧，按鈕「再挑戰進階題」「回到這關的測驗」「下一關」。
- 熱身結果畫面註明「熱身不算分，也不加 XP」，完成會記在地圖的「00 熱身」打勾。
- 熱身信裡藏了五個破綻（假網域、急、新帳戶、叫你保密、「我在開會，不方便接電話」），找到三個就過關。單欄（≤980px）時阿哲的對話框放在插畫上方，插畫裁成 2:1，不疊在臉上。

### 模擬考回顧
- 「← 上一題」回到答過的題目時，顯示當時的作答與解析，選項按不動，題目上方有一條米灰底的說明「回顧第 N 題．答案已經送出，不能修改」。

### 模擬考設定
- 範圍分三組：快速選（上過的關卡、全部）、各季的路線（路線封面小卡：封面、題數、「上過 N / M 關」＋綠色進度條，每張卡右上角都有單選圓圈，選中時圓圈填滿＋墨色外框；標題「範圍」下方小字「選一個」）、iPAS 初級練習題（膠囊）。上過課的人預設「上過的關卡」；完全沒上過課預設「全部」10 題。
- 開始考試按鈕上方是阿哲頭像＋對話框，依進度和目前的選擇給一句話（沒上過課、範圍有沒教到的題目、全部上完、只考上過的、錯題本還有題目）。
- 結果頁依分數換角色表情和稱號：全對阿哲開心「滿分」、80% 以上小安開心「很穩」、60% 以上小安平靜「及格」、以下小安擔心「再加油」（奶油底）。
- 作答中的考試存在 `secnovice:exam:live`（題目、作答、快照、剩餘時間），離開或重新整理不會作廢；回到模擬考時設定畫面最上方是奶油底的「上次的考試還沒交卷」，主按鈕「接著考」，文字連結「不考了，清掉這次」，原本的開始鈕降成「重新開一場」。不再跳離開確認框。
- 作答進度欄有「提早交卷（只算已答的 N 題）」，按一次變紅字「確定交卷？再按一次」，第二次才交卷；成績只算已答的題目，結果頁標「提早交卷」，歷史紀錄的範圍名稱後面加（提早交卷）。
- 單欄（<1024px）時考試卡片和資訊欄滿版，左邊緣和頁首對齊。

### 術語 Term
- 內文裡的術語是粗體加 1.5px 虛線底線，點了會出現白話解釋卡。

## Do's and Don'ts

### Do:
- **Do** 每個畫面只放一個主要動作，只有它用橘色。
- **Do** 回饋講白話、說明原因，答錯時也要學到東西。
- **Do** 讓角色表情配合情境：答錯 worry、答對 happy、完成時讓小安出場。
- **Do** 有厚度的元件用零模糊的實色厚底（0 5–6px 0）。
- **Do** 桌機寬螢幕把多出來的空間拿來放有用的資訊，例如本關筆記、模擬考的作答進度、辭典的詳細內容。
- **Do** 寬內容頁的頂端列、內容、頁尾對齊同一條左邊緣（1360px 容器）。
- **Do** 用文字標籤（「怎麼開始」「注意」）或角色頭像取代裝飾性 emoji。
- **Do** 角色外型照設定圖：淺膚色、鼻子只畫線條。
- **Do** 觸控裝置（`pointer: coarse`）上所有可點的東西至少 40px 高：小連結用 padding 撐大、等量負 margin 抵銷，看起來的大小和位置不變。

### Don't:
- **Don't** 加紙張、材質、膠帶、印章、打字機字體這類道具感裝飾，也不要歪斜的卡片。
- **Don't** 用「CASE 08｜」這類案件編號標籤，或裝飾性 emoji 圖示。
- **Don't** 用主色橘做大面積背景。
- **Don't** 對 Huninn 設粗體。
- **Don't** 讓漫畫的對話框或旁白蓋住角色的臉。
- **Don't** 在卡片裡再套一層卡片（播放器裡不再加灰框）。
- **Don't** 把白字放在 crust（#F26B3A）上：對比只有 3.0:1。橘底白字一律用 action。
- **Don't** 用 crust 當文字色或 focus 外框（白底和米色底都不到 3:1）；要橘色字用 crust-t，外框用 action。
- **Don't** 用浮動 toast 報告結果：手機上會蓋住按鈕，結果寫在卡片裡。
