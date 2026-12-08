/* 封包檢視器（E2）：上方封包清單、點一筆就在下方展開各層欄位（像簡化版的 Wireshark）
 * 封包資料放在 js/data/packets.js 的 window.CAPTURES。
 *
 * 上課步驟 packets：{ kind: 'packets', cap, say, tasks: [任務], good }
 *   任務：{ goal, open: 第幾筆 }                 打開那一筆就算完成
 *         { goal, field: '欄位鍵', pkt: 第幾筆 }  在那一筆點到那個欄位（pkt 省略代表任何一筆都可以）
 *         { goal, ..., note: '完成後的說明' }
 * 測驗題型 pkt：
 *   找碴模式：{ type: 'pkt', cap, q, bad: [第幾筆...], why: { 第幾筆: '說明' }, explain }   勾選有問題的封包後送出
 *   欄位模式：{ type: 'pkt', cap, q, field: '欄位鍵', pkt: 第幾筆, why, explain }        點出指定的欄位後送出
 * 內容區塊 packets：{ type: 'packets', cap, open: 第幾筆 }  只能看的封包清單
 * 「第幾筆」從 1 開始，跟畫面上的 No. 一樣。
 */
(function () {
  'use strict';
  const SN = window.SECNOVICE = window.SECNOVICE || {};
  ['quiz', 'steps', 'blocks'].forEach((k) => { SN[k] = SN[k] || {}; });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cap = (name) => { const c = (window.CAPTURES || {})[name]; if (!c) console.warn('[SecNovice] 找不到封包資料：', name); return c || []; };

  function viewHTML(pk, opt = {}) {
    return `<div class="pk${opt.mark ? ' marking' : ''}">
      <div class="pk-list" role="table" aria-label="封包清單">
        <div class="pk-row pk-head" role="row">${opt.mark ? '<span role="columnheader">標記</span>' : ''}<span role="columnheader">No.</span><span role="columnheader">時間</span><span role="columnheader">來源</span><span role="columnheader">目的</span><span role="columnheader">協定</span><span role="columnheader">摘要</span></div>
        ${pk.map((p, i) => `<div class="pk-row t-${p.tone || 'tcp'}" role="row" data-n="${i + 1}">
          ${opt.mark ? `<span role="cell"><button type="button" class="pk-mark" aria-pressed="false" aria-label="標記第 ${i + 1} 筆">☐</button></span>` : ''}
          <span role="cell"><button type="button" class="pk-open" aria-label="展開第 ${i + 1} 筆">${i + 1}</button></span><span role="cell">${esc(p.t)}</span><span role="cell">${esc(p.src)}</span><span role="cell">${esc(p.dst)}</span><span role="cell">${esc(p.proto)}</span><span role="cell" class="pk-info">${esc(p.info)}</span></div>`).join('')}
      </div>
      <div class="pk-detail" aria-live="polite"><p class="pk-empty">👆 點一下上面任何一筆的編號（或整列），這裡會展開它的每一層。</p></div>
    </div>`;
  }
  function detailHTML(p, n) {
    return `<div class="pk-dt">第 ${n} 筆：${esc(p.info)}</div>${p.layers.map(([name, fields], li) => `<details class="pk-layer" ${li >= p.layers.length - 2 ? 'open' : ''}><summary>${esc(name)}</summary>
      <ul>${fields.map(([k, v, key]) => `<li><button type="button" class="pk-f" data-f="${esc(key || '')}"><span class="pk-k">${esc(k)}</span><span class="pk-v">${esc(v)}</span></button></li>`).join('')}</ul></details>`).join('')}`;
  }
  /* 綁事件：onOpen(n)、onField(key, n)、onMark(n, on) */
  function Viewer(root, pk, h = {}) {
    let cur = 0;
    const open = (n) => {
      cur = n;
      root.querySelectorAll('.pk-row.sel').forEach((r) => r.classList.remove('sel'));
      const row = root.querySelector(`.pk-row[data-n="${n}"]`); if (row) row.classList.add('sel');
      root.querySelector('.pk-detail').innerHTML = detailHTML(pk[n - 1], n);
      if (h.onOpen) h.onOpen(n);
    };
    const handle = (e) => {
      const mk = e.target.closest('.pk-mark');
      if (mk) { if (mk.disabled) return true; const on = mk.getAttribute('aria-pressed') !== 'true'; mk.setAttribute('aria-pressed', String(on)); mk.textContent = on ? '☑' : '☐'; mk.closest('.pk-row').classList.toggle('marked', on); if (h.onMark) h.onMark(+mk.closest('.pk-row').dataset.n, on); return true; }
      const f = e.target.closest('.pk-f');
      if (f) { root.querySelectorAll('.pk-f.sel').forEach((x) => x.classList.remove('sel')); f.classList.add('sel'); if (h.onField) h.onField(f.dataset.f, cur); return true; }
      const row = e.target.closest('.pk-row[data-n]');
      if (row) { open(+row.dataset.n); return true; }
      return false;
    };
    return { open, handle, get cur() { return cur; } };
  }

  /* ---------- 內容區塊 ---------- */
  SN.blocks.packets = (b, title) => `<div class="blk">${title}${viewHTML(cap(b.cap)).replace('<div class="pk"', `<div class="pk" data-cap="${esc(b.cap)}"`)}</div>`;
  /* 內容區塊沒有上課步驟幫忙轉送點擊，自己在 document 上接 */
  document.addEventListener('click', (e) => {
    const root = e.target.closest && e.target.closest('.pk[data-cap]'); if (!root) return;
    if (!root._pkv) root._pkv = Viewer(root, cap(root.dataset.cap));
    root._pkv.handle(e);
  });

  /* ---------- 上課步驟 ---------- */
  SN.steps.packets = {
    actLabel: '繼續',
    wait: (s, c) => { const n = (s.tasks || []).length - (c.state.k || 0); return n > 0 ? `還有 ${n} 個任務` : ''; },
    render(s, c, H) {
      const st = c.state, pk = cap(s.cap), tasks = s.tasks || [];
      st.k = 0;
      if (!tasks.length) c.ready();
      Promise.resolve().then(() => {
        const root = c.stage.querySelector('.pk'); if (!root || st !== c.state) return;
        const done = (ok) => {
          const t = tasks[st.k]; if (!t || !ok) return;
          const lis = c.stage.querySelectorAll('.tty-tasks li');
          lis[st.k].classList.remove('cur'); lis[st.k].classList.add('done');
          if (t.note) c.stage.querySelector('.pk-notes').insertAdjacentHTML('beforeend', `<div class="tty-coach light">${H.ART.bust('阿哲', 'happy', 'tty-face')}<p>${H.mdSay(t.note)}</p></div>`);
          st.k++; if (c.sync) c.sync();
          if (lis[st.k]) lis[st.k].classList.add('cur');
          else { c.setBottom('good', s.doneTitle || '都找到了！', H.md(s.good || '封包其實沒那麼難讀，一層一層看就好。')); c.ready(); }
        };
        st.v = Viewer(root, pk, {
          onOpen: (n) => { const t = tasks[st.k]; if (t && t.open && !t.field) done(t.open === n); },
          onField: (key, n) => { const t = tasks[st.k]; if (t && t.field) done(t.field === key && (!t.pkt || t.pkt === n)); }
        });
        if (s.open) st.v.open(s.open);
      });
      return `${s.say ? c.coach(s.coach || 'zhe-calm', H.mdSay(s.say)) : ''}
        ${tasks.length ? `<ol class="tty-tasks">${tasks.map((t, k) => `<li class="${k === 0 ? 'cur' : ''}"><span class="tt-n" aria-hidden="true">${k + 1}</span><span class="tt-g">${H.md(t.goal)}</span></li>`).join('')}</ol>` : ''}
        ${viewHTML(pk)}<div class="pk-notes"></div>`;
    },
    click(s, e, c) { if (c.state.v && !e.target.closest('.term')) c.state.v.handle(e); }
  };

  /* ---------- 測驗題型 ---------- */
  SN.quiz.pkt = {
    label: '封包判讀',
    render(q, ui, done, H) {
      const pk = cap(q.cap), markMode = !q.field;
      const need = markMode ? q.bad.length : 0;
      ui.body.innerHTML = `<p class="qhint">${markMode ? `提示：共有 <strong>${need}</strong> 筆符合題目。點一列可以展開細節，在左邊「標記」欄勾選你找到的封包。` : '點開封包，在下方找到題目要的那一個欄位，點一下選取。'}</p>${viewHTML(pk, { mark: markMode })}`;
      ui.actions.innerHTML = `<span class="grow" id="pk-count">${markMode ? `已標記 0 / ${need} 筆` : '還沒選欄位'}</span><button type="button" class="btn primary" data-act="submit" disabled>送出答案</button>`;
      const root = ui.body.querySelector('.pk'), submit = ui.actions.querySelector('[data-act="submit"]'), count = ui.actions.querySelector('#pk-count');
      const marks = new Set(); let pick = null;
      const v = Viewer(root, pk, {
        onMark: (n, on) => { if (on) marks.add(n); else marks.delete(n); count.textContent = `已標記 ${marks.size} / ${need} 筆`; submit.disabled = !marks.size; },
        onField: (key, n) => { pick = { key, n }; const f = root.querySelector('.pk-f.sel'); count.textContent = `已選：第 ${n} 筆的「${f ? f.querySelector('.pk-k').textContent : key}」`; submit.disabled = false; }
      });
      root.addEventListener('click', (e) => v.handle(e));
      submit.onclick = () => {
        root.querySelectorAll('button').forEach((b) => { if (b.classList.contains('pk-mark')) b.disabled = true; });
        if (markMode) {
          let hit = 0, miss = 0, fp = 0;
          pk.forEach((_, i) => {
            const n = i + 1, row = root.querySelector(`.pk-row[data-n="${n}"]`), bad = q.bad.includes(n), sel = marks.has(n);
            if (bad && sel) { hit++; row.classList.add('hit'); } else if (bad) { miss++; row.classList.add('miss'); } else if (sel) { fp++; row.classList.add('fp'); }
          });
          const ok = !miss && !fp;
          const whys = q.bad.map((n) => `<li><strong>第 ${n} 筆：</strong>${H.md((q.why || {})[n] || '')}</li>`).join('');
          done(ok, `<p>${ok ? `${need} 筆全部抓到。` : `你抓到 ${hit} / ${need} 筆${miss ? `，漏掉 ${miss} 筆` : ''}${fp ? `，另外有 ${fp} 筆其實是正常的` : ''}。`}綠色是抓對的、紅框是漏掉的、灰色是誤判的。</p><ul>${whys}</ul>`);
        } else {
          const ok = pick && pick.key === q.field && (!q.pkt || pick.n === q.pkt);
          if (!ok && q.pkt) { v.open(q.pkt); const f = root.querySelector(`.pk-f[data-f="${q.field}"]`); if (f) { f.classList.add('answer'); f.closest('details').open = true; } }
          done(!!ok, `<p>${ok ? '找到了。' : `答案是第 ${q.pkt} 筆裡標成黃色的欄位。`}${q.why ? ' ' + H.md(q.why) : ''}</p>`);
        }
      };
    }
  };
})();
