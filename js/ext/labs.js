/* 靶場導引頁面（#/labs）＋內容區塊 labs（延伸練習）
 * 資料在 js/data/labs.js 的 window.LABS。
 * 上完課的總結畫面會自動列出 LABS 裡 after 包含這一關的平台（不用改關卡檔）。
 * 也可以手動放內容區塊：{ type: 'labs', ids: ['bandit', ...] }。
 */
(function () {
  'use strict';
  const SN = window.SECNOVICE = window.SECNOVICE || {};
  ['blocks', 'pages'].forEach((k) => { SN[k] = SN[k] || {}; });
  const all = () => window.LABS || [];
  const st = { tag: 'all' };

  /* 平台名稱旁的小標籤：費用、要不要註冊（從 cost／signup 的文字判斷） */
  const badges = (x, H) => {
    const free = /^免費/.test(x.cost || '') ? '免費' : '部分免費';
    const sign = /不用註冊/.test(x.signup || '') ? '不用註冊' : '要註冊';
    return `<span class="lab-tags"><span class="lab-tag ${free === '免費' ? 'free' : ''}">${free}</span><span class="lab-tag">${sign}</span></span>`;
  };
  function card(x, H, compact) {
    const after = (x.after || []).map((id) => { const l = H.lessonById(id); return l ? `<a href="#/lesson/${encodeURIComponent(id)}/core">第 ${l.no} 關</a>` : ''; }).filter(Boolean);
    return `<article class="lab${compact ? ' compact' : ''}">
      <h3><a href="${H.esc(x.url)}" target="_blank" rel="noopener noreferrer">${H.esc(x.name)}<span class="ext" aria-label="（另開新視窗）"> ↗</span></a></h3>
      ${compact ? '' : badges(x, H)}
      <p class="lab-what">${H.md(x.what)}</p>
      <ul class="lab-meta">
        <li><span>費用</span>${H.esc(x.cost)}</li><li><span>註冊</span>${H.esc(x.signup)}</li><li><span>時間</span>${H.esc(x.time)}</li>
        ${compact ? '' : `<li><span>準備</span>${H.esc(x.need)}</li>`}
      </ul>
      ${compact ? '' : `<p class="lab-tip"><span class="lab-k">怎麼開始</span>${H.md(x.tip)}</p>`}
      ${after.length && !compact ? `<p class="lab-after">建議先上完：${after.join('、')}</p>` : ''}
    </article>`;
  }

  /* ---------- 內容區塊：延伸練習 ---------- */
  SN.blocks.labs = (b, title, H) => {
    const list = all().filter((x) => (b.ids || []).includes(x.id));
    if (!list.length) return '';
    return `<div class="blk labs-blk">${title || '<div class="blk-title">延伸練習</div>'}
      <p class="muted small">這些平台是專門做來給人練習的，免費或有免費方案。更多請看<a href="#/labs">靶場導引</a>。</p>
      <div class="lab-grid">${list.map((x) => card(x, H, true)).join('')}</div></div>`;
  };

  /* ---------- 上完課的總結畫面：自動列出 after 包含這一關的靶場（app.js 的 EXT.doneExtras 掛勾） ---------- */
  (SN.doneExtras = SN.doneExtras || []).push((l, H) => {
    const ids = all().filter((x) => (x.after || []).map(String).includes(String(l.id))).map((x) => x.id);
    /* 收在折疊區裡：上完課的主角是「去測驗」，靶場是給想多做一點的人 */
    return ids.length ? `<details class="labs-more"><summary>想動手試試看？這一關有 ${ids.length} 個練習平台</summary>${SN.blocks.labs({ ids }, ' ', H)}</details>` : '';
  });

  /* ---------- 頁面 ---------- */
  function render(parts, H) {
    return `<div class="wrap labs"><header class="gl-head">
      <h1>靶場導引</h1>
      <p class="muted">上完課，想找真的環境動手練？下面這些平台都是<strong>專門做來給人攻擊、練習</strong>的，合法又免費（部分有付費方案）。</p>
    </header>
    <div class="blk tip labs-warn"><p><span class="lab-k warn">注意</span><strong>只在這些練習平台上練。</strong>沒有取得授權就掃描、入侵別人的網站或電腦，即使只是「試試看」，也可能觸犯刑法的妨害電腦使用罪。</p></div>
    <div id="labs-body"></div>
    <p class="muted small labs-checked">網址最後確認：${H.esc(window.LABS_CHECKED || '')}。外部網站可能改版，如果連結失效，用平台名稱搜尋就找得到。</p></div>`;
  }
  function bind(parts, H) {
    const body = H.$('#labs-body');
    /* 依進度推薦：上過（至少上完課）的關卡對到的平台，對到越多關越前面，最多 3 個 */
    const recs = all().map((x) => ({ x, ls: (x.after || []).map((id) => H.lessonById(id)).filter((l) => l && H.Store.status(l.id) !== 'new') }))
      .filter((r) => r.ls.length).sort((a, b) => b.ls.length - a.ls.length).slice(0, 3);
    const rec = recs.length ? `<section class="labs-rec" aria-labelledby="labs-rec-h">
        <h2 class="labs-rec-h" id="labs-rec-h">依你上過的關卡，建議先試</h2>
        <ul>${recs.map(({ x, ls }) => `<li><a href="${H.esc(x.url)}" target="_blank" rel="noopener noreferrer">${H.esc(x.name)}<span class="ext" aria-label="（另開新視窗）"> ↗</span></a>
          <small>因為你上過${ls.map((l) => `第 ${l.no} 關`).join('、')}．${H.esc(x.cost)}．${H.esc(x.signup)}</small></li>`).join('')}</ul>
      </section>` : '';
    const draw = () => {
      const tags = [...new Set(all().flatMap((x) => x.tags || []))];
      const list = st.tag === 'all' ? all() : all().filter((x) => (x.tags || []).includes(st.tag));
      body.innerHTML = `${rec}<div class="filter-row" role="group" aria-label="依主題篩選">
          <button type="button" class="fchip" data-tag="all" aria-pressed="${st.tag === 'all'}">全部<span class="n">${all().length}</span></button>
          ${tags.map((t) => `<button type="button" class="fchip" data-tag="${H.esc(t)}" aria-pressed="${st.tag === t}">${H.esc(t)}<span class="n">${all().filter((x) => (x.tags || []).includes(t)).length}</span></button>`).join('')}
        </div>
        <h2 class="sr">${st.tag === 'all' ? '全部平台' : `主題：${H.esc(st.tag)}`}</h2>
        <div class="lab-grid">${list.map((x) => card(x, H, false)).join('')}</div>`;
      H.$$('[data-tag]', body).forEach((b) => b.onclick = () => { st.tag = b.dataset.tag; draw(); });
    };
    draw();
  }
  SN.pages.labs = { title: '靶場導引', nav: '靶場', render, bind };
})();
