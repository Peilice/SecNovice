/* 資安新手村 SecNovice：路由、頁面渲染、漫畫分鏡、互動上課、術語提示、測驗、本機進度紀錄 */
(function () {
  'use strict';

  /* ---------- 資料 ----------
   * 關卡 id 是「不會變的識別碼」：進度紀錄、COMICS[id]、STEPS[id]、網址 #/lesson/id 都靠它，上線後不要改
   * 畫面上的「第 N 關」是 no：依 模組 order → 關卡 order（沒寫就用 id）排序後的位置，插入新關卡時會自動往後推 */
  const G = window.GLOSSARY || {};
  const CATS = window.CATEGORIES || {};
  const ART = window.ART;
  /* 漫畫分鏡（js/data/comics.js）是用到才載入的（見 boot.js 的 LAZY），所以每次都從 window 讀 */
  const comicOf = (id) => (window.COMICS || {})[id];
  /* 用到才載入的題型、頁面（boot.js 的 SN_LAZY／SN_LOAD）；沒有 boot.js 時當成全部都已經載入 */
  const LZ = window.SN_LAZY || { groups: [], kinds: {}, pages: {} };
  const lzLoad = window.SN_LOAD || (() => Promise.resolve());
  const lzLoaded = window.SN_LOADED || (() => true);
  const STEPS = window.STEPS || {};
  const CAST = window.CAST || {};
  const LEVELS = (window.LEVELS || [{ xp: 0, name: '新手村民' }]).slice().sort((a, b) => a.xp - b.xp);
  const XP_READ = (window.XP_RULES || {}).read || 10, XP_Q = (window.XP_RULES || {}).question || 10;
  const sameId = (a, b) => String(a) === String(b);
  const MODULES = (window.MODULES || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const modOf = (id) => MODULES.find((m) => sameId(m.id, id));
  const modRank = (id) => { const k = MODULES.findIndex((m) => sameId(m.id, id)); return k < 0 ? Infinity : k; };
  const LESSONS = (window.LESSONS || []).slice().sort((a, b) =>
    (modRank(a.module) - modRank(b.module)) || ((a.order ?? a.id) - (b.order ?? b.id)));
  LESSONS.forEach((l, k) => { l.no = k + 1; });
  const lessonsOf = (mid) => LESSONS.filter((l) => sameId(l.module, mid));

  /* ---------- 擴充點 ----------
   * js/ext/ 裡的檔案在 app.js 之前載入，把新的題型、上課步驟、內容區塊、頁面放進 window.SECNOVICE，
   * app.js 會和內建的合併（同名時擴充的優先）。寫法見 EXTENDING.md */
  const EXT = window.SECNOVICE = Object.assign({ quiz: {}, steps: {}, blocks: {}, pages: {} }, window.SECNOVICE || {});

  /* ---------- 工具 ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  /* 回饋出現後把它捲進畫面：底部要讓出底部分頁列，但最多只捲到 keep（題目）頂到頂端列下方，題目不會被頂端列切掉（critique 12-13 F3） */
  /* 對錯不能只靠紅綠框（色弱、螢幕閱讀器）：按鈕後面加 ✓／✗ 和一段唸得出來的字（critique 12-13 F7） */
  function mark(el, good, sr) {
    el.classList.add(good ? 'right' : 'wrong');
    if (!$('.mk', el)) el.insertAdjacentHTML('beforeend', `<span class="mk" aria-hidden="true">${good ? '✓' : '✗'}</span><span class="sr">（${sr || (good ? '正確答案' : '你選的，不對')}）</span>`);
  }
  function reveal(el, keep) {
    const hdr = document.querySelector('.site-header'), nav = document.querySelector('.main-nav');
    const top = (hdr ? hdr.getBoundingClientRect().bottom : 0) + 12;
    const nr = nav && getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect() : null;
    const bottom = (nr && nr.top > innerHeight / 2 ? nr.top : innerHeight) - 12;
    let dy = el.getBoundingClientRect().bottom - bottom;
    if (dy <= 0) return;
    if (keep) dy = Math.min(dy, Math.max(0, keep.getBoundingClientRect().top - top));
    if (dy > 0) window.scrollBy({ top: dy, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lessonById = (id) => LESSONS.find((l) => sameId(l.id, id));
  /* 用 id 找關卡，回傳畫面上的「第 N 關」文字；找不到就回傳空字串 */
  const lessonLabel = (id) => { const l = lessonById(id); return l ? `第 ${l.no} 關` : ''; };
  /* 1–99 的中文數字：12 → 十二 */
  const zhNum = (n) => {
    const d = '零一二三四五六七八九';
    if (n < 10) return d[n];
    if (n < 20) return '十' + (n % 10 ? d[n % 10] : '');
    if (n < 100) return d[Math.floor(n / 10)] + '十' + (n % 10 ? d[n % 10] : '');
    return String(n);
  };
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const shuffleIdx = (n) => { let s; do { s = shuffle([...Array(n).keys()]); } while (n > 1 && s.every((v, i) => v === i)); return s; };
  const reflow = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  function termLabel(key) { return G[key] ? G[key].term : key; }
  /* 關卡引用 {{lesson:9}}：內容裡不要寫死「第 9 關」，插入新關卡後編號會自動跟著變 */
  const LREF = /\{\{lesson:([^}]+)\}\}/g;
  const lrefText = (text) => String(text).replace(LREF, (_, id) => lessonLabel(id.trim()) || '後面的關卡');
  /* 將課程文字中的標記轉成 HTML：[[鍵]] / [[鍵|文字]]、{{lesson:id}}、`code`、**粗體** */
  const PBR = '<span class="pbr" aria-hidden="true"></span>';
  function md(text) {
    let h = esc(text);
    h = h.replace(LREF, (_, id) => {
      const l = lessonById(id.trim());
      if (!l) { console.warn('[SecNovice] 找不到關卡：', id); return '後面的關卡'; }
      return `<a href="#/lesson/${encodeURIComponent(l.id)}">第 ${l.no} 關</a>`;
    });
    const codes = [];
    h = h.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    h = h.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, label) => {
      if (!G[k]) { console.warn('[SecNovice] 找不到術語：', k); return label || k; }
      return `<button type="button" class="term" data-term="${k}" aria-expanded="false">${label || esc(termLabel(k))}</button>`;
    });
    h = h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
    /* 文字裡的 \n 代表換段落：長段落在語意自然的地方切開，不要整段擠在一起 */
    h = h.replace(/\s*\n\s*/g, PBR);
    return h;
  }
  /* 對話框用：一句一行。句號、驚嘆號、問號（含後面的收尾引號）後面還有字就換行。
     只用在角色講話的框（漫畫對話框、阿哲教學框、終端機筆記、熱身），旁白和課文段落不用 */
  const mdSay = (text) => {
    let last = 0;
    return md(text).replace(/([。！？][」』）]*(?:<\/strong>)?)(?!<span class="pbr"|<\/|[\s」』）]|$)/g, (m, p, i, all) => {
      /* 很短的一句（「對。」「打字。」）跟下一句接在同一行比較自然 */
      const seg = all.slice(last, i).replace(/<[^>]+>/g, '');
      last = i + m.length;
      return seg.length <= 3 ? m : m + '<br>';
    });
  };
  /* 用在按鈕內的文字：術語只顯示文字，避免按鈕巢狀 */
  const mdi = (text) => md(lrefText(text).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, l) => l || termLabel(k)));
  const plain = (text) => lrefText(text).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, k, l) => l || termLabel(k)).replace(/\*\*|`/g, '');

  /* 每個術語出現在哪些單元 */
  const TERM_LESSONS = {};
  LESSONS.forEach((l) => {
    const keys = new Set(l.terms);
    const walk = (v) => { if (typeof v === 'string') v.replace(/\[\[([^\]|]+)/g, (_, k) => keys.add(k)); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(l); walk(STEPS[l.id]);
    keys.forEach((k) => { (TERM_LESSONS[k] = TERM_LESSONS[k] || []).push(l.id); });
  });

  /* ---------- 內容檢查：寫新關卡時常見的錯，開 DevTools 主控台就看得到 ---------- */
  function validate() {
    const warn = (...a) => console.warn('[SecNovice 內容檢查]', ...a);
    const seen = new Set();
    LESSONS.forEach((l) => {
      const k = String(l.id);
      if (seen.has(k)) warn(`關卡 id 重複：${k}（進度紀錄會互相覆蓋）`);
      seen.add(k);
      if (!modOf(l.module)) warn(`關卡 ${k} 的 module「${l.module}」不在 js/data/modules.js 裡`);
      ['title', 'teaser', 'story', 'core', 'versus', 'takeaways', 'cliff', 'terms', 'quiz'].forEach((f) => { if (l[f] == null) warn(`關卡 ${k} 少了 ${f}`); });
      (l.terms || []).forEach((t) => { if (!G[t]) warn(`關卡 ${k} 的術語「${t}」不在 glossary.js 裡`); });
      (l.quiz || []).forEach((q, i) => { if (!QUIZ[q.type] && !LZ.kinds[q.type]) warn(`關卡 ${k} 第 ${i + 1} 題的題型「${q.type}」沒有對應的程式`); });
      (l.challenge || []).forEach((q, i) => { if (!QUIZ[q.type] && !LZ.kinds[q.type]) warn(`關卡 ${k} 進階挑戰第 ${i + 1} 題的題型「${q.type}」沒有對應的程式`); });
      if (l.goalAt && (!l.goals || l.goalAt.length !== l.goals.length)) warn(`關卡 ${k} 的 goalAt 有 ${l.goalAt.length} 個，goals 有 ${(l.goals || []).length} 個，要一樣多`);
      (l.goalAt || []).forEach((n, g) => { if (!(Number.isInteger(n) && n >= 0 && n < (STEPS[l.id] || []).length)) warn(`關卡 ${k} 的 goalAt 第 ${g + 1} 個（${n}）不在上課步驟的範圍內（共 ${(STEPS[l.id] || []).length} 步，從 0 數）`); });
      (STEPS[l.id] || []).forEach((s, i) => { if (!STEP_KINDS[s.kind] && !LZ.kinds[s.kind]) warn(`關卡 ${k} 第 ${i + 1} 個上課步驟的 kind「${s.kind}」沒有對應的程式`); });
    });
    [['COMICS', window.COMICS || {}], ['STEPS', STEPS]].forEach(([name, obj]) => Object.keys(obj).forEach((id) => {
      if (!lessonById(id)) warn(`${name}[${id}] 找不到對應的關卡`);
    }));
    Object.entries(G).forEach(([k, g]) => { if (!CATS[g.cat]) warn(`術語「${k}」的分類「${g.cat}」不在 CATEGORIES 裡`); });
  }

  /* ---------- 進度紀錄（localStorage） ---------- */
  const KEY = 'secnovice:v1';
  const Store = {
    data: { read: {}, quiz: {} },
    load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.read && d.quiz) this.data = d; } catch (e) { /* 忽略損毀資料 */ } },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* 無痕模式等情況 */ } },
    markRead(id) { if (!this.data.read[id]) { this.data.read[id] = true; this.save(); updateXP(); return true; } return false; },
    /* 學習目標打勾（lesson.goalAt）：goals[關卡 id] = [第幾件已學會…]；舊的紀錄沒有這一欄也沒關係 */
    goalsOf(id) { return (this.data.goals && this.data.goals[id]) || []; },
    markGoal(id, k) {
      const g = this.data.goals = this.data.goals || {}, a = g[id] = g[id] || [];
      if (a.includes(k)) return false;
      a.push(k); this.save(); return true;
    },
    /* 中途離開後接著上：at[關卡 id] = { sec: 上次停在哪一部分, step: 上課第幾步, q: { i: 下一題, res, det } }；測驗做完就清掉 */
    atOf(id) { return (this.data.at && this.data.at[id]) || {}; },
    setAt(id, patch) {
      const a = this.data.at = this.data.at || {}, v = Object.assign({}, a[id], patch);
      Object.keys(v).forEach((k) => { if (v[k] == null) delete v[k]; });
      if (Object.keys(v).length) a[id] = v; else delete a[id];
      this.save();
    },
    clearAt(id) { if (this.data.at && this.data.at[id]) { delete this.data.at[id]; this.save(); } },
    saveQuiz(id, correct, total) {
      const prev = this.data.quiz[id];
      const best = Math.max(prev ? prev.best : 0, correct);
      const d = new Date(), at = (prev && prev.at) || `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
      this.data.quiz[id] = { best, total, done: true, last: correct, at };
      this.save(); updateXP();
      return (best - (prev ? prev.best : 0)) * XP_Q;
    },
    status(id) { if (this.data.quiz[id] && this.data.quiz[id].done) return 'done'; if (this.data.read[id]) return 'read'; return 'new'; },
    xp() {
      let x = 0;
      Object.keys(this.data.read).forEach((k) => { if (this.data.read[k]) x += XP_READ; });
      Object.values(this.data.quiz).forEach((q) => { x += (q.best || 0) * XP_Q; });
      return x;
    },
    reset() { this.data = { read: {}, quiz: {} }; this.save(); }
  };
  const STATUS_TXT = { new: '還沒開始', read: '上完課了', done: '已完成' };

  function levelOf(xp) {
    let i = 0; LEVELS.forEach((l, idx) => { if (xp >= l.xp) i = idx; });
    const cur = LEVELS[i], next = LEVELS[i + 1];
    const pct = next ? Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100;
    return { idx: i, cur, next, pct };
  }
  function updateXP() {
    const xp = Store.xp(), lv = levelOf(xp);
    $('#xp-chip').innerHTML = `<span class="lv">Lv.${lv.idx + 1}</span><span class="lvname">${lv.cur.name}</span><span class="xpn">${xp} XP</span>`;
    $('#xp-chip').setAttribute('aria-label', `等級 ${lv.idx + 1}：${lv.cur.name}，${xp} XP。點開看怎麼升級`);
    /* 點徽章打開的小卡：怎麼拿 XP、離下一級還差多少、全部等級 */
    const card = $('#xp-card'); if (!card) return;
    card.innerHTML = `<h2 class="xc-h" id="xc-h">Lv.${lv.idx + 1} ${esc(lv.cur.name)}</h2>
      <p class="xc-now">${lv.next ? `目前 ${xp} XP，再拿 <strong>${lv.next.xp - xp} XP</strong> 升到「${esc(lv.next.name)}」` : `目前 ${xp} XP，已經是最高等級了`}</p>
      <div class="xc-bar" aria-hidden="true"><i style="width:${lv.pct}%"></i></div>
      <h3 class="xc-k">怎麼拿 XP</h3>
      <ul class="xc-rules"><li>上完一關的課<b>+${XP_READ}</b></li><li>測驗每答對一題<b>+${XP_Q}</b></li></ul>
      <p class="xc-note">重玩測驗只會補上比上次多答對的題數。模擬考不計 XP。等級只是好玩，不影響能上哪些關卡。</p>
      <h3 class="xc-k">全部等級</h3>
      <ol class="xc-lv">${LEVELS.map((l, k) => `<li class="${k === lv.idx ? 'on' : k < lv.idx ? 'past' : ''}"><span>Lv.${k + 1} ${esc(l.name)}</span><small>${l.xp} XP</small></li>`).join('')}</ol>`;
  }

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function nextLessonId() { const l = LESSONS.find((x) => Store.status(x.id) !== 'done'); return l ? l.id : (LESSONS[0] && LESSONS[0].id); }

  /* ---------- 插畫：首頁場景與路線封面 ---------- */
  /* 首頁主視覺：Gemini 生成的兩張同構圖插畫（gemini-art/hero/，紀錄見 gemini-art/LOG.md），過關時淡入開心版 */
  const HERO_SCENE = `
    <div class="art hero-art" role="img" aria-label="小安坐在筆電前看信，阿哲站在旁邊指著螢幕">
      <img class="h-worry" src="img/hero/hero-worry.webp?v=2" alt="" width="1200" height="896" decoding="async" loading="lazy">
      <img class="h-happy" src="img/hero/hero-happy.webp?v=2" alt="" width="1200" height="896" decoding="async" loading="lazy">
    </div>`;
  /* ---------- 首頁 ---------- */
  /* 熱身小遊戲（詐騙信找破綻，地圖上的「00 熱身」，用彈窗開）對應的關卡 id：社交工程那一關 */
  const HOOK_LESSON = 8;
  function renderHome() {
    const started = Object.keys(Store.data.read).length > 0;
    const nid = nextLessonId(), nl = lessonById(nid) || { no: 1 };
    const firstId = LESSONS[0] ? LESSONS[0].id : '';
    const hookL = lessonById(HOOK_LESSON), hookRef = hookL ? `第 ${hookL.no} 關` : '後面的關卡';
    const castList = Object.entries(CAST).filter(([, c]) => !c.hide);
    /* 路線入口：世界地圖（js/ext/map.js） */
    const routes = EXT.worldMap ? EXT.worldMap.html(H, { started }) : '';
    /* 地圖下方：小安的一段話＋登場人物（桌機直接攤開，手機收在折疊面板裡，見 bindHome） */
    const story = `
      <section class="home-story" aria-labelledby="story-h">
        <div class="hs-intro">
          ${ART.bust('小安', 'happy', 'hs-bust')}
          <div class="hs-say">
            <h2 class="hs-h" id="story-h">故事是這樣開始的</h2>
            <p>我叫小安，以前做行政，轉職進了連鎖麵包店「山貓烘焙」的總部當資安新人。上班第一天，老闆娟姐就拿著手機來問我：「官網寫『不安全』，是被駭了嗎？」</p>
            <p>那時候我連 http 跟 https 都分不清楚，幸好隔壁桌坐著資深工程師阿哲，一關一關帶我走過來。跟著我走一遍，你會發現資安沒有想像中那麼難。</p>
            <p class="hs-for">寫給零基礎轉職的人、資訊系學生，以及準備 iPAS 資安初級或 SOC 入門的你。</p>
          </div>
        </div>
        <details class="cast-wrap" id="cast-wrap">
          <summary><span class="cast-faces" aria-hidden="true">${castList.map(([name]) => ART.bust(name, 'calm')).join('')}</span><span class="cast-sum">登場人物<small>點開看看他們是誰</small></span></summary>
          <div class="cast">
            ${castList.map(([name, c]) => `
              <div class="cast-card">${ART.bust(name, 'calm')}<div><strong>${name}</strong><small>${c.role}</small><p>${c.bio}</p></div></div>`).join('')}
          </div>
        </details>
      </section>`;
    return `
    <div class="wrap home">
      <h1 class="sr">資安新手村：跟著小安從零看懂資安</h1>
      ${routes}
      ${story}
    </div>

    <dialog class="wu" id="warmup" aria-labelledby="wu-h">
      <div class="wu-in">
        <button type="button" class="wu-x" data-wu-close aria-label="關閉熱身">✕</button>
        <p class="wu-kicker">00．熱身</p>
        <h2 class="wu-h" id="wu-h">老闆寄信要你匯 80 萬，你會匯嗎？</h2>
        <p class="sub">在信上點出你覺得怪的地方，找到三個就過關（信裡一共藏了五個）。</p>
        <div class="play">
          <div class="scene" id="scene">
            <div class="talk" id="talk" aria-live="polite"><img class="talk-face" id="talk-face" src="${ART.src('阿哲', 'calm')}" alt="" width="320" height="320"><b>阿哲</b><span id="say">先別急著匯。<br>這封信從寄件人開始，一行一行看。</span></div>
            ${HERO_SCENE}
          </div>
          <div class="hook" id="hook">
            <div class="hook-prog"><div class="segbar" id="segbar"><i></i><i></i><i></i></div><span id="hook-cnt">已找到 0 / 3</span></div>
            <p class="hook-ask">哪裡怪怪的？點點看。</p>
            <div class="mail">
              <dl class="mail-meta">
                <dt>寄件人</dt><dd>娟姐 &lt;<button type="button" class="t" data-k="domain">juanjie.ceo@sanmao-bakery.co</button>&gt;</dd>
                <dt>收件人</dt><dd><button type="button" class="t" data-no="這是公司會計的信箱，這行沒問題。">acct@sanmao-bakery.com.tw</button></dd>
                <dt>時間</dt><dd><button type="button" class="t" data-no="週五下午寄信很平常，時間不算破綻。">週五 16:52</button></dd>
              </dl>
              <h3><button type="button" class="t" data-k="urgent">【急】今天下班前一定要付款</button></h3>
              <p><button type="button" class="t" data-no="稱呼很正常。詐騙信通常也寫得很客氣。">美玲你好，</button></p>
              <p>我們跟新的麵粉廠商簽約了，第一筆貨款 80 萬，<button type="button" class="t" data-k="account">請匯到下面這個新帳戶，之前那個不要再用了</button>：</p>
              <span class="acct">○○銀行 0000-000-000000（示意）</span>
              <p><button type="button" class="t" data-k="secret">這件事還在談，先不要跟其他人說</button>，匯完回信給我就好。<button type="button" class="t" data-k="phone">我在開會，不方便接電話</button>。辛苦了</p>
            </div>
            <div class="hook-foot"><span>山貓烘焙是虛構的公司</span><button type="button" class="link-btn" id="give">直接看答案</button></div>
            <div class="hook-result">
              <div class="big" id="r-big">過關！</div>
              <p id="r-txt">你找出了這封信的破綻。這種手法叫做「社交工程」，${hookRef}會講完整的招數，還有收到時第一步該做什麼。</p>
              <div class="wu-miss" id="wu-miss" hidden></div>
              <p class="wu-note">熱身不算分，也不加 XP；地圖上的「00 熱身」會打勾，之後隨時可以回來再玩。</p>
              <a class="btn primary block" href="#/lesson/${encodeURIComponent(started ? nid : firstId)}">${started ? `繼續上第 ${nl.no} 關` : '從第 1 關開始上課'}</a>
              <p class="hook-alt">${hookL ? `想先看詐騙這一關也可以：<a href="#/lesson/${encodeURIComponent(hookL.id)}">直接看${hookRef}</a>．` : ''}<button type="button" class="link-btn" data-wu-close>回到地圖</button></p>
            </div>
          </div>
        </div>
      </div>
    </dialog>`;
  }

  /* 熱身彈窗：在詐騙信上找破綻。地圖上的「00 熱身」和面板按鈕（[data-warm]）會打開它 */
  function openWarmup() {
    const d = $('#warmup'); if (!d || d.open) return;
    d.showModal();
  }
  /* 桌機寬度（≥1024px）：首頁登場人物攤開、辭典改成左清單右詳細；跨過這條線時重畫 */
  const WIDE = window.matchMedia('(min-width: 1024px)');
  function fixCast() { const cw = $('#cast-wrap'); if (!cw) return; cw.classList.toggle('fixed', WIDE.matches); if (WIDE.matches) cw.open = true; }
  WIDE.addEventListener('change', () => { fixCast(); if ($('#gl-results')) renderGlossaryResults(); });
  /* 手機（≤760px）的辭典卡片模式改成可收合清單 */
  const NARROW = window.matchMedia('(max-width: 1023px)'); /* 手機和平板直放：辭典用可收合清單（≥1024 是左清單＋右詳細） */
  NARROW.addEventListener('change', () => { if ($('#gl-results')) renderGlossaryResults(); });
  function bindHome() {
    if (EXT.worldMap) EXT.worldMap.bind(H);
    /* 登場人物：寬螢幕直接攤開、不能收起（summary 變成小標題）；手機維持可以點開的折疊面板 */
    const cw = $('#cast-wrap');
    if (cw) {
      fixCast();
      $('summary', cw).addEventListener('click', (e) => { if (WIDE.matches) e.preventDefault(); });
    }
    const dlg = $('#warmup'), hook = $('#hook'); if (!dlg || !hook) return;
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-wu-close]')) dlg.close(); });
    dlg.addEventListener('close', () => {
      if (EXT.worldMap && EXT.worldMap.redraw) EXT.worldMap.redraw();
      const back = $('.mp-next') || $('[data-warm]'); if (back) back.focus({ preventScroll: true });
    });
    const OK = {
      domain: '對！真的網域是 .com.tw，這封是 .co。只差一點，就是別人的信箱。',
      urgent: '沒錯，「急」是這種信最愛用的字。人一急就不會停下來查。',
      account: '這個最關鍵。突然要你匯到新帳戶，是這類詐騙最常見的特徵。',
      secret: '對。正常付款不會叫你瞞著別人。叫你保密，就是不想讓你找人確認。',
      phone: '對。先說好「不能打電話」，你就沒辦法用電話跟本人確認。這招和叫你保密是同一個目的。'
    };
    /* 過關畫面列出沒找到的破綻時用的說明（信會被收起來，所以要把原文和原因寫出來） */
    const WHY = {
      domain: '寄件人的網域是 .co，公司真正的網域是 .com.tw。只差一點，就是別人的信箱。',
      urgent: '標題寫「急」、限今天付款。人一急，就不會停下來查。',
      account: '突然要你匯到新帳戶，是這類詐騙最常見的特徵。',
      secret: '正常付款不會叫你瞞著別人。叫你保密，就是不想讓你找人確認。',
      phone: '先說「不方便接電話」，是要擋掉你打電話跟本人確認。遇到要匯款，一定要用你原本知道的電話打過去問。'
    };
    const scene = $('#scene'), say = $('#say'), talk = $('#talk');
    const bars = $$('#segbar i'), cnt = $('#hook-cnt');
    let n = 0, t0 = 0, over = false;
    /* 一句一行：句號、驚嘆號、問號後面換行 */
    const speak = (txt, face) => { say.innerHTML = mdSay(txt); $('#talk-face').src = ART.src('阿哲', face.replace(/^zhe-/, '')); reflow(talk, 'pop'); };
    const hit = (el) => { el.classList.add('hit'); el.setAttribute('aria-disabled', 'true'); n++; bars.forEach((b, i) => b.classList.toggle('on', i < n)); cnt.textContent = n > 3 ? `找到 ${n} 個` : `已找到 ${n} / 3`; };
    const finish = (gave) => {
      if (over) return;
      over = true;
      const found = n;
      const missed = $$('.t[data-k]:not(.hit)', hook);
      missed.forEach(hit);
      cnt.textContent = gave ? '五個破綻都列在下面' : found >= 5 ? '五個全部找到' : `你找到 ${found} 個，${missed.length > 1 ? '其他的' : `第 ${found + 1} 個`}列在下面`;
      /* 信會被收起來換成過關畫面，所以把沒找到的破綻（看答案時是全部）列在過關畫面上 */
      const list = gave ? $$('.t[data-k]', hook) : missed, box = $('#wu-miss');
      if (list.length) {
        box.innerHTML = `<p class="wu-miss-h">${gave ? '這封信的五個破綻' : missed.length > 1 ? `你漏掉的 ${missed.length} 個破綻` : '你漏掉的那一個破綻'}</p>
          <ul>${list.map((el) => `<li><b>「${esc(el.textContent.trim())}」</b>${esc(WHY[el.dataset.k] || '')}</li>`).join('')}</ul>`;
        box.hidden = false;
      }
      if (gave) {
        $('#r-big').textContent = '答案在這裡';
        $('#r-txt').textContent = `這種手法叫做「社交工程」，${lessonLabel(HOOK_LESSON) || '後面的關卡'}會講完整的招數，還有收到時第一步該做什麼。`;
        speak('沒關係，第一次看很正常。記住這五個地方，下次就不會上當。', 'zhe-calm');
      } else {
        scene.classList.add('happy');
        const s = Math.max(1, Math.round((performance.now() - t0) / 1000));
        $('#r-txt').textContent = `你花了 ${s} 秒找出破綻。這種手法叫做「社交工程」，${lessonLabel(HOOK_LESSON) || '後面的關卡'}會講完整的招數，還有收到時第一步該做什麼。`;
        speak('做得好！如果這是真的，公司剛剛就保住了 80 萬。', 'zhe-smile');
      }
      setTimeout(() => { hook.classList.add('done'); const go = $('.hook-result .btn', hook); if (go) go.focus({ preventScroll: true }); }, gave ? 1200 : 900);
      if (!Store.data.warm) { Store.data.warm = 1; Store.save(); }
    };
    $$('.t', hook).forEach((el) => el.addEventListener('click', () => {
      if (over || el.classList.contains('hit')) return;
      if (!t0) t0 = performance.now();
      if (el.dataset.k) { hit(el); speak(OK[el.dataset.k], 'zhe-smile'); if (n >= 3) setTimeout(() => finish(false), 700); }
      else { reflow(el, 'miss'); speak(el.dataset.no, 'zhe-hmm'); }
    }));
    $('#give').addEventListener('click', () => { if (!over) finish(true); });
  }

  /* ---------- 給擴充用的工具箱：擴充的題型、步驟、區塊、頁面都會拿到這個物件 ---------- */
  const H = { $, $$, reveal, esc, md, mdSay, mdi, plain, shuffle, shuffleIdx, reflow, ART, G, CATS, Store, lessons: LESSONS, modules: MODULES,
    lessonById, lessonLabel, modOf, toast: (m) => toast(m), openWarmup: () => openWarmup() };

  /* ---------- 課程內容區塊（core 和上課步驟裡使用）----------
   * 每種區塊是一個函式 (b, title, H) => HTML；title 是已經處理好的標題 HTML（沒有就是空字串） */
  const BLOCKS = Object.assign({
    p: (b) => `<p class="blk">${md(b.text)}</p>`,
    steps: (b, title) => `<div class="blk">${title}<ol class="steps">${b.items.map((s, k) =>
      `<li><div class="ico" aria-hidden="true">${s.icon || k + 1}</div><div class="txt"><strong>${md(s.t)}</strong><p>${md(s.d)}</p></div></li>`).join('')}</ol></div>`,
    compare: (b, title) => `<div class="blk">${title}<div class="compare" style="--n:${b.cols.length}">${b.cols.map((c) =>
      `<div class="ccard ${c.tone || ''}"><div class="ch">${c.icon ? `<span class="e" aria-hidden="true">${c.icon}</span>` : ''}<div><strong>${md(c.t)}</strong><small>${md(c.sub || '')}</small></div></div>
       <ul>${c.items.map((i) => `<li>${md(i)}</li>`).join('')}</ul></div>`).join('')}</div></div>`,
    table: (b, title) => `<div class="blk">${title}<div class="tbl-wrap"><table><thead><tr>${b.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`,
    code: (b, title) => `<div class="blk">${title}<div class="codebox"><pre><code>${b.lines.map(esc).join('\n')}</code></pre></div>${b.caption ? `<div class="code-cap">${md(b.caption)}</div>` : ''}</div>`,
    tip: (b) => `<div class="blk tip"><p>${md(b.text)}</p></div>`
  }, EXT.blocks);
  function renderBlock(b) {
    const fn = BLOCKS[b.type];
    if (!fn) { console.warn('[SecNovice] 沒有這種內容區塊：', b.type); return ''; }
    return fn(b, b.title ? `<div class="blk-title">${md(b.title)}</div>` : '', H);
  }

  /* ---------- 漫畫 ---------- */
  const DIALOG = /^([^：「]{1,4})：「([\s\S]*)」$/;
  const BGS = ['mint', 'cream', 'sky', 'blush'];

  function bubble(s) {
    return `<p class="sb tail-${s.tail || 'dl'} ${s.think ? 'think' : ''}" style="${s.at || ''}">${mdSay(s.t)}</p>`;
  }
  /* 平板直放（761～860）漫畫改兩欄：連續的單格（span 1）兩兩一列；連續單格是奇數時，最後一格標 lone，自己一列置中（F16） */
  function markLone(ps) {
    let run = [];
    const flush = () => { if (run.length % 2) run[run.length - 1].lone = true; run = []; };
    return ps.map((p) => Object.assign({}, p)).map((p, k, a) => { if (p.narr || (p.span || 1) > 1) flush(); else run.push(p); if (k === a.length - 1) flush(); return p; });
  }
  /* 直接開後面季別的關卡、但前一季一關都還沒碰過：提醒會用到前面的觀念，給一個回第 1 關的連結（F17） */
  function preHint(l) {
    const tiers = [...new Set(MODULES.map((m) => m.tier || ''))], m = modOf(l.module), k = tiers.indexOf(m ? m.tier || '' : '');
    if (k < 1 || Store.status(l.id) !== 'new') return '';
    const before = LESSONS.filter((x) => { const mm = modOf(x.module); return tiers.indexOf(mm ? mm.tier || '' : '') < k; });
    if (before.some((x) => Store.status(x.id) !== 'new')) return '';
    return `<p class="pre-hint">這是${['第一季', '第二季', '第三季', '第四季'][k] || '後面'}的內容，會用到第一季教過的觀念（網路、CIA、常見漏洞）。還沒上過的話，建議<a href="#/lesson/${encodeURIComponent(LESSONS[0].id)}">從第 ${LESSONS[0].no} 關開始</a>；想直接看也沒問題。</p>`;
  }
  /* 跨欄的寬格是 1600 寬的圖，另外有一份 900 寬的放在 img/comics/sm/（同檔名）：窄螢幕下載小的那份（audit 12-14） */
  function wideSrcset(p) {
    if (!(p.span > 1) || !/^img\/comics\/[^/]+$/.test(p.img.split('?')[0])) return '';
    const sm = p.img.replace('img/comics/', 'img/comics/sm/');
    return ` srcset="${sm} 900w, ${p.img} 1600w" sizes="(max-width: 760px) 100vw, (max-width: 1199px) 90vw, 960px"`;
  }
  function authoredPanel(p) {
    /* 只有旁白的整列橫條，樣式和自動分鏡的旁白列相同 */
    if (p.narr) return `<div class="pn auto narr s3"><p class="cap">${md(p.narr)}</p></div>`;
    /* 有 img 就用 Gemini 生成的圖，沒有才用 SVG */
    /* over：要疊在圖上的 SVG（例如手機螢幕上的字）。圖和字包在同一個 SVG 裡一起縮放、裁切，才不會跑位 */
    const art = p.img && p.over
      ? `<svg viewBox="0 0 ${p.size}" preserveAspectRatio="xMidYMid slice"><image href="${p.img}" width="${p.size.split(' ')[0]}" height="${p.size.split(' ')[1]}"/>${p.over}</svg>`
      : p.img
      ? `<img src="${p.img}"${wideSrcset(p)} alt="" decoding="async"${p.lazy ? ' loading="lazy"' : ''} style="object-position:${p.pos || 'center'}">`
      : /preserveAspectRatio/.test(p.svg) ? p.svg : p.svg.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
    return `<div class="pn s${p.span || 1}${p.img ? ' pic' : ''}${p.lone ? ' lone' : ''}">
      <div class="pn-art" role="img" aria-label="${esc(p.alt || '')}">${art}
        ${/* 狀聲詞放在插畫裡、相對插畫定位：手機版對話框移到圖下方時，狀聲詞才不會跟著跑到對話框上 */ ''}
        ${(p.sfx || []).map((x) => `<span class="sfx" style="${x.at}" aria-hidden="true">${esc(x.t)}</span>`).join('')}
      </div>
      ${p.cap ? `<p class="cap" style="${p.capAt || ''}">${md(p.cap)}</p>` : ''}
      ${(p.says || []).map(bubble).join('')}
    </div>`;
  }
  /* 沒有手工分鏡的關卡：每句台詞一格，旁白併進下一格的說明框 */
  function autoPanels(lines) {
    const out = []; let buf = [];
    lines.forEach((t) => {
      const m = String(t).match(DIALOG);
      if (m && ART.has(m[1])) {
        const text = m[2];
        const mood = /！|？|\?|!/.test(text) ? 'wow' : /……/.test(text) ? 'worry' : 'calm';
        out.push({ who: m[1], mood, text, cap: buf.join(' '), span: (text.length + buf.join('').length) > 70 ? 2 : 1 });
        buf = [];
      } else buf.push(t);
    });
    if (buf.length) out.push({ narr: buf.join(' '), span: 3 });
    /* 讓每一列剛好排滿三欄 */
    let col = 0;
    out.forEach((p, i) => {
      if (col + p.span > 3) { out[i - 1].span += 3 - col; col = 0; }
      col = (col + p.span) % 3;
    });
    if (col) out[out.length - 1].span += 3 - col;
    return out.map((p, i) => {
      if (p.narr) return `<div class="pn auto narr s${p.span}"><p class="cap">${md(p.narr)}</p></div>`;
      return `<div class="pn auto s${p.span} bg-${BGS[i % BGS.length]} ${i % 2 ? 'flip' : ''}">
        ${p.cap ? `<p class="cap">${md(p.cap)}</p>` : ''}
        <div class="auto-body"><p class="sb tail-down">${mdSay(p.text)}</p>
        <div class="fig">${ART.bust(p.who, p.mood)}<span class="who">${p.who}</span></div></div>
      </div>`;
    });
  }
  function renderComic(l) {
    const c = comicOf(l.id);
    return `<div class="comic ${c ? 'authored' : 'auto'}">${(c ? markLone(c.panels).map((p, k) => authoredPanel(k > 1 ? Object.assign({ lazy: true }, p) : p)) : autoPanels(l.story.lines)).join('')}</div>`;
  }

  /* ---------- 上課（一次一步的互動播放器） ---------- */
  function autoSteps(l) {
    const out = []; let buf = [];
    const lead = () => { const h = buf.map(renderBlock).join(''); buf = []; return h; };
    l.core.forEach((b) => {
      if (b.type === 'p') { buf.push(b); return; }
      if (b.type === 'steps') {
        const pre = lead();
        out.push({ kind: 'flip', pre, q: b.title || '重點有這幾個', hint: '把每張卡都翻過來看看', cards: b.items.map((s) => ({ t: s.t, d: s.d })) });
      } else if (b.type === 'tip') out.push({ kind: 'info', pre: lead(), coach: 'zhe-smile', say: b.text });
      else out.push({ kind: 'info', html: lead() + renderBlock(b) });
    });
    if (buf.length) out.push({ kind: 'info', html: lead() });
    return out;
  }

  /* 上課步驟的種類。每種是一個物件：
   *   render(s, ctx)        回傳這一步的 HTML
   *   auto: true            不用作答，畫出來就能按「繼續」
   *   pick(s, btn, ctx)     點到 .opt 或 .seg（未鎖定）時呼叫；回傳 true 代表可以按「檢查」
   *   check(s, ctx)         按「檢查」時呼叫，回傳 { ok, why }（why 是 HTML）
   *   click(s, e, ctx) / keydown(s, e, ctx)  想自己處理點擊或鍵盤時用（例如翻卡），有寫就不走 pick
   *   actLabel              還沒作答時按鈕上的字（預設「檢查」）
   * ctx：{ l 這一關, stage 畫面容器, state 這一步的暫存物件, ready(label) 讓按鈕變成繼續, setBottom(state, title, html), coach(face, html) } */
  const STEP_KINDS = Object.assign({
    info: {
      auto: true,
      render: (s, c) => `${s.pre || ''}${s.say ? c.coach(s.coach || 'zhe-calm', mdSay(s.say)) : ''}${s.figure || ''}${s.html || ''}`
    },
    choice: {
      /* 選項每次隨機排列（資料裡正解多半寫在第一個）；data-k 保留原本的位置，判斷對錯用 */
      render: (s) => `<p class="q">${md(s.q)}</p><div class="opts">${shuffle([...s.opts.keys()]).map((k) => `<button type="button" class="opt ${s.mono ? 'mono' : ''}" aria-pressed="false" data-k="${k}">${mdi(s.opts[k].t)}</button>`).join('')}</div>`,
      wait: () => '先選一個答案',
      pick: (s, b, c) => { $$('[aria-pressed]', c.stage).forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); return true; },
      check: (s, c) => {
        const sel = $('[aria-pressed="true"]', c.stage), o = s.opts[+sel.dataset.k], right = s.opts.find((x) => x.ok);
        const ok = !!o.ok; mark(sel, ok, ok ? '你選的，答對了' : '');
        if (!ok) mark($(`.opt[data-k="${s.opts.indexOf(right)}"]`, c.stage), true);
        return { ok, why: ok ? md(o.why || '') + (s.good ? PBR + md(s.good) : '') : `${md(o.why || '')}${PBR}答案是「${mdi(right.t)}」。` };
      }
    },
    multi: {
      render: (s) => `<p class="q">${md(s.q)}</p>${s.hint ? `<p class="hint">${esc(s.hint)}</p>` : ''}<div class="opts chips">${shuffle([...s.opts.keys()]).map((k) => `<button type="button" class="opt" aria-pressed="false" data-k="${k}">${mdi(s.opts[k].t)}</button>`).join('')}</div>`,
      wait: () => '先選答案（可以選好幾個）',
      pick: (s, b, c) => { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); return !!$('[aria-pressed="true"]', c.stage); },
      check: (s, c) => {
        const btns = $$('.opt', c.stage);
        const ok = btns.every((x) => (x.getAttribute('aria-pressed') === 'true') === !!s.opts[+x.dataset.k].ok);
        const on = (x) => x.getAttribute('aria-pressed') === 'true';
        btns.forEach((x) => { if (s.opts[+x.dataset.k].ok) mark(x, true, on(x) ? '該選，你選了' : '該選，你漏選了'); else if (on(x)) mark(x, false, '不該選，你選了'); });
        const miss = btns.filter((x) => s.opts[+x.dataset.k].ok && !on(x)), extra = btns.filter((x) => !s.opts[+x.dataset.k].ok && on(x));
        const list = (a) => a.map((x) => `「${mdi(s.opts[+x.dataset.k].t)}」`).join('');
        const tell = ok ? '' : PBR + [miss.length ? `漏選了${list(miss)}` : '', extra.length ? `多選了${list(extra)}` : ''].filter(Boolean).join('；') + '。';
        return { ok, why: md(ok ? s.good : s.bad) + tell };
      }
    },
    flip: {
      actLabel: '繼續',
      render: (s) => `${s.pre || ''}<p class="q">${md(s.q)}</p>${s.hint ? `<p class="hint">${esc(s.hint)}</p>` : ''}<p class="flip-all"><button type="button" class="link-btn" data-flip-all>全部翻開</button></p><div class="flips">${s.cards.map((cd, k) =>
        `<div class="flip" role="button" tabindex="0" aria-expanded="false" data-k="${k}"><div class="in">
          <div class="f"><span class="n">${k + 1}</span><span class="ft">${mdi(cd.t)}</span><small>點我翻面</small></div>
          <div class="b"><strong>${mdi(cd.t)}</strong><span>${md(cd.d)}</span></div></div></div>`).join('')}</div>`,
      open(s, card, c) {
        if (!card || card.classList.contains('open')) return;
        const seen = c.state.flipped = c.state.flipped || new Set();
        card.classList.add('open'); card.setAttribute('aria-expanded', 'true'); seen.add(card.dataset.k);
        c.sync();
        if (seen.size === s.cards.length) { c.setBottom('good', '都翻過了', md(s.good || '這幾個重點記起來，測驗會用到。')); c.ready(); }
      },
      wait: (s, c) => `還有 ${s.cards.length - (c.state.flipped ? c.state.flipped.size : 0)} 張沒翻`,
      /* 已經懂的人不用一張一張點：「全部翻開」（critique 12-13 F17） */
      click(s, e, c) { if (e.target.closest('[data-flip-all]')) { $$('.flip', c.stage).forEach((cd) => this.open(s, cd, c)); e.target.closest('.flip-all').remove(); return; } this.open(s, e.target.closest('.flip'), c); },
      keydown(s, e, c) { const cd = e.target.closest('.flip'); if (cd && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.open(s, cd, c); } }
    },
    url: {
      render: (s) => `<p class="q">${md(s.q)}</p><div class="url">${s.segs.map((g, k) => g.fixed ? `<span class="seg fixed">${esc(g.t)}</span>` : `<button type="button" class="seg" aria-pressed="false" data-k="${k}">${esc(g.t)}</button>`).join('')}</div>${s.hint ? `<p class="hint center">${esc(s.hint)}</p>` : ''}`,
      wait: () => '先點一段網址',
      pick: (s, b, c) => { $$('[aria-pressed]', c.stage).forEach((x) => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); return true; },
      check: (s, c) => {
        const sel = $('[aria-pressed="true"]', c.stage), k = +sel.dataset.k;
        const ok = !!s.segs[k].ok; mark(sel, ok, ok ? '你選的，答對了' : '');
        if (!ok) mark($(`.seg[data-k="${s.segs.findIndex((g) => g.ok)}"]`, c.stage), true);
        return { ok, why: md(ok ? s.good : s.bad) };
      }
    },
    bins: {
      render: (s) => `<p class="q">${md(s.q)}</p><div class="bins">${s.items.map((it, k) =>
        `<div class="bin-row" data-k="${k}"><span class="bin-t">${md(it.t)}</span><span class="bin-btns" role="group" aria-label="${esc(plain(it.t))}">${s.bins.map((b, bi) => `<button type="button" class="opt small" aria-pressed="false" data-b="${bi}">${esc(b)}</button>`).join('')}</span></div>`).join('')}</div>`,
      noKeys: true,   /* 每列都有一組按鈕，數字鍵對不上，不提供 */
      wait: (s, c) => { const n = $$('.bin-row', c.stage).filter((r) => !$('[aria-pressed="true"]', r)).length; return `還有 ${n} 列沒選（每列選一個）`; },
      pick: (s, b, c) => {
        $$('button', b.parentElement).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        return !$$('.bin-row', c.stage).some((r) => !$('[aria-pressed="true"]', r));
      },
      check: (s, c) => {
        const bad = [];
        $$('.bin-row', c.stage).forEach((r) => {
          const it = s.items[+r.dataset.k], sel = $('[aria-pressed="true"]', r), good = +sel.dataset.b === it.bin;
          mark(sel, good, good ? '你選的，答對了' : '');
          if (!good) { mark($(`[data-b="${it.bin}"]`, r), true); bad.push(it); }
        });
        const ok = !bad.length;
        return { ok, why: md(ok ? s.good : s.bad) + (ok ? '' : `${PBR}選錯的是：${bad.map((it) => `「${mdi(it.t)}」應該選「${esc(s.bins[it.bin])}」`).join('；')}。`) };
      }
    },
    versus: {
      auto: true,
      render: (s, c) => `<p class="q">換個角度想：駭客會怎麼做？我們怎麼擋？</p><div class="versus">
        <div class="vs-col atk"><h3>如果你是駭客</h3><ul>${c.l.versus.attack.map((a) => `<li><strong>${md(a.t)}</strong>${md(a.d)}</li>`).join('')}</ul></div>
        <div class="vs-col def"><h3>換我們來擋</h3><ul>${c.l.versus.defense.map((a) => `<li><strong>${md(a.t)}</strong>${md(a.d)}</li>`).join('')}</ul></div></div>`
    }
  }, EXT.steps);

  function Player(l, root) {
    /* 每關開頭先說「這關要學會什麼」（lesson.goals），讓完全沒背景的人知道等一下要注意哪幾件事 */
    const NUM = ['①', '②', '③', '④', '⑤'];
    /* ≥1200px 右欄「本關筆記」已經列出學習目標，第一步改成一句開場，不逐字重複 */
    const sideGoals = window.matchMedia('(min-width: 1200px)').matches;
    const goalStep = !l.goals ? [] : sideGoals
      ? [{ kind: 'info', coach: 'zhe-calm', say: `這一關要學會${zhNum(l.goals.length)}件事，寫在右邊的「這一關要學會」。\n${l.goalAt && STEPS[l.id] ? '等一下會一件一件教，教完一件就打勾一件。' : '整關上完，這幾件事就會打勾。'}` }]
      : [{ kind: 'info', coach: 'zhe-calm', say: '這一關要學會的事：\n' + l.goals.map((g, k) => `${NUM[k] || (k + 1) + '.'} ${g}`).join('\n') }];
    /* 已經會的人可以直接跳到測驗（#15：上面的分頁本來就能跳，但不容易注意到） */
    if (goalStep.length && l.quiz && l.quiz.length) goalStep[0].html = `<p class="p-skip"><a href="#/lesson/${encodeURIComponent(l.id)}/quiz">這些都會了？直接去測驗 →</a></p>`;
    const steps = goalStep.concat(STEPS[l.id] ? STEPS[l.id].slice() : autoSteps(l), [{ kind: 'versus' }, { kind: 'done' }]);
    root.innerHTML = `
      <div class="p-top"><span class="p-count" id="p-count"></span><div class="pbar" aria-hidden="true"><i id="pb"></i></div></div>
      <div class="stage" id="stage" aria-label="上課內容"></div>
      <div class="p-bottom" id="p-bottom">
        <button type="button" class="btn ghost p-back" id="p-back">← 上一步</button>
        <img class="mini" id="mini-face" src="${ART.src('阿哲', 'happy')}" alt="" width="320" height="320" decoding="async">
        <div class="msg"><b id="msg-t"></b></div>
        <span class="p-kbd" aria-hidden="true"><span class="kb-opt"><kbd>1</kbd>–<kbd>4</kbd> 選擇</span><span class="kb-go"><kbd>Enter</kbd> 繼續</span></span>
        <button type="button" class="btn primary p-act" id="p-act">檢查</button>
      </div>
      <p class="sr" id="p-live" role="status" aria-live="polite"></p>`;
    const stage = $('#stage', root), bottom = $('#p-bottom', root), act = $('#p-act', root), back = $('#p-back', root);
    /* 上次上到第幾步（停在最後的「上課完成」就從頭） */
    const saved = Store.atOf(l.id).step;
    let i = Number.isInteger(saved) && saved > 0 && saved < steps.length - 1 ? saved : 0, phase = 'answer';
    let resumed = i > 0;

    const ctx = {
      l, stage, root, state: {},
      coach: (face, html) => `<div class="coach">${ART.bust('阿哲', face.replace(/^zhe-/, ''), 'coach-bust')}<div class="say">${html}</div></div>`,
      /* 結果標題放在底部列；解釋放大，直接接在題目下方（桌機上底部列離題目太遠、字也太小） */
      setBottom: (state, title, html) => {
        bottom.className = 'p-bottom' + (state ? ' ' + state : '');
        $('#msg-t', root).textContent = title || '';
        $('#mini-face', root).src = ART.src('阿哲', state === 'bad' ? 'worry' : 'happy');
        const old = $('.p-why', stage); if (old) old.remove();
        if (html) stage.insertAdjacentHTML('beforeend', `<div class="p-why ${state || ''}">${html}</div>`);
        /* 對錯和解釋一起念給螢幕閱讀器（F4）；先清空再填，同樣的結果連續出現也會再念一次 */
        const live = $('#p-live', root), why = $('.p-why', stage);
        live.textContent = '';
        if (title || why) setTimeout(() => { live.textContent = [title, why ? why.textContent.trim() : ''].filter(Boolean).join('。'); }, 50);
      },
      ready: (label = '繼續') => { act.disabled = false; act.textContent = label; act.classList.remove('wait'); phase = 'next'; bottom.classList.remove('has-opts'); },
      /* 按鈕停用時，把按鈕上的字換成「還差什麼」（步驟種類的 wait）；有選項可以選時才提示數字鍵 */
      sync: () => {
        if (phase !== 'answer') return;
        const s = steps[i], K = STEP_KINDS[s.kind];
        const w = act.disabled && K && K.wait ? K.wait(s, ctx) : '';
        act.textContent = w || (K && K.actLabel) || '檢查';
        act.classList.toggle('wait', !!w);
        bottom.classList.toggle('has-opts', !K.noKeys && !!$('.opt:not(:disabled)', stage));
      }
    };

    function renderDone() {
      const first = Store.markRead(l.id);
      if (first) refreshStatus(l.id);
      return `<div class="done-head">${ART.bust('小安', 'happy', 'done-bust')}<div><p class="done-t">上課完成！${first ? `<span class="xp-pop">+${XP_READ} XP</span>` : ''}</p><p class="muted">帶走這${['', '一', '兩', '三', '四', '五'][l.takeaways.length] || ' ' + l.takeaways.length + ' '}句話，接著去測驗。</p></div></div>
        <ul class="sum">${l.takeaways.map((t, k) => `<li><span>${k + 1}</span><p>${md(t)}</p></li>`).join('')}</ul>
        ${(EXT.doneExtras || []).map((f) => f(l, H) || '').join('')}
        <button type="button" class="link-btn again">從頭再上一次</button>`;
    }

    /* 學習目標：進到第 i 步時，goalAt 指的那一步已經上完，就打勾（只在有手寫 STEPS 時才對得上） */
    const goalOffset = goalStep.length;
    function tickGoals() {
      if (!l.goalAt || !STEPS[l.id]) return;
      l.goalAt.forEach((n, k) => { if (i > n + goalOffset && Store.markGoal(l.id, k)) paintGoal(k); });
    }

    function render(focus) {
      const s = steps[i], K = STEP_KINDS[s.kind];
      tickGoals();
      phase = 'answer'; ctx.state = {};
      $('#pb', root).style.width = (i / (steps.length - 1) * 100) + '%';
      $('#p-count', root).textContent = `${i + 1} / ${steps.length}`;
      stage.innerHTML = '';
      ctx.setBottom('', '', ''); act.disabled = true; act.textContent = (K && K.actLabel) || '檢查';
      back.hidden = i === 0;
      let h;
      if (s.kind === 'done') { h = renderDone(); ctx.ready('去測驗 →'); phase = 'end'; }
      else if (!K) { console.warn('[SecNovice] 沒有這種上課步驟：', s.kind); h = ''; ctx.ready(); }
      else { h = K.render(s, ctx, H); if (K.auto) ctx.ready(); }
      stage.innerHTML = h; reflow(stage, 'enter');
      if (resumed) {
        resumed = false;
        stage.insertAdjacentHTML('afterbegin', `<p class="p-resume" role="status">接著上次的進度，從第 ${i + 1} 步繼續。<button type="button" class="link-btn" data-act="restart">從頭開始</button></p>`);
        $('[data-act="restart"]', stage).onclick = () => { i = 0; render(true); };
      }
      Store.setAt(l.id, { step: s.kind === 'done' ? null : i });
      ctx.sync();
      const again = $('.again', stage); if (again) again.onclick = () => { i = 0; render(true); };
      if (focus) {
        stage.setAttribute('tabindex', '-1'); stage.focus({ preventScroll: true });
        /* 卡片上緣已經在畫面裡就不捲動，免得每換一步畫面就跳一下 */
        const top = root.getBoundingClientRect().top;
        if (top < 70 || top > innerHeight * 0.5) root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    }

    back.addEventListener('click', () => { if (i > 0) { i--; render(true); } });
    /* 鍵盤：Enter 等於按右下角的按鈕、← 回上一步（在輸入框、按鈕、翻卡上不攔截） */
    /* 監聽整頁（剛進來時焦點不在卡片上）；只在「上課」分頁顯示、沒開術語表時生效。換頁重繪時換掉舊的監聽 */
    if (Player.onKey) document.removeEventListener('keydown', Player.onKey);
    Player.onKey = (e) => {
      if (!root.isConnected || root.closest('[hidden]') || $('dialog[open]')) return;
      if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest('input, textarea, select, button, a, summary, [role="button"], [contenteditable]')) return;
      if (e.key === 'Enter' && !act.disabled) { e.preventDefault(); act.click(); }
      else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); back.click(); }
      else if (/^[1-9]$/.test(e.key) && phase === 'answer' && !(STEP_KINDS[steps[i].kind] || {}).noKeys) { const o = $$('.opt:not(:disabled)', stage)[+e.key - 1]; if (o) { e.preventDefault(); o.click(); } }
    };
    document.addEventListener('keydown', Player.onKey);

    stage.addEventListener('keydown', (e) => { const s = steps[i], K = STEP_KINDS[s.kind]; if (K && K.keydown) K.keydown(s, e, ctx); });
    stage.addEventListener('click', (e) => {
      if (e.target.closest('.term')) return;
      const s = steps[i], K = STEP_KINDS[s.kind]; if (!K) return;
      if (K.click) { K.click(s, e, ctx); return; }
      if (phase !== 'answer' || !K.pick) return;
      const b = e.target.closest('.opt, .seg:not(.fixed)'); if (!b) return;
      act.disabled = !K.pick(s, b, ctx);
      ctx.sync();
    });

    act.addEventListener('click', () => {
      const s = steps[i], K = STEP_KINDS[s.kind];
      if (phase === 'end') { goSec(l.id, 'quiz'); return; }
      if (phase === 'next') { i++; render(true); return; }
      if (!K || !K.check) return;
      const { ok, why } = K.check(s, ctx);
      $$('.opt, .seg', stage).forEach((x) => { x.disabled = true; });
      ctx.setBottom(ok ? 'good' : 'bad', ok ? '答對了！' : '沒關係，記起來就好', why);
      ctx.ready();
      act.focus({ preventScroll: true });
    });

    render(false);
  }

  /* ---------- 課程頁 ---------- */
  function renderLesson(l) {
    const m = modOf(l.module) || { area: '' };
    const prev = LESSONS[l.no - 2], next = LESSONS[l.no];
    const lid = encodeURIComponent(l.id);
    const st = Store.status(l.id);
    const inMod = lessonsOf(l.module), pos = inMod.indexOf(l) + 1;
    return `
    <div class="readbar" aria-hidden="true"><i id="readbar"></i></div>
    <div class="wrap lesson" data-mod="${l.module}">
      <nav class="crumbs" aria-label="麵包屑"><a href="#/">首頁</a><span aria-hidden="true">／</span><span>${String(modRank(l.module) + 1).padStart(2, '0')} ${esc(m.area)}．這條路線第 ${pos} / ${inMod.length} 關</span><span aria-hidden="true">／</span><span>第 ${l.no} 關</span></nav>
      <h1 class="lesson-title"><span class="lt-no">第 ${l.no} 關</span>${esc(l.title)}</h1>

      <nav class="flow" id="flow" data-st="${st}"${Store.data.read[l.id] ? ' data-read' : ''} aria-label="這一關的三個步驟">
        <a href="#/lesson/${lid}/hook" data-sec="hook"><b>1</b>看漫畫</a>
        <a href="#/lesson/${lid}/core" data-sec="core"><b>2</b>上課</a>
        <a href="#/lesson/${lid}/quiz" data-sec="quiz"><b>3</b>測驗</a>
        <button type="button" class="flow-terms" id="terms-btn" aria-haspopup="dialog">術語表</button>
      </nav>

      <section class="sec" id="sec-hook" data-sec="hook" aria-labelledby="h-hook" hidden>
        <h2 class="sec-h" id="h-hook"><span>連載第 ${l.no} 集</span>${esc(l.story.title)}</h2>
        ${preHint(l)}
        ${renderComic(l)}
        <div class="bridge">
          <p>${md(l.story.bridge)}</p>
          <a class="btn primary" href="#/lesson/${lid}/core">開始上課 →</a>
        </div>
      </section>

      <section class="sec band" id="sec-core" data-sec="core" aria-labelledby="h-core" hidden>
        <div class="band-h"><h2 id="h-core" class="sr-only">上課</h2></div>
        <div class="player" id="player"></div>
      </section>

      <section class="sec" id="sec-quiz" data-sec="quiz" aria-labelledby="h-quiz" hidden>
        <div class="band-h"><h2 id="h-quiz" class="sr-only">測驗</h2></div>
        <div class="quiz-box" id="quiz-box"></div>
      <nav class="lesson-nav" aria-label="上一關／下一關">
        ${prev ? `<a href="#/lesson/${encodeURIComponent(prev.id)}"><small>← 上一關</small>${esc(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a class="next" href="#/lesson/${encodeURIComponent(next.id)}"><small>下一關 →</small>${esc(next.title)}</a>`
               : `<a class="next" href="#/glossary"><small>全部完成 →</small>到名詞辭典總複習</a>`}
      </nav>
      </section>

      <aside class="notes" aria-label="本關筆記">
        ${l.goals ? `<section class="nt-sec"><h2 class="nt-h">這一關要學會</h2>
          <ol class="nt-goals" id="nt-goals">${l.goals.map((g, k) => `<li${Store.goalsOf(l.id).includes(k) ? ' class="ok"' : ''}><span>${mdi(g)}<span class="sr-only ok-sr">（已學會）</span></span></li>`).join('')}</ol></section>` : ''}
        <section class="nt-sec"><h2 class="nt-h">本關術語</h2>
          <div class="nt-terms">${l.terms.filter((k) => G[k]).map((k) => { const g = G[k];
            return `<details><summary><b>${esc(g.term)}</b><span>${esc(g.zh)}</span></summary><p>${esc(g.plain)}</p>${g.analogy ? `<p class="nt-an">${esc(g.analogy)}</p>` : ''}</details>`; }).join('')}</div>
          <button type="button" class="link-btn nt-all" data-open-terms>看完整術語表</button></section>
      </aside>

    </div>
    <dialog class="terms-dlg" id="terms-dlg" aria-labelledby="h-recap">
      <div class="td-head"><h2 id="h-recap">這一關出現的術語</h2><button type="button" class="td-x" id="terms-x" aria-label="關閉">✕</button></div>
        <div class="tbl-wrap"><table class="term-table">
          <thead><tr><th scope="col">專業術語</th><th scope="col">中文說法</th><th scope="col">一句話白話解釋</th><th scope="col">生活比喻</th></tr></thead>
          <tbody>${l.terms.filter((k) => G[k]).map((k) => { const g = G[k];
            return `<tr><td><a href="#/glossary/${k}">${esc(g.term)}</a></td><td>${esc(g.zh)}</td><td>${esc(g.plain)}</td><td>${esc(g.analogy)}</td></tr>`; }).join('')}</tbody>
        </table></div>
      <a class="td-more" href="#/glossary">到名詞辭典看全部 →</a>
    </dialog>`;
  }

  /* ---------- 互動測驗 ----------
   * 題型註冊表：每種題型是 { label 顯示名稱, render(q, ui, done, H) }
   *   ui：{ body 題目區, actions 按鈕列, fb 回饋區 }
   *   作答完成時呼叫 done(ok, detailHtml)，回饋、XP、下一題都會自動接上 */
  /* 情境選擇題 */
  function choice(q, ui, done) {
    const order = shuffleIdx(q.options.length);
    ui.body.innerHTML = `<div class="opts" role="group" aria-labelledby="qtext">${order.map((oi, k) =>
      `<button type="button" class="opt" aria-pressed="false" data-i="${oi}"><span class="k">${'ABCD'[k]}</span><span>${mdi(q.options[oi].t)}</span></button>`).join('')}</div>`;
    ui.actions.innerHTML = `<span class="p-kbd grow" aria-hidden="true"><kbd>1</kbd>–<kbd>${q.options.length}</kbd> 選擇．<kbd>Enter</kbd> 送出</span><button type="button" class="btn primary" data-act="submit" data-key="enter" disabled>先選一個答案</button>`;
    const submit = $('[data-act="submit"]', ui.actions);
    $$('.opt', ui.body).forEach((b) => b.onclick = (e) => {
      if (e.target.closest('.term')) return;
      $$('.opt', ui.body).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      submit.disabled = false; submit.textContent = '送出答案';
    });
    submit.onclick = () => {
      const b = $('.opt[aria-pressed="true"]', ui.body); if (!b) return;
      const pick = q.options[+b.dataset.i], ok = !!pick.ok;
      const right = q.options.find((o) => o.ok);
      $$('.opt', ui.body).forEach((x) => {
        x.disabled = true;
        const o = q.options[+x.dataset.i];
        if (o.ok) { x.classList.add('right'); x.insertAdjacentHTML('beforeend', `<span class="why">${md(o.why)}</span>`); }
        else if (x === b) { x.classList.add('wrong'); x.insertAdjacentHTML('beforeend', `<span class="why">${md(o.why)}</span>`); }
      });
      /* 沒選的錯誤選項：收在一個可展開的區塊，想知道為什麼錯的人自己點開（F18） */
      const others = $$('.opt', ui.body).map((x) => q.options[+x.dataset.i]).filter((o) => !o.ok && o !== pick && o.why);
      if (others.length) $('.opts', ui.body).insertAdjacentHTML('afterend', `<details class="opt-others"><summary>其他選項為什麼不對（${others.length}）</summary>
        <ul>${others.map((o) => `<li><b>${mdi(o.t)}</b><span>${md(o.why)}</span></li>`).join('')}</ul></details>`);
      /* 每個選項的解釋已經寫在選項裡，回饋區只講結果（錯題回顧也用這段，所以附上答案） */
      done(ok, ok ? `<p>你選了「${mdi(pick.t)}」，原因寫在上面的選項裡。</p>`
        : `<p>你選了「${mdi(pick.t)}」，答案是「<strong>${mdi(right.t)}</strong>」。</p><p class="rv-why">${md(right.why)}</p>`);
    };
  }

  /* 文本找碴題 */
  function spot(q, ui, done) {
    const need = q.lines.filter((l) => l.bad).length;
    ui.body.innerHTML = `<p class="qhint">提示：共有 <strong>${need}</strong> 處有問題，點一下選取、再點一下取消。</p>
      <div class="spot ${q.mono ? 'mono' : ''}">${q.lines.map((l, k) =>
        `<button type="button" class="line" aria-pressed="false" data-k="${k}"><span class="ln">${String(k + 1).padStart(2, '0')}</span><span class="lt">${esc(l.t)}</span></button>`).join('')}</div>`;
    ui.actions.innerHTML = `<span class="grow" id="spot-count">已選 0 / ${need} 處</span><button type="button" class="btn primary" data-act="submit" data-key="enter" disabled>送出答案</button>`;
    const submit = $('[data-act="submit"]', ui.actions);
    const count = () => { const c = $$('.line[aria-pressed="true"]', ui.body).length; $('#spot-count', ui.actions).textContent = `已選 ${c} / ${need} 處`; submit.disabled = c === 0; };
    $$('.line', ui.body).forEach((b) => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); count(); });
    submit.onclick = () => {
      let hits = 0, miss = 0, fp = 0;
      $$('.line', ui.body).forEach((b) => {
        const l = q.lines[+b.dataset.k], sel = b.getAttribute('aria-pressed') === 'true';
        b.disabled = true;
        if (l.bad && sel) { hits++; b.classList.add('hit'); b.insertAdjacentHTML('beforeend', `<span class="why"><span class="tag">抓到了</span>${md(l.why)}</span>`); }
        else if (l.bad) { miss++; b.classList.add('miss'); b.insertAdjacentHTML('beforeend', `<span class="why"><span class="tag">漏掉了</span>${md(l.why)}</span>`); }
        else if (sel) { fp++; b.classList.add('fp'); b.insertAdjacentHTML('beforeend', `<span class="why"><span class="tag">這行沒問題</span>${md(l.why || '這是正常的內容。')}</span>`); }
      });
      const ok = miss === 0 && fp === 0;
      done(ok, ok ? `<p>${need} 處全部抓到，眼力不錯。每一行為什麼有問題，都標在上面了。</p>`
        : `<p>你抓到 ${hits} / ${need} 處${miss ? `，漏掉 ${miss} 處` : ''}${fp ? `，另外有 ${fp} 行其實是正常的` : ''}。看看上方每一行的說明：</p>`);
    };
  }

  /* 配對題 */
  function match(q, ui, done) {
    const rOrder = shuffleIdx(q.pairs.length);
    ui.body.innerHTML = `<div class="match">
      <p class="match-info">先點左邊一張，再點右邊對應的那張。配對成功會鎖定同一個顏色。</p>
      <div class="col" role="group" aria-label="左欄">${q.pairs.map((p, k) => `<button type="button" class="mitem" data-side="L" data-k="${k}">${mdi(p[0])}</button>`).join('')}</div>
      <div class="col" role="group" aria-label="右欄">${rOrder.map((k) => `<button type="button" class="mitem" data-side="R" data-k="${k}">${mdi(q.pairs[k][1])}</button>`).join('')}</div>
    </div>`;
    ui.actions.innerHTML = `<span class="grow" id="match-count">已配對 0 / ${q.pairs.length}</span>`;
    let selL = null, selR = null, matched = 0, mistakes = 0;
    const tryPair = () => {
      if (!selL || !selR) return;
      const a = selL, b = selR; selL = selR = null;
      a.classList.remove('sel'); b.classList.remove('sel');
      if (a.dataset.k === b.dataset.k) {
        const c = 'c' + (matched % 5); matched++;
        [a, b].forEach((x) => { x.classList.add('done', c); x.disabled = true; x.insertAdjacentHTML('beforeend', `<span class="pn-no" aria-hidden="true">${matched}</span>`); });
        $('#match-count', ui.actions).textContent = `已配對 ${matched} / ${q.pairs.length}` + (mistakes ? `（配錯 ${mistakes} 次）` : '');
        if (matched === q.pairs.length) {
          const ok = mistakes === 0;
          done(ok, (ok ? '<p>一次就全部配對成功。</p>' : `<p>全部配好了，過程中配錯 ${mistakes} 次。再看一次正確組合加深印象：</p>`)
            + `<ol>${q.pairs.map((p) => `<li><strong>${md(p[0])}</strong> → ${md(p[1])}</li>`).join('')}</ol>`);
        }
      } else {
        mistakes++;
        [a, b].forEach((x) => { x.classList.add('wrong'); setTimeout(() => x.classList.remove('wrong'), 450); });
        $('#match-count', ui.actions).textContent = `已配對 ${matched} / ${q.pairs.length}（配錯 ${mistakes} 次）`;
      }
    };
    $$('.mitem', ui.body).forEach((b) => b.onclick = (e) => {
      if (e.target.closest('.term')) return;
      const side = b.dataset.side;
      if (side === 'L') { if (selL) selL.classList.remove('sel'); selL = selL === b ? null : b; }
      else { if (selR) selR.classList.remove('sel'); selR = selR === b ? null : b; }
      if (selL) selL.classList.add('sel'); if (selR) selR.classList.add('sel');
      tryPair();
    });
  }

  /* 流程排序題 */
  function order(q, ui, done) {
    const start = shuffleIdx(q.items.length);
    ui.body.innerHTML = `<div class="order-zone">
      <div><div class="order-label">你的順序</div><ol class="slots" id="slots"></ol></div>
      <div><div class="order-label">步驟卡片（依序點選）</div><div class="pool" id="pool">${start.map((k) => `<button type="button" class="ocard" data-k="${k}">${mdi(q.items[k])}</button>`).join('')}</div></div>
      <p class="sr" aria-live="polite" id="ord-live"></p>
    </div>`;
    ui.actions.innerHTML = `<button type="button" class="btn ghost small" data-act="clear">重排</button><button type="button" class="btn primary" data-act="submit" data-key="enter" disabled>還有 ${q.items.length} 張沒排</button>`;
    const slots = $('#slots', ui.body), pool = $('#pool', ui.body), submit = $('[data-act="submit"]', ui.actions);
    const sync = () => { const left = pool.children.length; submit.disabled = left > 0; submit.textContent = left ? `還有 ${left} 張沒排` : '送出答案'; };  /* 停用時寫出還差什麼（F8） */
    const toSlot = (b) => { const li = document.createElement('li'); li.style.display = 'contents'; b.insertAdjacentHTML('beforeend', '<span class="x" aria-hidden="true">移回</span>'); li.appendChild(b); slots.appendChild(li); };
    ui.body.addEventListener('click', (e) => {
      const b = e.target.closest('.ocard'); if (!b || b.disabled) return;
      const live = $('#ord-live', ui.body), name = plain(b.textContent.replace(/移回$/, ''));
      if (b.parentElement === pool) { toSlot(b); live.textContent = `「${name}」放到第 ${slots.children.length} 個`; }
      else { const li = b.parentElement; const x = $('.x', b); if (x) x.remove(); pool.appendChild(b); li.remove(); live.textContent = `「${name}」移回卡片區`; }
      sync();
    });
    $('[data-act="clear"]', ui.actions).onclick = () => { $$('.ocard', slots).forEach((b) => { const x = $('.x', b); if (x) x.remove(); pool.appendChild(b); }); slots.innerHTML = ''; sync(); };
    submit.onclick = () => {
      const cards = $$('.ocard', slots);
      let ok = true;
      cards.forEach((b, pos) => { const good = +b.dataset.k === pos; if (!good) ok = false; b.classList.add(good ? 'ok' : 'no'); b.disabled = true; const x = $('.x', b); if (x) x.textContent = good ? '✓' : '✗'; });
      done(ok, (ok ? '<p>順序完全正確。</p>' : '<p>標 ✗ 的那幾張放錯位置了。正確的順序是：</p>')
        + (ok ? '' : `<ol>${q.items.map((t) => `<li>${md(t)}</li>`).join('')}</ol>`));
    };
  }

  const QUIZ = Object.assign({
    choice: { label: '情境選擇題', render: choice },
    spot: { label: '文本找碴題', render: spot },
    match: { label: '配對題', render: match },
    order: { label: '流程排序題', render: order }
  }, EXT.quiz);
  const qLabel = (t) => (QUIZ[t] && QUIZ[t].label) || '小關卡';
  H.quiz = QUIZ; H.qLabel = qLabel;

  function Quiz(lesson, root) {
    /* 進階挑戰（lesson.challenge）：沿用同一套作答畫面，但不存進度、不算分、不加 XP */
    const MAIN = lesson.quiz, CH = lesson.challenge || [];
    let qs = MAIN, n = qs.length, ch = false;
    let i = 0, res = [], det = [];
    const useMain = () => { ch = false; qs = MAIN; n = qs.length; };
    const chBtn = (cls) => CH.length ? `<button type="button" class="${cls === 'link' ? 'link-btn' : 'btn ' + cls}" data-act="ch">進階挑戰 ${CH.length} 題（不算分）</button>` : '';
    const bindCh = () => { const b = $('[data-act="ch"]', root); if (b) b.onclick = () => { ch = true; qs = CH; n = qs.length; i = 0; res = []; det = []; question(); }; };
    /* 作答中把下方的「上一關／下一關」藏起來，只在開始畫面顯示 */
    const navShow = (on) => { const nav = $('.lesson-nav'); if (nav) nav.hidden = !on; };
    /* 鍵盤：數字鍵選選項、Enter 按這個畫面的主要按鈕（只在測驗分頁顯示時生效） */
    if (Quiz.onKey) document.removeEventListener('keydown', Quiz.onKey);
    Quiz.onKey = (e) => {
      if (!root.isConnected || root.closest('[hidden]') || $('dialog[open]')) return;
      if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest('input, textarea, select, button, a, summary, [role="button"], [contenteditable]')) return;
      if (e.key === 'Enter') { const b = $('[data-key="enter"]:not(:disabled)', root); if (b) { e.preventDefault(); b.click(); } }
      else if (/^[1-9]$/.test(e.key)) { const o = $$('.opt:not(:disabled)', root)[+e.key - 1]; if (o) { e.preventDefault(); o.click(); } }
    };
    document.addEventListener('keydown', Quiz.onKey);

    function intro() {
      const rec = Store.data.quiz[lesson.id];
      const types = [...new Set(qs.map((q) => qLabel(q.type)))];
      /* 上次測驗做到一半：可以接著作答，也可以重新開始 */
      const sv = Store.atOf(lesson.id).q;
      if (sv && sv.i > 0 && sv.i < n && Array.isArray(sv.res)) {
        root.innerHTML = `
        <div class="quiz-intro">
          ${ART.bust('阿哲', 'calm', 'qi-bust')}
          <h2>上次做到第 ${sv.i + 1} 題</h2>
          <p class="muted">前面 ${sv.i} 題答對 ${sv.res.filter(Boolean).length} 題。要接著做，還是重新開始？</p>
          <div class="btns">
            <button type="button" class="btn ghost" data-act="fresh">重新開始</button>
            <button type="button" class="btn primary" data-act="resume" data-key="enter">繼續作答（第 ${sv.i + 1} 題）</button>
          </div>
        </div>`;
        navShow(true);
        $('[data-act="resume"]', root).onclick = () => { i = sv.i; res = sv.res.slice(); det = Array.isArray(sv.det) ? sv.det.slice() : []; question(); };
        $('[data-act="fresh"]', root).onclick = () => { Store.setAt(lesson.id, { q: null }); i = 0; res = []; det = []; question(); };
        return;
      }
      /* 已完成的關卡：大多數人回來是要往下走，主按鈕給「下一關」，重玩和進階挑戰降成文字連結（同結果頁，critique 12-13 F16） */
      const nextL = LESSONS[lesson.no];
      root.innerHTML = `
        <div class="quiz-intro">
          ${ART.bust('阿哲', rec ? 'happy' : 'calm', 'qi-bust')}
          <h2>${rec ? (nextL ? '這一關已經完成了' : '要再挑戰一次嗎？') : '來，換你試試看'}</h2>
          <p class="muted">${rec ? (nextL ? '可以往下一關走；想重玩也可以，會保留最好的那次成績。' : '這一關已經完成了，重玩會保留最好的那次成績。') : '一題一個畫面，答錯沒關係，做完就算完成這一關。'}</p>
          <ul class="chips"><li>${n} 題</li><li>約 2 分鐘</li>${types.map((t) => `<li>${t}</li>`).join('')}
            ${rec ? `<li>最佳紀錄 ${rec.best}/${rec.total}</li>` : ''}</ul>
          ${rec && nextL ? `<div class="btns"><a class="btn primary" href="#/lesson/${encodeURIComponent(nextL.id)}" data-key="enter">下一關：${esc(nextL.title)} →</a></div>
          <p class="res-more"><button type="button" class="link-btn" data-act="start">重新挑戰</button>${chBtn('link')}</p>`
          : `<div class="btns">
            ${rec ? chBtn('ghost') : ''}
            <button type="button" class="btn primary" data-act="start" data-key="enter">${rec ? '重新挑戰' : '開始測驗'}</button>
          </div>`}
        </div>`;
      navShow(true);
      bindCh();
      $('[data-act="start"]', root).onclick = () => { useMain(); i = 0; res = []; det = []; Store.setAt(lesson.id, { q: null }); question(); };  /* 開始測驗不算上完課（F2）：XP 和學習目標只看上課本身 */
    }

    function frame(q) {
      root.innerHTML = `
        <div class="quiz-top">
          <span class="qtype">${ch ? '進階挑戰・' : ''}${qLabel(q.type)}</span>
          <div class="dots" aria-hidden="true">${qs.map((_, k) => `<i class="${k < i ? (res[k] ? 'ok' : 'no') : k === i ? 'cur' : ''}"></i>`).join('')}</div>
          <span class="qnum">第 ${i + 1} / ${n} 題</span>
        </div>
        <h3 class="qtext" id="qtext" tabindex="-1">${md(q.q)}</h3>
        <div class="qbody"></div>
        <div class="q-actions"></div>
        <div class="feedback" aria-live="polite"></div>`;
      return { body: $('.qbody', root), actions: $('.q-actions', root), fb: $('.feedback', root) };
    }

    function finish(ok, ui, detail) {
      res[i] = ok; det[i] = detail;
      if (!ch && i < n - 1) Store.setAt(lesson.id, { q: { i: i + 1, res: res.slice(), det: det.slice() } });
      const q = qs[i], last = i === n - 1;
      ui.actions.innerHTML = '';
      ui.fb.className = 'feedback ' + (ok ? 'ok' : 'no');
      ui.fb.innerHTML = `
        <h4>${ok ? '答對了！' : '沒關係，記起來就好'}</h4>
        ${detail}
        <div class="concept">${ART.bust('阿哲', ok ? 'happy' : 'calm', 'mini')}<p><strong>阿哲補一句：</strong>${md(q.explain)}</p></div>
        <div class="q-actions">
          <a class="back-link grow" href="#/lesson/${encodeURIComponent(lesson.id)}/core">回去上課複習</a>
          <button type="button" class="btn primary" data-act="next" data-key="enter">${last ? '看結果' : '下一題 →'}</button>
        </div>`;
      const btn = $('[data-act="next"]', ui.fb);
      btn.onclick = () => { if (last) (ch ? chResult() : result()); else { i++; question(); } };
      btn.focus({ preventScroll: true });
      reveal(ui.fb, $('#qtext', root));
    }

    function question() {
      const q = qs[i], ui = frame(q);
      const T = QUIZ[q.type];
      if (!T) { console.warn('[SecNovice] 沒有這種題型：', q.type); finish(true, ui, '<p>這一題的題型還沒做好，先算你過。</p>'); }
      else T.render(q, ui, (ok, detail) => finish(ok, ui, detail), H);
      navShow(false);
      root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      $('#qtext', root).focus({ preventScroll: true });
    }

    function result() {
      const correct = res.filter(Boolean).length;
      const gain = Store.saveQuiz(lesson.id, correct, n);
      Store.clearAt(lesson.id);
      const first = refreshStatus(lesson.id);
      const ratio = correct / n;
      const msg = ratio === 1 ? '全對！這一關你已經很熟了。' : ratio >= 0.6 ? '不錯喔，錯的那幾題看一下下面的回顧就穩了。' : '這一關算完成了。錯的題目點開下面的回顧看答案，弄懂了再往下走。';
      const wrong = qs.map((q, k) => ({ q, k })).filter((x) => !res[x.k]);
      const next = LESSONS[lesson.no];
      root.innerHTML = `
        <div class="result ${first ? 'first' : ''}">
          ${ART.bust('小安', ratio >= 0.6 ? 'happy' : 'worry', 'res-bust')}
          <div class="score">${correct}<small> / ${n} 題答對</small></div>
          <p>${msg}</p>
          <p class="xp-gain">${first ? `第 ${lesson.no} 關完成${ratio >= 0.6 ? '！' : ''}` : '這一關之前就完成了'}${gain > 0 ? `　+${gain} XP` : first ? '' : '，最佳紀錄已保留'}</p>
          <aside class="cliff res-cliff" aria-labelledby="cliff-h">
            <h2 id="cliff-h">${next ? '下集預告' : '尾聲'}</h2>
            <p>${md(lesson.cliff)}</p>
          </aside>
          <div class="btns">
            ${next ? `<a class="btn primary" href="#/lesson/${encodeURIComponent(next.id)}">下一關：${esc(next.title)} →</a>` : '<a class="btn primary" href="#/">回首頁看成果</a>'}
          </div>
          <p class="res-more"><button type="button" class="link-btn" data-act="retry">再挑戰一次</button>${chBtn('link')}</p>
          ${wrong.length ? `<div class="review"><h3 class="rv-h">錯題回顧<small>點開看答案</small></h3><ul class="rv-list">${wrong.map(({ q, k }) =>
            `<li><details><summary><strong>第 ${k + 1} 題：</strong>${esc(plain(q.q))}</summary>
              <div class="rv-body">${det[k] || ''}${q.explain ? `<p class="rv-ex"><strong>阿哲補一句：</strong>${md(q.explain)}</p>` : ''}</div></details></li>`).join('')}</ul>
            <a class="back-link" href="#/lesson/${encodeURIComponent(lesson.id)}/core">回去上課複習</a></div>` : ''}
        </div>`;
      /* 結果卡片裡已經有下集預告和「下一關」按鈕，先把下方的上一關／下一關導覽藏起來，避免同一個連結出現兩次 */
      const nav = $('.lesson-nav'); if (nav) nav.hidden = true;
      $('[data-act="retry"]', root).onclick = () => { useMain(); i = 0; res = []; det = []; Store.setAt(lesson.id, { q: null }); question(); };
      bindCh();
    }

    /* 進階挑戰的結果：只顯示分數和錯題，不存紀錄 */
    function chResult() {
      const correct = res.filter(Boolean).length;
      const wrong = qs.map((q, k) => ({ q, k })).filter((x) => !res[x.k]);
      const next = LESSONS[lesson.no];
      root.innerHTML = `
        <div class="result">
          ${ART.bust('阿哲', correct === n ? 'happy' : 'calm', 'res-bust')}
          <div class="score">${correct}<small> / ${n} 題答對</small></div>
          <p>${correct === n ? '進階題也全對，這一關你是真的懂了。' : '進階題比較難，答錯很正常。看一下下面的回顧，想通了就是你的。'}</p>
          <p class="muted">進階挑戰不算分，這一關的成績不受影響。</p>
          ${wrong.length ? `<div class="review"><h3 class="rv-h">錯題回顧<small>點開看答案</small></h3><ul class="rv-list">${wrong.map(({ q, k }) =>
            `<li><details><summary><strong>第 ${k + 1} 題：</strong>${esc(plain(q.q))}</summary>
              <div class="rv-body">${det[k] || ''}${q.explain ? `<p class="rv-ex"><strong>阿哲補一句：</strong>${md(q.explain)}</p>` : ''}</div></details></li>`).join('')}</ul></div>` : ''}
          <div class="btns">
            <button type="button" class="btn ghost" data-act="ch">再挑戰進階題</button>
            <button type="button" class="btn ghost" data-act="main">回到這關的測驗</button>
            ${next ? `<a class="btn primary" href="#/lesson/${encodeURIComponent(next.id)}">下一關：${esc(next.title)} →</a>` : '<a class="btn primary" href="#/">回首頁看成果</a>'}
          </div>
        </div>`;
      const nav = $('.lesson-nav'); if (nav) nav.hidden = true;
      bindCh();
      $('[data-act="main"]', root).onclick = () => { useMain(); intro(); };
    }

    intro();
  }

  /* 更新課程頁上的狀態；回傳 true 代表這次是第一次完成 */
  /* 右欄「這一關要學會」：剛學會的那一件打勾，並短暫亮一下 */
  function paintGoal(k) {
    const li = $$('#nt-goals li')[k]; if (!li) return;
    li.classList.add('ok', 'just'); setTimeout(() => li.classList.remove('just'), 1200);
  }

  function refreshStatus(id) {
    const f = $('#flow'); if (!f) return false;
    const st = Store.status(id), prev = f.dataset.st;
    f.dataset.st = st;
    /* 漫畫／上課打勾、學習目標全勾，都只看「上課有沒有上完」（read），直接做測驗不會順便打勾（F2） */
    const rd = !!Store.data.read[id];
    f.toggleAttribute('data-read', rd);
    {
      $('[data-sec="hook"]', f).classList.toggle('ok', rd);
      $('[data-sec="core"]', f).classList.toggle('ok', rd);
      $('[data-sec="quiz"]', f).classList.toggle('ok', st === 'done');
    }
    return st === 'done' && prev !== 'done';
  }

  /* ---------- 名詞辭典 ---------- */
  const glState = { q: '', cat: 'all', view: 'card', sel: null };
  /* 分類的線條圖示：顏色由 CSS 依 [data-cat] 決定（style.css「辭典分類色」） */
  const CAT_ICON = {
    net: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    sys: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    crypto: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    web: '<rect x="7" y="7" width="10" height="13" rx="5"/><path d="M9 7a3 3 0 0 1 6 0M12 11v9M3 13h4M17 13h4M4 7l3 2M20 7l-3 2M4 20l3-2M20 20l-3-2"/>',
    defense: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    inv: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    mgmt: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 12h7M8.5 16h5"/>'
  };
  const catIcon = (c) => CAT_ICON[c] ? `<svg class="cat-i" viewBox="0 0 24 24" aria-hidden="true">${CAT_ICON[c]}</svg>` : '';
  /* 學過：這個詞出現的關卡，至少有一關上完課 */
  const learned = (k) => (TERM_LESSONS[k] || []).some((id) => Store.status(id) !== 'new');
  const knownTag = (k) => learned(k) ? '<span class="gl-tag">學過</span>' : '';

  function renderGlossaryShell() {
    const counts = {}; Object.values(G).forEach((g) => { counts[g.cat] = (counts[g.cat] || 0) + 1; });
    return `
    <div class="wrap gloss">
      <header class="gl-head">
        <h1>資安名詞辭典</h1>
        <p class="muted">全站 ${Object.keys(G).length} 個專業術語，每個都附「中文說法、一句話白話解釋、生活比喻」，並標出出現在哪幾關，方便複習。</p>
        ${(() => { const t = Object.keys(G).length, n = Object.keys(G).filter(learned).length; return `<p class="gl-known"><span class="gl-known-n">已認識 ${n}</span><span class="gl-known-t">/ ${t} 個</span><span class="gl-known-bar" aria-hidden="true"><i style="width:${Math.round(n / t * 100)}%"></i></span><span class="gl-known-tip">${n ? '上完課的關卡，裡面的術語會標成「學過」' : '上完一關的課，那一關的術語就會標成「學過」'}</span></p>`; })()}
      </header>
      <div class="gl-tools">
        <div class="gl-top">
          <label class="search"><span class="sr">搜尋術語</span>
            <input type="search" id="gl-q" placeholder="搜尋術語，例如：加密、Port、釣魚" value="${esc(glState.q)}" autocomplete="off"></label>
          <div class="view-toggle" role="group" aria-label="顯示方式">
            <button type="button" data-view="card" aria-pressed="${glState.view === 'card'}">卡片</button>
            <button type="button" data-view="table" aria-pressed="${glState.view === 'table'}">速查表</button>
          </div>
        </div>
        <div class="filter-row" role="group" aria-label="分類篩選">
          <button type="button" class="fchip" data-cat="all" aria-pressed="${glState.cat === 'all'}">全部<span class="n">${Object.keys(G).length}</span></button>
          ${Object.entries(CATS).map(([k, c]) => `<button type="button" class="fchip cat-chip" data-cat="${k}" aria-pressed="${glState.cat === k}">${catIcon(k)}${c.name}<span class="n">${counts[k] || 0}</span></button>`).join('')}
        </div>
      </div>
      ${glState.miss ? `<p class="gl-miss" role="status">${glMiss(glState.miss)}</p>` : ''}
      <div class="gl-count" id="gl-count" aria-live="polite"></div>
      <div id="gl-results"></div>
    </div>`;
  }

  /* 網址指到不存在的術語：說清楚找不到，再給幾個拼法相近的 */
  function glMiss(key) {
    const k = String(key).toLowerCase();
    const near = Object.keys(G).filter((t) => { const a = t.toLowerCase(), b = G[t].term.toLowerCase(); return a.includes(k) || k.includes(a) || b.includes(k) || (k.length >= 2 && a.startsWith(k.slice(0, 2))); }).slice(0, 5);
    return `找不到「${esc(key)}」這個術語。${near.length ? `你是不是要找：${near.map((t) => `<a href="#/glossary/${encodeURIComponent(t)}">${esc(G[t].term)}</a>`).join('、')}？` : '下面是全部的術語，可以用搜尋框找找看。'}`;
  }
  function hl(text, q) {
    const t = esc(text); if (!q) return t;
    const re = new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return t.replace(re, (m) => `<mark>${m}</mark>`);
  }
  function whereLinks(k) {
    const ids = TERM_LESSONS[k] || [];
    return ids.length ? ids.map((id) => { const l = lessonById(id); return `<a href="#/lesson/${encodeURIComponent(id)}" title="${esc(l.title)}">第 ${l.no} 關</a>`; }).join('') : '<span class="muted small">補充術語</span>';
  }
  /* 相關術語：和這個詞在同一關的術語清單（lesson.terms）一起出現越多次越前面，不夠再補同分類的 */
  function relatedTerms(k, max = 6) {
    const score = {};
    LESSONS.forEach((l) => { const ts = l.terms || []; if (ts.includes(k)) ts.forEach((t) => { if (t !== k && G[t]) score[t] = (score[t] || 0) + 1; }); });
    const out = Object.keys(score).sort((a, b) => score[b] - score[a] || (G[b].cat === G[k].cat) - (G[a].cat === G[k].cat)).slice(0, max);
    Object.keys(G).forEach((t) => { if (out.length < max && t !== k && !out.includes(t) && G[t].cat === G[k].cat) out.push(t); });
    return out;
  }
  /* 桌機（≥1024px）卡片模式：左邊清單＋右邊詳細內容 */
  const glSplit = () => WIDE.matches && glState.view === 'card';
  function glDetail(k) {
    const g = G[k]; if (!g) return '';
    const ids = TERM_LESSONS[k] || [], rel = relatedTerms(k);
    return `<p class="gd-cat" data-cat="${esc(g.cat)}">${catIcon(g.cat)}${esc(CATS[g.cat] ? CATS[g.cat].name : '')}${knownTag(k)}</p>
      <h2 class="gd-term" id="gd-h" tabindex="-1">${esc(g.term)}</h2>
      <p class="gd-zh">${esc(g.zh)}</p>
      <dl class="gd-body">
        <div><dt>一句話白話解釋</dt><dd>${esc(g.plain)}</dd></div>
        <div class="gd-ana"><dt>阿哲的生活比喻</dt><dd class="coach gd-coach">${ART.bust('阿哲', 'calm', 'coach-bust')}<p class="say">${esc(g.analogy)}</p></dd></div>
      </dl>
      <section class="gd-sec"><h3>出現在哪幾關</h3>
        ${ids.length ? `<ul class="gd-where">${ids.map((id) => { const l = lessonById(id); return `<li><a href="#/lesson/${encodeURIComponent(id)}"><b>第 ${l.no} 關</b>${esc(l.title)}</a></li>`; }).join('')}</ul>`
          : '<p class="muted">這是補充術語，課程裡沒有直接出現。</p>'}</section>
      ${rel.length ? `<section class="gd-sec"><h3>相關術語</h3><div class="gd-rel">${rel.map((t) => `<a href="#/glossary/${encodeURIComponent(t)}">${esc(G[t].term)}<small>${esc(G[t].zh)}</small></a>`).join('')}</div></section>` : ''}`;
  }
  function glSelect(k, focus) {
    glState.sel = k;
    if (!glSplit()) return;
    const d = $('#gl-detail'); if (!d) return;
    d.innerHTML = glDetail(k);
    d.scrollTop = 0;
    $$('.gl-li').forEach((a) => { const on = a.dataset.k === k; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    /* 只捲清單本身，不動整頁 */
    const list = $('.gl-list'), on = $('.gl-li.on');
    if (list && on) {
      const lr = list.getBoundingClientRect(), r = on.getBoundingClientRect();
      if (r.top < lr.top + 36 || r.bottom > lr.bottom) list.scrollTop += r.top - lr.top - lr.height / 3;
    }
    if (focus) $('#gd-h').focus({ preventScroll: true });
  }
  function renderGlossaryResults() {
    const q = glState.q.trim().toLowerCase();
    const list = Object.entries(G).filter(([k, g]) => (glState.cat === 'all' || g.cat === glState.cat)
      && (!q || [k, g.term, g.zh, g.plain, g.analogy].join(' ').toLowerCase().includes(q)));
    $('#gl-count').textContent = `找到 ${list.length} 個術語`;
    /* 分類膠囊的數字跟著搜尋字變：有搜尋時顯示符合的筆數，0 筆的淡化（critique 12-13 F19） */
    const hitQ = ([k, g]) => !q || [k, g.term, g.zh, g.plain, g.analogy].join(' ').toLowerCase().includes(q);
    const all = Object.entries(G).filter(hitQ);
    $$('.fchip').forEach((b) => {
      const c = b.dataset.cat, n = c === 'all' ? all.length : all.filter(([, g]) => g.cat === c).length, el = $('.n', b);
      if (el) el.textContent = n;
      b.classList.toggle('zero', !n);
    });
    const box = $('#gl-results'), qq = glState.q.trim();
    if (!list.length) { box.innerHTML = `<div class="gl-empty">${ART.bust('阿哲', 'wow', 'mini')}<p>找不到「${esc(glState.q)}」相關的術語，換個關鍵字試試？</p></div>`; return; }
    if (glSplit()) {
      if (!list.some(([k]) => k === glState.sel)) glState.sel = list[0][0];
      /* 依分類分組（分類順序照 CATEGORIES） */
      const groups = Object.keys(CATS).map((c) => [c, list.filter(([, g]) => g.cat === c)]).filter(([, xs]) => xs.length);
      box.innerHTML = `<div class="gl-split">
        <nav class="gl-list" aria-label="術語清單">${groups.map(([c, xs]) => `
          <section class="gl-grp"><h2 class="gl-gh" data-cat="${esc(c)}">${catIcon(c)}${esc(CATS[c].name)}<span>${xs.length}</span></h2>
          <ul>${xs.map(([k, g]) => `<li><a class="gl-li" data-k="${esc(k)}" href="#/glossary/${encodeURIComponent(k)}"><b>${hl(g.term, qq)}</b>${learned(k) ? '<span class="gl-ok" title="學過"><span class="sr">（學過）</span></span>' : ''}<small>${hl(g.zh, qq)}</small></a></li>`).join('')}</ul></section>`).join('')}
        </nav>
        <article class="gl-detail" id="gl-detail"></article>
      </div>`;
      glSelect(glState.sel);
      return;
    }
    if (glState.view === 'table') {
      box.innerHTML = `<div class="tbl-wrap"><table>
        <thead><tr><th scope="col">專業術語</th><th scope="col">中文說法</th><th scope="col">一句話白話解釋</th><th scope="col">生活比喻</th><th scope="col">出現關卡</th></tr></thead>
        <tbody>${list.map(([k, g]) => `<tr id="term-${k}"><td>${hl(g.term, qq)}</td><td>${hl(g.zh, qq)}</td><td>${hl(g.plain, qq)}</td><td>${hl(g.analogy, qq)}</td><td class="where">${whereLinks(k)}</td></tr>`).join('')}</tbody>
      </table></div>`;
    } else if (NARROW.matches) {
      /* 手機、平板直放：預設只列「術語＋中文」，點開才看解釋、比喻和出現關卡；搜尋結果只剩幾個時直接展開 */
      const openAll = !!qq && list.length <= 3;
      box.innerHTML = `<ul class="gl-acc">${list.map(([k, g]) => `
        <li class="gl-item" id="term-${k}" data-cat="${esc(g.cat)}"><details${openAll ? ' open' : ''}>
          <summary><span class="gl-ic">${catIcon(g.cat)}</span><span class="gl-t"><b>${hl(g.term, qq)}</b><small>${hl(g.zh, qq)}</small></span>${knownTag(k)}</summary>
          <div class="gl-body">
            <p>${hl(g.plain, qq)}</p>
            <div class="coach gl-coach">${ART.bust('阿哲', 'calm', 'coach-bust')}<p class="say">${hl(g.analogy, qq)}</p></div>
            <div class="where"><span class="cat">${CATS[g.cat].name}</span>${whereLinks(k)}</div>
          </div></details></li>`).join('')}</ul>`;
    } else {
      box.innerHTML = `<div class="gl-grid">${list.map(([k, g]) => `
        <article class="gl-card" id="term-${k}" data-cat="${esc(g.cat)}">
          <h2>${hl(g.term, qq)}${knownTag(k)}</h2>
          <div class="zh">${hl(g.zh, qq)}</div>
          <p>${hl(g.plain, qq)}</p>
          <p class="ana"><span class="ana-k">比喻</span>${hl(g.analogy, qq)}</p>
          <div class="where"><span class="cat">${catIcon(g.cat)}${CATS[g.cat].name}</span>${whereLinks(k)}</div>
        </article>`).join('')}</div>`;
    }
  }
  function flashTerm(key) {
    const card = document.getElementById('term-' + key);
    if (!card) return;
    $$('.gl-card.target').forEach((c) => c.classList.remove('target'));
    const det = card.querySelector('details'); if (det) det.open = true;
    if (card.matches('.gl-card')) {
      card.classList.add('target');
      const rel = relatedTerms(key, 4);
      if (rel.length && !$('.gl-rel', card)) card.insertAdjacentHTML('beforeend', `<div class="gl-rel"><span>相關術語</span>${rel.map((t) => `<a href="#/glossary/${encodeURIComponent(t)}">${esc(G[t].term)}</a>`).join('')}</div>`);
    }
    requestAnimationFrame(() => { card.scrollIntoView({ block: 'center' }); card.classList.add('flash'); setTimeout(() => card.classList.remove('flash'), 2200); });
  }
  function bindGlossary() {
    const input = $('#gl-q');
    input.addEventListener('input', () => { glState.q = input.value; renderGlossaryResults(); });
    $$('.fchip').forEach((b) => b.onclick = () => { glState.cat = b.dataset.cat; $$('.fchip').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderGlossaryResults(); });
    $$('.view-toggle button').forEach((b) => b.onclick = () => { glState.view = b.dataset.view; $$('.view-toggle button').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderGlossaryResults(); });
    renderGlossaryResults();
  }

  /* ---------- 術語提示卡 ---------- */
  const pop = $('#term-pop');
  let popFor = null, hideT = null;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function showPop(btn) {
    const g = G[btn.dataset.term]; if (!g) return;
    clearTimeout(hideT);
    if (popFor && popFor !== btn) popFor.setAttribute('aria-expanded', 'false');
    popFor = btn; btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', 'term-pop');
    pop.setAttribute('aria-label', `術語：${g.term}`);
    pop.innerHTML = `<div class="tp-h"><strong>${esc(g.term)}</strong><span class="zh">${esc(g.zh)}</span><button type="button" class="tp-x" aria-label="關閉">✕</button></div>
      <p>${esc(g.plain)}</p><p class="ana">${esc(g.analogy)}</p><a href="#/glossary/${btn.dataset.term}">在辭典中查看 →</a>`;
    pop.hidden = false;
    const r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    const left = Math.min(Math.max(12, r.left + r.width / 2 - pw / 2), window.innerWidth - pw - 12);
    let top = r.bottom + 10;
    if (top + ph > window.innerHeight - 12) top = Math.max(12, r.top - ph - 10);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  function hidePop() { pop.hidden = true; if (popFor) popFor.setAttribute('aria-expanded', 'false'); popFor = null; }
  /* 關掉卡片、把焦點還給術語時，不要因為 focusin 又把卡片打開 */
  let popQuiet = false;
  const backTo = (b) => { if (!b) return; popQuiet = true; b.focus(); popQuiet = false; };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.term');
    if (t) { e.preventDefault(); e.stopPropagation(); if (popFor === t && !canHover) hidePop(); else showPop(t); return; }
    if (e.target.closest('.tp-x')) { const b = popFor; hidePop(); backTo(b); return; }
    if (!e.target.closest('#term-pop')) hidePop();
  }, true);
  /* 鍵盤：提示卡開著時，在術語上按 Tab 進到卡片裡；在卡片裡按 Tab 就關掉、回到術語 */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !popFor || pop.hidden) return;
    if (e.target === popFor && !e.shiftKey) { e.preventDefault(); $('a', pop).focus(); }
    else if (pop.contains(e.target)) { e.preventDefault(); const b = popFor; hidePop(); backTo(b); }
  });
  if (canHover) {
    document.addEventListener('mouseover', (e) => { const t = e.target.closest('.term'); if (t) showPop(t); else if (e.target.closest('#term-pop')) clearTimeout(hideT); });
    document.addEventListener('mouseout', (e) => { if (e.target.closest('.term, #term-pop')) { clearTimeout(hideT); hideT = setTimeout(hidePop, 220); } });
  }
  document.addEventListener('focusin', (e) => { const t = e.target.closest('.term'); if (t && !popQuiet && t.matches(':focus-visible')) showPop(t); });
  /* 點擊同一頁的段落連結（hash 沒變）時也能捲動 */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/lesson/"]');
    if (!a || a.getAttribute('href') !== location.hash) return;
    const sec = a.getAttribute('href').split('/')[3];
    if (sec) { e.preventDefault(); showSec(sec); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && popFor) { const b = popFor; hidePop(); backTo(b); } });
  window.addEventListener('scroll', () => { if (popFor && !pop.contains(document.activeElement)) hidePop(); }, { passive: true });

  /* ---------- 路由 ---------- */
  const app = $('#app');
  let current = { page: null, id: null };
  let lastHash = location.hash, firstRoute = true;
  /* 打開不存在的關卡或頁面：回到首頁，並在上方說一聲為什麼（critique 12-13 F11） */
  let lostMsg = null;
  /* 換頁後把焦點放到這一頁的 h1（第一次載入不搶焦點），螢幕閱讀器才知道換頁了 */
  function focusPage() {
    if (firstRoute) { firstRoute = false; return; }
    const h = $('h1', app); if (!h) return;
    h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
  }
  let observers = [];
  function cleanup() {
    observers.forEach((o) => o.disconnect()); observers = []; window.removeEventListener('scroll', onReadScroll);
    if (current.leave) { try { current.leave(); } catch (e) { console.error(e); } current.leave = null; }
  }

  /* 閱讀進度條：一幀最多算一次（rAF），用 transform 縮放，不觸發重排版面（audit 12-14） */
  let readRaf = 0;
  function onReadScroll() {
    if (readRaf) return;
    readRaf = requestAnimationFrame(() => {
      readRaf = 0;
      const bar = $('#readbar'); if (!bar) return;
      const h = document.documentElement, max = h.scrollHeight - h.clientHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, h.scrollTop / max) : 0})`;
    });
  }
  /* 舊段落代號：versus 併進「上課」，recap 改成術語表抽屜 */
  const SEC_ALIAS = { versus: 'core' };
  function showSec(sec, jump = true) {
    sec = SEC_ALIAS[sec] || sec;
    if (sec === 'recap') { openTerms(); if ($('.sec[data-sec]:not([hidden])')) return; sec = 'hook'; }
    const el = document.getElementById('sec-' + sec); if (!el) return;
    $$('.sec[data-sec]').forEach((x) => { x.hidden = x !== el; });
    const wrap = el.closest('.lesson'); if (wrap) wrap.dataset.sec = sec;
    /* 已經完成、也沒有做到一半的紀錄時不記（下次從漫畫開始） */
    if (current.page === 'lesson' && (Store.status(current.id) !== 'done' || Store.atOf(current.id).sec)) Store.setAt(current.id, { sec });
    $$('#flow a').forEach((a) => {
      const on = a.dataset.sec === sec;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
    });
    /* 切到上課／測驗時，直接把那張卡片的上緣對齊到頂端列下方（scroll-margin-top 在 CSS），不用自己再往下捲找 */
    const card = jump && $('.player, .quiz-box', el);
    if (card) card.scrollIntoView({ block: 'start' });
    else {
      const y = el.getBoundingClientRect().top + window.scrollY - 100;
      if (window.scrollY > y) window.scrollTo({ top: Math.max(0, y) });
    }
    onReadScroll();
  }
  function goSec(id, sec) {
    const h = `#/lesson/${encodeURIComponent(id)}/${sec}`;
    if (location.hash === h) showSec(sec); else location.hash = h;
  }
  function openTerms() {
    const d = $('#terms-dlg'); if (!d || d.open) return;
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  /* ---------- 用到才載入 ---------- */
  /* 晚一點才載入的擴充檔會把題型、步驟、內容區塊放進 EXT，這裡併進正在用的清單（同名時擴充的優先，和一開始一樣） */
  function remerge() { Object.assign(BLOCKS, EXT.blocks); Object.assign(STEP_KINDS, EXT.steps); Object.assign(QUIZ, EXT.quiz); }
  /* 這一關要先載入哪幾組：漫畫、靶場（總結畫面），再加上關卡內容和上課步驟裡用到的題型 */
  function lessonGroups(l) {
    const g = new Set(['comics', 'labs']);
    const walk = (v) => {
      if (Array.isArray(v)) { v.forEach(walk); return; }
      if (!v || typeof v !== 'object') return;
      ['type', 'kind'].forEach((k) => { if (typeof v[k] === 'string' && LZ.kinds[v[k]]) g.add(LZ.kinds[v[k]]); });
      Object.values(v).forEach(walk);
    };
    walk(l); walk(STEPS[l.id]);
    return [...g];
  }
  /* 還沒載完就先顯示「載入中」，載完再重跑一次 route；回傳 true 代表這次先不畫頁面 */
  function waitFor(groups) {
    if (lzLoaded(groups)) return false;
    const h = location.hash;
    cleanup();
    current = { page: 'loading', id: null };
    app.innerHTML = '<div class="wrap page-loading" aria-busy="true"><p class="muted">載入中……</p></div>';
    lzLoad(groups).then(() => { remerge(); if (location.hash === h) route(); }, () => { /* boot.js 已經在畫面上顯示說明 */ });
    return true;
  }

  function route() {
    /* 頁面可以提供 guard()：回傳一句話代表離開前要確認（例如模擬考作答中）。按取消就把網址改回來、不換頁 */
    if (current.guard && location.hash !== lastHash) {
      const msg = current.guard();
      if (msg && !window.confirm(msg)) { history.replaceState(null, '', lastHash || '#/'); return; }
    }
    lastHash = location.hash;
    hidePop();
    const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').map(decodeURIComponent);
    const page = parts[0] || 'home';
    document.body.dataset.page = page;
    $$('.main-nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === (page === 'lesson' ? 'home' : page)));

    if (page === 'lesson') {
      const l = lessonById(parts[1]);
      if (!l) { lostMsg = `找不到「${parts[1] || ''}」這一關，先帶你回到地圖。`; location.hash = '#/'; return; }
      const sec = parts[2];
      if (current.page === 'lesson' && sameId(current.id, l.id)) { showSec(sec || 'hook'); return; } // 同頁切換分頁：不重繪，保留上課與測驗狀態
      if (waitFor(lessonGroups(l))) return;
      cleanup();
      app.innerHTML = renderLesson(l);
      document.title = `第 ${l.no} 關：${l.title}｜資安新手村`;
      current = { page: 'lesson', id: l.id };
      Player(l, $('#player'));
      Quiz(l, $('#quiz-box'));
      refreshStatus(l.id);
      const dlg = $('#terms-dlg');
      $('#terms-btn').addEventListener('click', openTerms);
      $$('[data-open-terms]').forEach((b) => b.addEventListener('click', openTerms));
      $('#terms-x').addEventListener('click', () => (dlg.close ? dlg.close() : dlg.removeAttribute('open')));
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      window.addEventListener('scroll', onReadScroll, { passive: true });
      window.scrollTo(0, 0);
      /* 網址沒指定哪一部分：打開上次停的地方，並把網址補上，重新整理也會停在同一處 */
      const last = !sec && Store.atOf(l.id).sec;
      if (last && last !== 'hook' && $('#sec-' + last)) { history.replaceState(null, '', `#/lesson/${encodeURIComponent(l.id)}/${last}`); lastHash = location.hash; }
      showSec(sec || last || 'hook', !sec && !!last && last !== 'hook');
      focusPage();
      return;
    }

    /* 辭典內換術語（#/glossary/<key>）：不重畫整頁，只換右邊的詳細內容；窄螢幕捲到那張卡片 */
    if (page === 'glossary' && current.page === 'glossary' && $('#gl-results') && (!parts[1] || G[parts[1]])) {
      const key = parts[1];
      glState.miss = null; const miss = $('.gl-miss'); if (miss) miss.remove();
      if (key && G[key]) { if (glSplit()) glSelect(key, true); else flashTerm(key); }
      return;
    }
    cleanup();
    current = { page, id: null };
    /* 擴充頁面：SECNOVICE.pages[名稱] = { title, nav, render(parts, H), bind(parts, H), leave(H) }，網址是 #/名稱/...
     leave 在離開這一頁時呼叫，用來停掉計時器之類的東西 */
    if (!EXT.pages[page] && LZ.pages[page] && waitFor(LZ.pages[page].groups)) return;
    const P = EXT.pages[page];
    if (P && page !== 'home' && page !== 'glossary') {
      current.leave = P.leave ? () => P.leave(H) : null;
      current.guard = P.guard ? () => P.guard(H) : null;
      app.innerHTML = P.render(parts.slice(1), H);
      document.title = `${P.title || page}｜資安新手村`;
      if (P.bind) P.bind(parts.slice(1), H);
      window.scrollTo(0, 0);
      focusPage();
      return;
    }
    if (page === 'glossary') {
      const key = parts[1];
      /* 從別的頁面進來：清掉上次的搜尋和分類，免得結果和網址對不上 */
      glState.q = ''; glState.cat = 'all'; glState.miss = key && !G[key] ? key : null;
      if (key && G[key]) glState.sel = key; else if (key) glState.sel = null;  /* 找不到的術語：不要留著上一個（F11） */
      app.innerHTML = renderGlossaryShell();
      document.title = '資安名詞辭典｜資安新手村';
      bindGlossary();
      window.scrollTo(0, 0);
      if (key && G[key] && !glSplit()) flashTerm(key);
      focusPage();
      return;
    }
    if (page !== 'home') { lostMsg = '找不到這個頁面，先帶你回到地圖。'; history.replaceState(null, '', '#/'); lastHash = location.hash; document.body.dataset.page = 'home'; $$('.main-nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === 'home')); }
    app.innerHTML = renderHome();
    if (lostMsg) { app.insertAdjacentHTML('afterbegin', `<div class="wrap"><p class="lost-note" role="status">${esc(lostMsg)}</p></div>`); lostMsg = null; }
    document.title = '資安新手村 SecNovice｜從零看懂資安';
    bindHome();
    window.scrollTo(0, 0);
    focusPage();
  }

  /* ---------- 重設進度（兩段式確認） ---------- */
  const resetBtn = $('#reset-btn');
  resetBtn.addEventListener('click', () => {
    if (resetBtn.dataset.confirm) {
      /* 清掉所有 secnovice: 開頭的紀錄（主進度、模擬考，以及之後擴充存的資料） */
      try { Object.keys(localStorage).filter((k) => k.startsWith('secnovice:')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* 無痕模式等情況 */ }
      Store.reset(); updateXP(); cleanup(); current = { page: null, id: null }; route();
      resetBtn.textContent = '重設進度'; resetBtn.classList.remove('danger'); delete resetBtn.dataset.confirm;
      toast('進度已清除，可以從頭再來一次');
    } else {
      resetBtn.dataset.confirm = '1'; resetBtn.textContent = '確定要清除全部進度？再按一次'; resetBtn.classList.add('danger');
      setTimeout(() => { delete resetBtn.dataset.confirm; resetBtn.textContent = '重設進度'; resetBtn.classList.remove('danger'); }, 4000);
    }
  });

  /* 擴充頁面若有 nav，就在主選單加一個連結 */
  Object.entries(Object.assign({}, LZ.pages, EXT.pages)).forEach(([k, P]) => {
    if (P.nav) $('.main-nav').insertAdjacentHTML('beforeend', `<a href="#/${k}" data-nav="${esc(k)}">${esc(P.nav)}</a>`);
  });
  /* 主選單圖示（只有手機底部分頁列會顯示）：地圖、書、考卷、靶 */
  const NAV_ICON = {
    home: '<path d="M3 6.2 9 3.8l6 2.4 6-2.4v14l-6 2.4-6-2.4-6 2.4z"/><path d="M9 3.8v14M15 6.2v14"/>',
    glossary: '<path d="M5 5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0-2 2z"/><path d="M5 20a2 2 0 0 0 2 2h12v-4"/><path d="M9 7.5h6M9 11h4"/>',
    exam: '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="m8 9 1.6 1.6L12.8 7.4M8 15.5l1.6 1.6 3.2-3.2M15 9.5h1.5M15 16h1.5"/>',
    labs: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>'
  };
  $$('.main-nav a').forEach((a) => { const d = NAV_ICON[a.dataset.nav]; if (d) a.insertAdjacentHTML('afterbegin', `<svg class="nv-i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`); });

  validate();
  Store.load();
  updateXP();
  window.addEventListener('hashchange', route);
  route();
  /* 第一個畫面載完後，趁空檔把其他頁面要用的檔案先載好（不和首頁的地圖、頭像搶頻寬） */
  const prefetch = () => setTimeout(() => lzLoad(LZ.groups).then(remerge, () => {}), 1500);
  if (document.readyState === 'complete') prefetch(); else window.addEventListener('load', prefetch, { once: true });
})();
