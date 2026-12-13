/* 案件調查（E3）：一筆告警拆成好幾個決策點，每一步選下一個動作
 *
 * 測驗題型 case：
 *   { type: 'case', q, allow: 1, steps: [
 *       { text: '情境說明', ev: ['證據第一行', '…'], evTitle: '證據標題', q: '這一步要問的問題',
 *         opts: [{ t, ok, why }], note: '答對後寫進調查筆記的一句話' } ],
 *     verdict: { good: '全對時的評語', ok: '有錯但過關的評語', bad: '沒過關的評語' }, explain }
 *   - 選錯會顯示原因，那個選項變灰，可以再選，直到選對才進下一步
 *   - 最後依「選錯幾次」給評語；選錯次數 <= allow（預設 1）算答對
 * 上課步驟 case：欄位一樣（不用 type），做完全部決策點才能按「繼續」
 */
(function () {
  'use strict';
  const SN = window.SECNOVICE = window.SECNOVICE || {};
  ['quiz', 'steps'].forEach((k) => { SN[k] = SN[k] || {}; });

  function shell(c, H) {
    return `<div class="case">
      <aside class="case-file" aria-label="調查筆記"><h4>🗂️ 調查筆記</h4><ol class="case-notes"></ol><p class="case-empty">每做對一步，這裡會多一條線索。</p></aside>
      <div class="case-main"></div></div>`;
  }
  function stepHTML(c, k, H) {
    const s = c.steps[k];
    return `<p class="case-n">決策點 ${k + 1} / ${c.steps.length}</p>
      ${s.text ? `<div class="case-text">${H.md(s.text)}</div>` : ''}
      ${s.ev ? `<div class="case-ev">${s.evTitle ? `<div class="case-ev-t">${H.md(s.evTitle)}</div>` : ''}<pre>${s.ev.map(H.esc).join('\n')}</pre></div>` : ''}
      <p class="q case-q">${H.md(s.q)}</p>
      <div class="opts case-opts">${s.opts.map((o, i) => `<button type="button" class="opt case-opt" data-i="${i}">${H.mdi(o.t)}</button>`).join('')}</div>
      <div class="case-fb" aria-live="polite"></div>`;
  }

  /* 共用的流程：root 是外框；onEnd(mistakes, perStep) 在最後一步答對後呼叫 */
  function Case(c, root, H, onEnd) {
    root.innerHTML = shell(c, H);
    const main = root.querySelector('.case-main'), notes = root.querySelector('.case-notes');
    let k = 0, mistakes = 0; const per = [];
    const show = (focus) => {
      main.innerHTML = stepHTML(c, k, H); per[k] = 0;
      if (focus) main.querySelector('.case-q').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    const handle = (e) => {
      const nx = e.target.closest('.case-next');
      if (nx) { k++; show(true); return true; }
      const b = e.target.closest('.case-opt');
      if (!b || b.disabled || e.target.closest('.term')) return false;
      const s = c.steps[k], o = s.opts[+b.dataset.i], fb = main.querySelector('.case-fb');
      if (!o.ok) {
        mistakes++; per[k]++;
        b.classList.add('wrong'); b.disabled = true;
        fb.className = 'case-fb no'; fb.innerHTML = `<strong>這樣不太好。</strong>${H.md(o.why || '')}<span class="case-retry">再選一次。</span>`;
        return true;
      }
      main.querySelectorAll('.case-opt').forEach((x) => { x.disabled = true; });
      b.classList.add('right');
      if (s.note) {
        notes.insertAdjacentHTML('beforeend', `<li>${H.md(s.note)}</li>`);
        root.querySelector('.case-empty').hidden = true;
      }
      const last = k === c.steps.length - 1;
      fb.className = 'case-fb ok';
      fb.innerHTML = `<strong>${per[k] ? '對，就是這個。' : '好判斷！'}</strong>${H.md(o.why || '')}${last ? '' : '<div class="case-act"><button type="button" class="btn primary small case-next">下一步 →</button></div>'}`;
      if (last) onEnd(mistakes, per); else fb.querySelector('.case-next').focus({ preventScroll: true });
      return true;
    };
    show(false);
    return { handle };
  }
  function verdict(c, mistakes, H) {
    const allow = c.allow ?? 1, v = c.verdict || {};
    const txt = mistakes === 0 ? (v.good || '每一步都判斷正確，這筆案件處理得很漂亮。')
      : mistakes <= allow ? (v.ok || `中間繞了 ${mistakes} 次路，不過最後方向是對的。`)
      : (v.bad || `走了 ${mistakes} 次冤枉路。回頭看看每一步為什麼要這樣做。`);
    return { ok: mistakes <= allow, html: `<p>${H.md(txt)}</p>` };
  }

  SN.quiz.case = {
    label: '案件調查',
    render(q, ui, done, H) {
      ui.body.innerHTML = '<div class="case-wrap"></div>';
      const root = ui.body.firstChild;
      const cs = Case(q, root, H, (m) => { const v = verdict(q, m, H); done(v.ok, `${v.html}<p>你在 ${q.steps.length} 個決策點裡選錯 ${m} 次。</p>`); });
      root.addEventListener('click', (e) => cs.handle(e));
    }
  };

  SN.steps.case = {
    actLabel: '繼續',
    wait: () => '先把案件跑完',
    render(s, c, H) {
      const st = c.state;
      /* Player 會在 render 回傳後馬上把 HTML 放進畫面，所以下一個微任務時外框已經在了 */
      Promise.resolve().then(() => {
        const root = c.stage.querySelector('[data-case]');
        if (!root || st !== c.state) return;
        st.cs = Case(s, root, H, (m) => { const v = verdict(s, m, H); c.setBottom(v.ok ? 'good' : 'bad', '案件結束', v.html); c.ready(); });
      });
      return `${s.say ? c.coach(s.coach || 'zhe-calm', H.mdSay(s.say)) : ''}<div class="case-wrap" data-case></div>`;
    },
    click(s, e, c) { if (c.state.cs) c.state.cs.handle(e); }
  };
})();
