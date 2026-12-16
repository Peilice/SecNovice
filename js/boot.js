/* 載入清單：全站要載入的腳本都列在這裡
 * - FILES：一開始就載入（依順序執行）。首頁、辭典、進度計算會用到的放這裡
 * - LAZY：用到才載入的一組一組檔案（題型、頁面、漫畫分鏡）。app.js 進到需要的頁面前會先呼叫 SN_LOAD(組名)，
 *   首頁載完後也會在背景預先載入，之後點進去不用等
 * - 新題型／新頁面放在 LAZY 時，要在 KINDS（題型、步驟、內容區塊 → 組名）或 PAGES（頁面 → 組名）登記一行
 * - 改了任何 JS 後把 VERSION 加 1，**index.html 裡 boot.js 的 ?v= 也要一起改**，避免瀏覽器用到舊快取
 *   （css/style.css 的版本號在 index.html）
 * - 用 <script async=false> 動態插入：保留順序，而且雙擊 index.html（file://）也能用
 */
(function () {
  'use strict';
  const VERSION = 180;
  const FILES = [
    /* 插畫 */
    'js/art.js',
    /* 內容資料：全站設定 → 辭典 → 路線 → 各路線的關卡 → 互動步驟 */
    'js/data/site.js',
    'js/data/glossary.js',
    'js/data/modules.js',
    'js/data/module1.js',
    'js/data/module2.js',
    'js/data/module3.js',
    'js/data/module4.js',
    'js/data/module5.js',
    'js/data/module6.js',
    'js/data/module7.js',
    'js/data/module8.js',
    'js/data/exam-ipas.js',  /* 模擬考：iPAS 風格練習題（首頁地圖要算題庫題數，所以一開始就載入） */
    'js/data/steps.js',
    /* 擴充：首頁的世界地圖（要在 app.js 之前載入） */
    'js/ext/map.js',
    /* 學習進度（規則＋存檔，app.js 和擴充都透過 H.Store 用） */
    'js/progress.js',
    /* 主程式 */
    'js/app.js'
  ];
  /* 用到才載入：組名 → 檔案（資料檔放在程式前面） */
  const LAZY = {
    comics: ['js/data/comics.js'],                          /* 每一關的漫畫分鏡 */
    labs: ['js/data/labs.js', 'js/ext/labs.js'],             /* 靶場導引頁、上完課的「想動手試試看？」 */
    term: ['js/data/machines.js', 'js/ext/terminal.js'],     /* 模擬終端機（路線 4） */
    case: ['js/ext/case.js'],                                /* 案件調查（路線 5） */
    pkt: ['js/data/packets.js', 'js/ext/packet.js'],         /* 封包檢視器（路線 6） */
    exam: ['js/ext/exam.js']                                 /* 模擬考頁 */
  };
  /* 關卡裡出現這些題型（quiz.type）、上課步驟（kind）、內容區塊（type）時，要先載入哪一組 */
  const KINDS = { terminal: 'term', cmd: 'term', tty: 'term', case: 'case', packets: 'pkt', pkt: 'pkt' };
  /* 延後載入的頁面：主選單要先放好連結（順序照這裡） */
  const PAGES = {
    exam: { nav: '模擬考', groups: ['exam', 'term', 'case', 'pkt'] }, /* 模擬考會出到各路線的題型 */
    labs: { nav: '靶場', groups: ['labs'] }
  };

  function fail(f) {
    console.error('[SecNovice] 載入失敗：', f);
    /* 讓使用者看得到：畫面上說明，並給一個重新整理的按鈕（只顯示一次） */
    if (document.getElementById('boot-fail')) return;
    const app = document.getElementById('app');
    if (app) app.insertAdjacentHTML('afterbegin', '<div class="wrap boot-fail" id="boot-fail" role="alert"><p><strong>網站有一部分沒有載入成功。</strong>可能是網路不穩，重新整理通常就會好；學習進度存在這台裝置上，不會不見。</p><button type="button" class="btn primary" onclick="location.reload()">重新整理</button></div>');
  }
  /* 插入一批 script（async=false 保留順序），全部執行完 resolve */
  function add(files) {
    return Promise.all(files.map((f) => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `${f}?v=${VERSION}`;
      s.async = false;
      s.onload = resolve;
      s.onerror = () => { fail(f); reject(new Error(f)); };
      document.body.appendChild(s);
    })));
  }
  const loading = {}, done = {};
  window.SN_LAZY = { groups: Object.keys(LAZY), kinds: KINDS, pages: PAGES };
  /* SN_LOAD('term') 或 SN_LOAD(['exam', 'term'])：同一組只會載一次；載入失敗下次會重試 */
  window.SN_LOAD = (groups) => Promise.all([].concat(groups).filter((g) => LAZY[g]).map((g) => {
    if (!loading[g]) loading[g] = add(LAZY[g]).then(() => { done[g] = true; }, (e) => { delete loading[g]; throw e; });
    return loading[g];
  }));
  window.SN_LOADED = (groups) => [].concat(groups).every((g) => !LAZY[g] || done[g]);

  add(FILES).catch(() => { /* 已經在畫面上顯示說明 */ });
})();
