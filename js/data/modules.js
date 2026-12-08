/* 模組（路線）清單：首頁的世界地圖、課程頁的麵包屑都從這裡來
 *
 * 欄位：
 *   id      不會變的識別碼（課程的 module 欄位指向它），數字或字串都可以；上線後不要改
 *   order   排列順序（數字越小越前面），可以留空隙方便之後插入，例如 10、20、30
 *   tier    階段名稱，例如「基礎」「進階」；全站只有一種階段時不顯示
 *   area    RPG 地名（世界地圖上的地名）
 *   name    正式名稱
 *   sub     一句話副標
 *   img     路線封面圖（Gemini 生成，960×390 webp，放 img/covers/，紀錄見 gemini-art/LOG.md）
 *   cover   沒有 img 時改用的封面 SVG（寬 320、高 130）；兩個都沒給就用預設封面
 *   soon    true 代表規劃中、還沒有關卡，首頁會顯示「籌備中」
 *   map     首頁世界地圖上島的位置 [左, 上]（百分比，島的左上角；島寬 17%、高約 15%）；沒填會自動往右排，
 *           同一個階段（tier）的島會畫在同一塊陸地上。觀念關聯線在 js/ext/map.js 的 LINKS
 *   pin     全景底圖上這個地標的中心點 [x, y]（百分比）；js/ext/map.js 設了 PANO 而且每條路線都有 pin 才會用全景模式
 *
 * 新增一條路線：在下面加一筆，再新增 js/data/moduleN.js 放關卡，並把檔名加進 js/boot.js
 */
window.MODULES = window.MODULES || [];

window.MODULES.push(
  { id: 1, order: 10, tier: '基礎', area: '新手草原', name: '網路與系統運作基礎', sub: '電腦之間怎麼溝通',
    img: 'img/covers/1.webp', map: [2, 58], pin: [14.5, 73] },

  { id: 2, order: 20, tier: '基礎', area: '守護者城堡', name: '資安核心觀念與防禦基石', sub: '為什麼會出事、怎麼擋',
    img: 'img/covers/2.webp', map: [11.5, 16], pin: [21.1, 28.6] },

  { id: 3, order: 30, tier: '基礎', area: '紅藍競技場', name: '常見 Web 漏洞與異常判讀', sub: '紅隊怎麼攻、藍隊怎麼看',
    img: 'img/covers/3.webp', map: [21, 58], pin: [36, 65.8] }

  /* ---------- 第二季（進階），順序見 advanced-plan.md ---------- */
  ,{ id: 'linux', order: 110, tier: '進階', area: '地下機房', name: 'Linux 與系統調查', sub: '黑畫面不可怕，自己動手查',
    img: 'img/covers/linux.webp', map: [44, 16], pin: [57.8, 28.6] }

  ,{ id: 'soc', order: 120, tier: '進階', area: '監控塔', name: 'SOC 實戰', sub: '告警來了，先看哪裡',
    img: 'img/covers/soc.webp', map: [53, 58], pin: [63.2, 72.9] }

  ,{ id: 'law', order: 140, tier: '進階', area: '議事廳', name: '資安管理與法規', sub: '把資安變成習慣',
    img: 'img/covers/law.webp', map: [71, 58], pin: [87.9, 65.1] }

  ,{ id: 'net', order: 130, tier: '進階', area: '封包河流', name: '網路封包判讀', sub: '看懂線上跑的每一個字',
    img: 'img/covers/net.webp', map: [62, 16], pin: [72.3, 35.2] }

  ,{ id: 'auth', order: 150, tier: '進階', area: '鑰匙工坊', name: '身分與存取管理', sub: '誰能進來、能做什麼',
    img: 'img/covers/auth.webp', map: [80, 16], pin: [90.1, 30.6] }
);
