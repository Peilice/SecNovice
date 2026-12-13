/* 首頁的世界地圖：把所有路線排成一張可以點的地圖，右邊是同步的路線索引（取代原本的路線分頁）
 * - 島的位置：js/data/modules.js 每條路線的 map: [左, 上]（百分比，島的左上角）；沒填就自動往右排
 * - 每個階段（tier）會畫成一塊陸地，範圍依那個階段的島自動算
 * - 觀念關聯線：下面的 LINKS
 * - 兩種模式：
 *   拼貼模式：用每條路線的封面卡片拼成地圖（PANO 是 null，或有路線沒填 pin 時）
 *   全景模式：PANO 指定一張全景底圖，每條路線用 modules.js 的 pin: [x, y]（地標中心點，百分比）放標籤；
 *             還沒去過的地方蓋一層霧（程式疊，不用另外畫圖）
 * app.js 首頁呼叫 SECNOVICE.worldMap.html(H, opts) 產生 HTML，畫好後呼叫 SECNOVICE.worldMap.bind(H)
 */
(function () {
  'use strict';
  const SN = window.SECNOVICE = window.SECNOVICE || {};

  const W = 17, H_ = 15; /* 拼貼模式：島的寬、高（%）；封面是 960×390，地圖比例 1000:460 */
  /* 全景底圖：{ src, w, h }；設成 null 就用拼貼模式。構圖紀錄見 gemini-art/panorama-plan.md */
  const PANO = { src: 'img/map/world.webp', w: 1376, h: 768 }; /* gemini-art/panorama/PANO-2.png */
  /* 00 熱身（詐騙信找破綻）：地標放在小路上的山貓旁邊；點了呼叫 H.openWarmup()（app.js 的彈窗）
     還沒上過課也還沒熱身＝「第一次來」：每個地方都有霧，小安站在熱身這裡；熱身完新手草原的霧才散開 */
  const WARM = { pin: [26.6, 53.5] };

  /* 路線之間的觀念關聯：[路線 id, 路線 id, 一句話說明] */
  const LINKS = [
    [1, 'net', '在草原學 IP 和 port，到封包河流直接看線上跑的封包'],
    [1, 'linux', '第一季認識 Linux，地下機房換你自己下指令'],
    [3, 'soc', '競技場學會讀 Log，監控塔每天要面對上百筆告警'],
    ['linux', 'soc', '告警響了之後，下一步就是上主機查帳號和行程'],
    [2, 'auth', '密碼的加密與雜湊，接到多因素驗證和存取控制'],
    [2, 'law', 'CIA 和防禦設備，最後要落實成資產盤點與 ISMS']
  ];
  const st = { sel: null, tab: 'routes' };

  const same = (a, b) => String(a) === String(b);
  const no2 = (i) => String(i + 1).padStart(2, '0');
  const FALLBACK = '<svg viewBox="0 0 320 130" aria-hidden="true"><rect width="320" height="130" fill="#FBF1DE"/><path d="M0 108 Q80 92 160 104 T320 100 V130 H0 Z" fill="#E8C49A"/><path d="M150 104 V36" stroke="#22223B" stroke-width="3"/><path d="M152 38 h40 l-9 12 l9 12 h-40 z" fill="#F26B3A" stroke="#22223B" stroke-width="3"/></svg>';

  function data(H) {
    const mods = H.modules.slice().sort((a, b) => (a.order || 0) - (b.order || 0))
      .filter((m) => H.lessons.some((l) => same(l.module, m.id)) || m.soon);
    const next = H.lessons.find((l) => H.Store.status(l.id) !== 'done');
    return mods.map((m, i) => {
      const ls = H.lessons.filter((l) => same(l.module, m.id));
      const d = ls.filter((l) => H.Store.status(l.id) === 'done').length;
      const pos = m.map || [Math.min(2 + i * 9.5, 100 - W - 2), i % 2 ? 16 : 58];
      return { m, i, ls, d, pos, c: [pos[0] + W / 2, pos[1] + H_ / 2],
        touched: ls.some((l) => H.Store.status(l.id) !== 'new'),
        here: !!next && same(next.module, m.id), all: ls.length > 0 && d === ls.length, soon: !ls.length };
    });
  }
  const panoOn = (rows) => !!PANO && rows.every((r) => r.m.pin);
  const firstTime = (H) => !opts.started && !H.Store.data.warm;

  function warmSpot(H) {
    const [x, y] = WARM.pin, ft = firstTime(H), done = !!H.Store.data.warm;
    return `<button type="button" class="mp-spot warm ${ft ? 'here' : ''} ${done ? 'done' : ''}" data-warm style="left:${x}%;top:${y}%"
        aria-label="00 熱身：找出詐騙信的破綻${done ? '，已完成' : ''}">
      <span class="mp-hit" aria-hidden="true"></span>
      <span class="mp-tag"><i>00</i>熱身<small>${done ? '✓' : '1 分鐘'}</small></span>
      ${ft ? `<span class="mp-me" aria-hidden="true">${H.ART.bust('小安', 'happy')}</span>` : ''}
    </button>`;
  }

  /* 全景模式的地標：標籤＋點擊範圍（地標本身畫在底圖上） */
  function spot(r, H, fog) {
    const [x, y] = r.m.pin;
    const cls = ['mp-spot', r.all && 'done', r.here && 'here', r.soon && 'soon', fog && 'fog', same(r.m.id, st.sel) && 'sel'].filter(Boolean).join(' ');
    return `${fog ? `<span class="mp-fog" style="left:${x}%;top:${y}%" aria-hidden="true"></span>` : ''}
    <button type="button" class="${cls}" data-mod="${r.m.id}" style="left:${x}%;top:${y}%"
        aria-label="${H.esc(r.m.area)}：${H.esc(r.m.name)}，${r.soon ? '籌備中' : `完成 ${r.d} / ${r.ls.length}`}${r.here ? '，目前上到這裡' : ''}">
      <span class="mp-hit" aria-hidden="true"></span>
      <span class="mp-tag"><i>${no2(r.i)}</i>${H.esc(r.m.area)}<small>${r.soon ? '籌備中' : `${r.d}/${r.ls.length}`}</small></span>
      ${r.all ? '<span class="mp-flag" aria-hidden="true">✓</span>' : ''}
      ${r.here ? `<span class="mp-me" aria-hidden="true">${H.ART.bust('小安', 'happy')}</span>` : ''}
    </button>`;
  }

  function isle(r, H) {
    const [x, y] = r.pos;
    const cls = ['mp-isle', r.all && 'done', r.here && 'here', r.soon && 'soon', same(r.m.id, st.sel) && 'sel', r.i % 2 ? 'tilt-r' : 'tilt-l'].filter(Boolean).join(' ');
    return `<button type="button" class="${cls}" data-mod="${r.m.id}" style="left:${x}%;top:${y}%;width:${W}%"
        aria-label="${H.esc(r.m.area)}：${H.esc(r.m.name)}，${r.soon ? '籌備中' : `完成 ${r.d} / ${r.ls.length}`}${r.here ? '，目前上到這裡' : ''}">
      <span class="mp-pic">${r.m.img ? `<img src="${r.m.img}" alt="" width="960" height="390" decoding="async">` : (r.m.cover || FALLBACK)}</span>
      <span class="mp-tag"><i>${no2(r.i)}</i>${H.esc(r.m.area)}<small>${r.soon ? '籌備中' : `${r.d}/${r.ls.length}`}</small></span>
      ${r.all ? '<span class="mp-flag" aria-hidden="true">✓</span>' : ''}
      ${r.here ? `<span class="mp-me" aria-hidden="true">${H.ART.bust('小安', 'happy')}</span>` : ''}
    </button>`;
  }

  /* 陸地（每個階段一塊）、階段之間的河、故事路線、關聯線 */
  function svg(rows, pano) {
    if (pano) return `<svg class="mp-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${linkPaths(rows)}</svg>`;
    const tiers = [...new Set(rows.map((r) => r.m.tier || ''))];
    const lands = tiers.map((t, k) => {
      const xs = rows.filter((r) => (r.m.tier || '') === t).map((r) => r.pos[0]);
      const a = Math.max(1, Math.min(...xs) - 1), b = Math.min(99, Math.max(...xs) + W + 2), m = (a + b) / 2;
      return `<path class="mp-land t${k % 3}" d="M${a} 8 Q${m} 1 ${b} 7 Q${b + 1.5} 50 ${b} 93 Q${m} 99 ${a} 93 Q${a - 1.5} 50 ${a} 8Z"/>`;
    }).join('');
    const rivers = tiers.slice(1).map((t) => {
      const x = Math.min(...rows.filter((r) => (r.m.tier || '') === t).map((r) => r.pos[0])) - 3;
      return `<path class="mp-river" d="M${x} 0 Q${x - 1.5} 25 ${x + 0.5} 50 Q${x + 2} 75 ${x} 100"/>`;
    }).join('');
    const road = rows.slice(1).map((r, k) => {
      const a = rows[k].c, b = r.c;
      return `<line class="mp-road ${rows[k].all ? 'walked' : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
    }).join('');
    return `<svg class="mp-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lands}${rivers}${road}${linkPaths(rows)}</svg>`;
  }
  function linkPaths(rows) {
    return LINKS.map(([p, q], k) => {
      const A = rows.find((r) => same(r.m.id, p)), B = rows.find((r) => same(r.m.id, q));
      if (!A || !B) return '';
      const a = A.c, b = B.c, mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 9 - (k % 3) * 3;
      return `<path class="mp-link" data-link="${k}" d="M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}"/>`;
    }).join('');
  }

  function seasons(rows) {
    const tiers = [...new Set(rows.map((r) => r.m.tier || ''))];
    if (tiers.length < 2) return '';
    return tiers.map((t, k) => {
      const x = Math.min(...rows.filter((r) => (r.m.tier || '') === t).map((r) => (r.pano ? r.m.pin[0] - 9 : r.pos[0])));
      return `<span class="mp-season" style="left:${x}%">${['第一季', '第二季', '第三季', '第四季'][k] || ''}．${t}</span>`;
    }).join('');
  }

  function indexView(rows, H, o) {
    const total = rows.reduce((s, r) => s + r.ls.length, 0), done = rows.reduce((s, r) => s + r.d, 0);
    const next = H.lessons.find((l) => H.Store.status(l.id) !== 'done');
    const nr = next && rows.find((r) => same(r.m.id, next.module));
    /* 依進度說明：故事照順序走，霧會跟著散開（其他地方點得進去，但不鼓勵跳著上） */
    const ft = firstTime(H);
    /* 第一次來：熱身按鈕本身已經寫了要做什麼，不再重複一行（critique 12-13 F1：右欄讓給路線清單） */
    const sub = ft ? ''
      : !next ? `${total} 關全部完成！每個地方都可以回去複習。`
      : !o.started ? `熱身完成！故事從 01 ${H.esc(rows[0].m.area)}開始，一關一關往下走，霧會一路散開。`
      : `已完成 ${done} / ${total} 關．目前在 ${no2(nr.i)} ${H.esc(nr.m.area)}<br>照故事順序往下走，霧會一路散開。`;
    /* 「接著上」：右欄最上方，首頁唯一用主色橘的地方 */
    /* 第一次來：主按鈕是熱身，下面給不想熱身的人一條直接上第 1 關的路 */
    const cta = ft ? `<button type="button" class="mp-next" data-warm><small>先熱身 1 分鐘</small>00 熱身：找出詐騙信的破綻</button><a class="mp-skip" href="#/lesson/${encodeURIComponent(H.lessons[0].id)}">跳過熱身，直接從第 ${H.lessons[0].no} 關開始</a>`
      : next ? `<a class="mp-next" href="#/lesson/${encodeURIComponent(next.id)}"><small>${o.started ? '接著上' : '故事從這裡開始'}．第 ${next.no} 關</small>${H.esc(next.title)}</a>`
      : '<a class="mp-next" href="#/exam"><small>全部完成</small>到模擬考檢查一次</a>';
    /* 給第一次來的人（也給看作品集的人）：一句話說清楚這是什麼、規模多大 */
    const nQ = H.lessons.reduce((s, l) => s + (l.quiz || []).length, 0) + (window.EXAM_BANK || []).length;
    /* 回訪者（上過課）：介紹句收起來（標題留給螢幕閱讀器），讓「接著上」黏在右欄上方、清單多露幾條（F1、F3） */
    const back = o.started && !ft;
    return `<div class="mp-head${back ? ' back' : ''}">${cta}
      <h2 class="mp-h${back ? ' sr' : ''}" id="routes-h">一關一關，把資安連起來。</h2>
      ${back ? '' : `<p class="mp-pitch">給零基礎的資安漫畫課：每關先看漫畫、再互動上課、最後測驗。<span>${H.lessons.length} 關．${Object.keys(H.G).length} 個術語．${nQ} 題模擬考</span></p>`}
      ${sub ? `<p class="mp-sub">${sub}</p>` : ''}</div>
      <div class="mp-body"><div class="mp-tabs" role="tablist" aria-label="索引">
        <button type="button" role="tab" data-tab="routes" aria-selected="${st.tab === 'routes'}">路線</button>
        <button type="button" role="tab" data-tab="links" aria-selected="${st.tab === 'links'}">路線之間的關係</button>
      </div>
      ${st.tab === 'routes' ? `<ol class="mp-list">${rows.map((r) => `
        <li><button type="button" data-mod="${r.m.id}" class="${r.here && o.started ? 'here' : ''} ${r.all ? 'done' : ''}">
          <i>${no2(r.i)}</i><span>${H.esc(r.m.area)}<small>${H.esc(r.m.tier ? r.m.tier + '．' : '')}${H.esc(r.m.sub || '')}</small></span>
          <em>${r.soon ? '籌備中' : `${r.d}/${r.ls.length}`}</em></button></li>`).join('')}</ol>`
      : `<p class="mp-sub small">前面學的觀念，後面會再用到。地圖上的橘色弧線連著相關的兩個地方。</p><ul class="mp-list links">${LINKS.map(([p, q, why], k) => {
          const a = rows.find((r) => same(r.m.id, p)), b = rows.find((r) => same(r.m.id, q));
          return a && b ? `<li><button type="button" data-link="${k}"><span>${H.esc(a.m.area)} ⇄ ${H.esc(b.m.area)}<small>${H.esc(why)}</small></span></button></li>` : '';
        }).join('')}</ul>`}</div>`;
  }

  function detailView(r, rows, H) {
    const next = r.ls.find((l) => H.Store.status(l.id) !== 'done') || r.ls[0];
    const rel = LINKS.filter(([p, q]) => same(p, r.m.id) || same(q, r.m.id))
      .map(([p, q]) => rows.find((x) => same(x.m.id, same(p, r.m.id) ? q : p))).filter(Boolean);
    return `<button type="button" class="mp-back" data-back>← 全部路線</button>
      <div class="mp-dcover">${r.m.img ? `<img src="${r.m.img}" alt="" width="960" height="390">` : (r.m.cover || FALLBACK)}</div>
      <h3 class="mp-h2" tabindex="-1"><span class="mp-no">${no2(r.i)}</span>${H.esc(r.m.area)}</h3>
      <p class="mp-sub">${r.m.tier ? H.esc(r.m.tier) + '．' : ''}${H.esc(r.m.name)}．${H.esc(r.m.sub || '')}</p>
      ${r.soon ? '<p class="mp-sub">這條路線還在準備中，先把前面的關卡練熟吧。</p>' : `
      <div class="mp-bar" aria-hidden="true"><i style="width:${Math.round(r.d / r.ls.length * 100)}%"></i></div>
      <p class="mp-sub small">約 ${r.ls.reduce((s, l) => s + (l.minutes || 0), 0)} 分鐘．已完成 ${r.d} / ${r.ls.length}</p>
      <ol class="mp-lessons">${r.ls.map((l) => {
        const s = H.Store.status(l.id), here = same(l.id, next.id) && !r.all && r.d > 0;
        return `<li><a class="${s} ${here ? 'here' : ''}" href="#/lesson/${encodeURIComponent(l.id)}"><span class="dot" aria-hidden="true">${s === 'done' ? '✓' : l.no}</span><span>${H.esc(l.title)}<small>${H.esc(l.teaser || '')}</small></span><span class="sr">（第 ${l.no} 關${s === 'done' ? '，已完成' : ''}）</span></a></li>`;
      }).join('')}</ol>
      <a class="btn primary block" href="#/lesson/${encodeURIComponent(next.id)}">${r.all ? '回去複習' : r.d ? `繼續第 ${next.no} 關` : `從第 ${next.no} 關開始`}</a>`}
      ${rel.length ? `<p class="mp-relh">相關的地方</p><div class="mp-rel">${rel.map((x) => `<button type="button" data-mod="${x.m.id}">${H.esc(x.m.area)}</button>`).join('')}</div>` : ''}`;
  }

  let opts = {}, lastH = null;
  function draw(H) {
    lastH = H;
    const map = H.$('#mp-map'), panel = H.$('#mp-panel'); if (!map) return;
    const rows = data(H), pano = panoOn(rows);
    map.classList.toggle('show-links', st.tab === 'links');
    map.classList.toggle('pano', pano);
    if (pano) {
      /* 霧：還沒碰過、也不是目前位置的路線（第一次來的人只看得到第一條） */
      const hereI = rows.findIndex((r) => r.here), ft = firstTime(H);
      rows.forEach((r) => { r.pano = true; r.c = r.m.pin; if (ft) r.here = false; });
      map.style.aspectRatio = `${PANO.w} / ${PANO.h}`;
      map.innerHTML = `<img class="mp-bg" src="${PANO.src}" alt="" width="${PANO.w}" height="${PANO.h}" fetchpriority="high">${svg(rows, true)}${seasons(rows)}
        ${rows.map((r) => spot(r, H, ft || (!r.all && !r.touched && !r.here && (hereI < 0 ? r.i > 0 : r.i > hereI)))).join('')}${warmSpot(H)}`;
    } else {
      map.style.aspectRatio = '';
      map.innerHTML = `${svg(rows)}${seasons(rows)}${rows.map((r) => isle(r, H)).join('')}`;
    }
    const sel = rows.find((r) => same(r.m.id, st.sel));
    panel.innerHTML = sel ? detailView(sel, rows, H) : indexView(rows, H, opts);
    /* 面板在框裡捲動時，底部提示「還有幾條路線」（#14：清單後半段不容易發現） */
    panel.insertAdjacentHTML('beforeend', '<div class="mp-fade" hidden><button type="button" class="mp-down" data-down></button></div>');
    if (sel) { panel.scrollTop = 0; fade(); return; }
    const here = H.$('.mp-list .here', panel);
    if (here && panel.scrollHeight > panel.clientHeight) {
      const pr = panel.getBoundingClientRect(), hr = here.getBoundingClientRect();
      /* 只把目前路線捲進清單可見範圍；上方黏住的「接著上」不會被捲走（F1） */
      if (hr.bottom > pr.bottom - 56) panel.scrollTop += hr.bottom - pr.bottom + 56 + hr.height;
    }
    fade();
  }
  function fade() {
    const panel = document.getElementById('mp-panel'), f = panel && panel.querySelector('.mp-fade'); if (!f) return;
    const rest = panel.scrollHeight - panel.clientHeight - panel.scrollTop;
    f.hidden = rest < 24;
    if (f.hidden) return;
    const edge = panel.getBoundingClientRect().bottom - 56;
    const n = [...panel.querySelectorAll('.mp-list:not(.links) > li')].filter((li) => { const r = li.getBoundingClientRect(); return r.top + r.height / 2 > edge; }).length;  /* 一半以上被蓋住才算「還有」（F6） */
    f.firstChild.textContent = n ? `還有 ${n} 條路線 ↓` : '往下還有內容 ↓';
  }

  SN.worldMap = {
    /* opts.started：使用者有沒有上過課（決定顯示「已完成」與「上到這裡」） */
    html(H, o = {}) {
      opts = o; st.sel = null;
      return `<section class="map-sec" aria-labelledby="routes-h">
        <div class="mp-stage"><div class="mp-scroll"><div class="mp-map" id="mp-map"></div></div>
          <button type="button" class="mp-more" tabindex="-1" aria-hidden="true">往右滑，看第二季 →</button>
          <p class="mp-note">${firstTime(H) ? '地圖上還沒去過的地方被霧蓋住了，上完課霧就會散開。' : ''}<span class="mn-wide">點地圖上的地方或路線清單，看每條路線有哪些關卡。</span><span class="mn-narrow">地圖可以左右滑，點地方看關卡；路線清單在地圖下面。</span></p></div>
        <div class="mp-panel" id="mp-panel" role="region" aria-label="路線索引"></div>
      </section>`;
    },
    bind(H) {
      const root = H.$('.map-sec'); if (!root) return;
      const panel = H.$('#mp-panel');
      const hi = (id, on) => H.$$(`.mp-isle[data-mod="${id}"]`, root).forEach((b) => b.classList.toggle('hot', on));
      const hiLink = (k, on) => {
        H.$$(`.mp-link[data-link="${k}"]`, root).forEach((p) => p.classList.toggle('hot', on));
        const [p, q] = LINKS[k] || []; hi(p, on); hi(q, on);
      };
      root.addEventListener('click', (e) => {
        const t = e.target.closest('button'); if (!t) return;
        if ('warm' in t.dataset) { if (H.openWarmup) H.openWarmup(); return; }
        if ('down' in t.dataset) { panel.scrollBy({ top: panel.clientHeight * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
        if (t.dataset.tab) { st.tab = t.dataset.tab; draw(H); return; }
        /* 換內容時不用 aria-live 整塊重念（F20），改成把焦點移到新內容的標題／剛才那條路線 */
        if ('back' in t.dataset) { const was = st.sel; st.sel = null; draw(H); const b = H.$(`.mp-list [data-mod="${was}"]`, panel); if (b) b.focus({ preventScroll: true }); return; }
        if (t.dataset.mod) {
          st.sel = t.dataset.mod; draw(H);
          const h2 = H.$('.mp-h2', panel); if (h2) h2.focus({ preventScroll: true });
          if (panel.getBoundingClientRect().top > innerHeight - 120 || panel.getBoundingClientRect().bottom < 0) panel.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
      });
      /* 手機：地圖比畫面寬時，右邊提示還有第二季；滑到底就收起來 */
      const sc = H.$('.mp-scroll', root), stg = H.$('.mp-stage', root), more = H.$('.mp-more', root);
      /* 說明文字「地圖可以左右滑」只在地圖真的能左右捲時出現（critique 12-13 F14：820～1023 觸控地圖放得下，不能捲） */
      const edge = () => { stg.classList.toggle('more', sc.scrollWidth - sc.clientWidth - sc.scrollLeft > 40); root.classList.toggle('mp-scrolls', sc.scrollWidth > sc.clientWidth + 4); };
      sc.addEventListener('scroll', edge, { passive: true });
      new ResizeObserver(edge).observe(sc);
      panel.addEventListener('scroll', fade, { passive: true });
      new ResizeObserver(fade).observe(panel);
      more.addEventListener('click', () => sc.scrollBy({ left: sc.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
      root.addEventListener('mouseover', (e) => {
        const m = e.target.closest('.mp-list [data-mod]'); if (m) hi(m.dataset.mod, true);
        const l = e.target.closest('[data-link]'); if (l) hiLink(l.dataset.link, true);
      });
      root.addEventListener('mouseout', (e) => {
        const m = e.target.closest('.mp-list [data-mod]'); if (m) hi(m.dataset.mod, false);
        const l = e.target.closest('[data-link]'); if (l) hiLink(l.dataset.link, false);
      });
      draw(H);
    },
    /* 熱身彈窗關掉後重畫（霧、面板文字會跟著變） */
    redraw() { if (lastH) draw(lastH); }
  };
})();
