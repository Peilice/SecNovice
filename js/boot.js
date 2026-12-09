/* 載入清單：全站要載入的腳本都列在這裡，依順序執行
 * - 新增資料檔（新路線、新題型、新頁面）只要在對應區段加一行
 * - 改了任何 JS 後把 VERSION 加 1，避免瀏覽器用到舊快取（css/style.css 的版本號在 index.html）
 * - 用 <script async=false> 動態插入：保留順序，而且雙擊 index.html（file://）也能用
 */
(function () {
  'use strict';
  const VERSION = 148;
  const FILES = [
    /* 插畫 */
    'js/art.js',
    /* 內容資料：全站設定 → 辭典 → 路線 → 各路線的關卡 → 漫畫分鏡、互動步驟 */
    'js/data/site.js',
    'js/data/glossary.js',
    'js/data/modules.js',
    'js/data/module1.js',
    'js/data/module2.js',
    'js/data/module3.js',
    'js/data/machines.js',   /* 模擬終端機的假主機（路線 4 用） */
    'js/data/module4.js',
    'js/data/module5.js',
    'js/data/packets.js',    /* 封包檢視器的封包資料（路線 6 用） */
    'js/data/module6.js',
    'js/data/module7.js',
    'js/data/module8.js',
    'js/data/exam-ipas.js',  /* 模擬考：iPAS 風格練習題（自己寫的，不是官方試題） */
    'js/data/labs.js',       /* 靶場導引 */
    'js/data/comics.js',
    'js/data/steps.js',
    /* 擴充：新題型、新頁面放在 js/ext/，寫法見 EXTENDING.md（要在 app.js 之前載入） */
    'js/ext/exam.js',
    'js/ext/terminal.js',
    'js/ext/case.js',
    'js/ext/packet.js',
    'js/ext/labs.js',
    'js/ext/map.js',     /* 首頁的世界地圖 */
    /* 主程式 */
    'js/app.js'
  ];
  FILES.forEach((f) => {
    const s = document.createElement('script');
    s.src = `${f}?v=${VERSION}`;
    s.async = false;
    s.onerror = () => {
      console.error('[SecNovice] 載入失敗：', f);
      /* 讓使用者看得到：畫面上說明，並給一個重新整理的按鈕（只顯示一次） */
      if (document.getElementById('boot-fail')) return;
      const app = document.getElementById('app');
      if (app) app.insertAdjacentHTML('afterbegin', '<div class="wrap boot-fail" id="boot-fail" role="alert"><p><strong>網站有一部分沒有載入成功。</strong>可能是網路不穩，重新整理通常就會好；學習進度存在這台裝置上，不會不見。</p><button type="button" class="btn primary" onclick="location.reload()">重新整理</button></div>');
    };
    document.body.appendChild(s);
  });
})();
