/* 模擬考頁面（#/exam）
 * 題目來自各關的隨堂測驗，加上 iPAS 風格題庫（js/data/exam-*.js，push 進 window.EXAM_BANK；分科寫在 window.EXAM_SETS）
 * 題庫每題：{ id, set: 'ipas1', topic: '評鑑主題', lesson: 對應關卡 id（可省略）, type: 'choice', q, options, explain }
 * 紀錄存在 localStorage 的 secnovice:exam:v1（和主進度分開），不計入 XP
 *
 * 題目識別碼：題目有 id 就用 id；沒有就用「關卡 id:第幾題」。調整隨堂測驗的題目順序，錯題本會對不上，
 * 想避免的話替那一題加上 id: 'xxx'
 *
 * 版面（v141）：左邊主卡片（設定／作答／結果），右邊資訊欄（這次會考什麼／作答進度／各範圍答對率）
 * 寬度 < 1024px 時資訊欄排在主卡片下面；作答中在窄螢幕不顯示（題目上方已經有進度點和計時）
 * 作答沿用上課播放器的手感：一題一個畫面、答完立刻看解析、Enter 繼續；「← 上一題」可以回去看，但不能改答案
 */
(function () {
  'use strict';
  const KEY = 'secnovice:exam:v1';
  const SIZES = [10, 20, 0];          // 0 代表全部
  const SEC_PER_Q = 60;               // 計時模式：每題 1 分鐘
  const HISTORY_MAX = 20;

  const ExamStore = {
    load() {
      try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.wrong && d.history) return d; } catch (e) { /* 忽略損毀資料 */ }
      return { wrong: {}, history: [] };
    },
    save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* 無痕模式等情況 */ } }
  };

  /* 題庫：每題帶著出處（關卡、路線），iPAS 題庫之後也用同樣的形狀 */
  function bank(H) {
    const out = [];
    H.lessons.forEach((l) => (l.quiz || []).forEach((q, i) => {
      if (!H.quiz[q.type]) return;
      out.push({ key: q.id || `${l.id}:${i}`, q, lesson: l, module: l.module });
    }));
    (window.EXAM_BANK || []).forEach((q, i) => {
      if (!H.quiz[q.type]) return;
      const l = q.lesson != null ? H.lessonById(q.lesson) : null;
      out.push({ key: q.id || `bank:${i}`, q, lesson: l, module: q.set || (l ? l.module : q.module), set: q.set });
    });
    return out;
  }

  /* 設定在同一次瀏覽中保留；scope 一開始是 null，第一次進設定畫面時依進度決定（上過課就預設「上過的關卡」） */
  const st = { scope: null, size: 20, timed: false };
  let timer = null, onKey = null;
  /* 作答中的考試存在 secnovice:exam:live：離開或重新整理都不會作廢，回到模擬考可以接著考（critique 12-13 F10） */
  const LIVE_KEY = 'secnovice:exam:live';
  const LiveStore = {
    load() { try { const d = JSON.parse(localStorage.getItem(LIVE_KEY)); if (d && Array.isArray(d.keys) && Array.isArray(d.res)) return d; } catch (e) { /* 忽略損毀資料 */ } return null; },
    save(d) { try { localStorage.setItem(LIVE_KEY, JSON.stringify(d)); } catch (e) { /* 無痕模式或空間不足：就不保存 */ } },
    clear() { try { localStorage.removeItem(LIVE_KEY); } catch (e) { /* 忽略 */ } }
  };
  const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
  const leave = () => { stopTimer(); if (onKey) { document.removeEventListener('keydown', onKey); onKey = null; } };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const today = () => { const d = new Date(); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };

  function render(parts, H) {
    return `<div class="wrap exam"><header class="gl-head">
      <h1>模擬考</h1>
      <p class="muted">把各關的隨堂測驗，加上依 iPAS 初級評鑑範圍自己寫的練習題，混在一起考，檢查哪裡還不熟。每題答完都有解析，成績不計入 XP。練習題不是官方試題。</p>
    </header>
    <div class="exam-grid" id="exam-grid">
      <div class="quiz-box exam-box" id="exam-box"></div>
      <aside class="exam-side" id="exam-side" aria-label="考試資訊"></aside>
    </div></div>`;
  }

  function bind(parts, H) {
    const box = H.$('#exam-box'), side = H.$('#exam-side'), grid = H.$('#exam-grid');
    const mode = (m) => { grid.dataset.mode = m; };
    /* 鍵盤：Enter＝這個畫面的主要按鈕、← 上一題（焦點在輸入框或按鈕上時交給瀏覽器） */
    leave();
    onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest('input, textarea, select, button, a, summary, [contenteditable]')) return;
      if (e.key === 'Enter') { const b = H.$('[data-key="enter"]', box); if (b && !b.disabled) { e.preventDefault(); b.click(); } }
      else if (e.key === 'ArrowLeft') { const b = H.$('[data-act="back"]', box); if (b) { e.preventDefault(); b.click(); } }
      else if (/^[1-9]$/.test(e.key)) { const o = H.$$('.qbody:not([inert]) .opt:not(:disabled)', box)[+e.key - 1]; if (o) { e.preventDefault(); o.click(); } }
    };
    document.addEventListener('keydown', onKey);
    setup();

    /* ---------- 設定畫面 ---------- */
    function setup() {
      stopTimer(); mode('setup');
      const all = bank(H), rec = ExamStore.load();
      /* 上次沒交卷的考試：題目都還在題庫裡才能接著考 */
      const sv = LiveStore.load(), byKey = new Map(all.map((x) => [x.key, x]));
      const svList = sv ? sv.keys.map((k) => byKey.get(k)) : null;
      const saved = svList && svList.length && svList.every(Boolean) ? sv : null;
      if (sv && !saved) LiveStore.clear();
      const svDone = saved ? saved.res.filter((x) => x !== null && x !== undefined).length : 0;
      const seenN = all.filter(seen).length;
      if (st.scope === null) { st.scope = seenN ? 'seen' : 'all'; if (!seenN) st.size = 10; }
      if (st.scope === 'seen' && !seenN) st.scope = 'all';
      const routes = H.modules.filter((m) => all.some((x) => String(x.module) === String(m.id)));
      const tiers = [...new Set(routes.map((m) => m.tier || ''))];
      const pool = poolOf(all);
      const wrongN = all.filter((x) => rec.wrong[x.key]).length;
      const chip = (name, val, label, on, extra = '') => `<button type="button" class="fchip${extra ? ' ' + extra : ''}" data-${name}="${val}" aria-pressed="${on}">${label}</button>`;
      const n = (id) => all.filter((x) => String(x.module) === String(id)).length;
      const touched = (m) => H.lessons.some((l) => String(l.module) === String(m.id) && H.Store.status(l.id) !== 'new');
      /* 路線用封面小卡：封面、題數、上過幾關 */
      const rcard = (m) => {
        const ls = H.lessons.filter((l) => String(l.module) === String(m.id)), dn = ls.filter((l) => H.Store.status(l.id) !== 'new').length;
        return `<button type="button" class="ex-route" data-scope="${H.esc(m.id)}" aria-pressed="${String(st.scope) === String(m.id)}">
          ${m.img ? `<img src="${H.esc(m.img)}" alt="" width="960" height="390" loading="lazy" decoding="async">` : ''}
          <span class="ex-rt"><b>${H.esc(m.area)}</b><small>${n(m.id)} 題</small></span>
          <span class="ex-rs">${dn ? `上過 ${dn} / ${ls.length} 關` : '還沒上'}</span>
          <span class="ex-rp" aria-hidden="true"><i style="width:${ls.length ? Math.round(dn / ls.length * 100) : 0}%"></i></span>
        </button>`;
      };
      const doneN = H.lessons.filter((l) => H.Store.status(l.id) !== 'new').length;
      /* 範圍裡有還沒上過的路線：提醒會考到還沒教的內容 */
      const unseen = pool.length - pool.filter(seen).length;
      box.innerHTML = `
        ${saved ? `<div class="exam-resume" role="status"><p><b>上次的考試還沒交卷</b><span>${H.esc(saved.label)}．已答 ${svDone} / ${saved.keys.length} 題${saved.timed ? `．剩 ${fmt(Math.max(0, saved.left))}` : ''}</span></p>
          <div class="btns"><button type="button" class="link-btn" data-act="drop">不考了，清掉這次</button><button type="button" class="btn primary" data-act="resume" data-key="enter">接著考</button></div></div>` : ''}
        <div class="exam-set">
          <h2 class="sr">考試設定</h2>
          <div class="exam-row"><span class="exam-k" id="ek-scope">範圍<small class="exam-kh">選一個</small></span><div class="exam-scopes" role="group" aria-labelledby="ek-scope">
            <div class="filter-row">
              ${seenN ? chip('scope', 'seen', `上過的關卡<span class="n">${seenN}</span>`, st.scope === 'seen') : ''}
              ${chip('scope', 'all', `全部路線＋iPAS<span class="n">${all.length}</span>`, st.scope === 'all')}
            </div>
            ${tiers.map((t, k) => `<div class="exam-grp"><span class="exam-gk">${['第一季', '第二季', '第三季', '第四季'][k] || ''}${t ? '．' + H.esc(t) : ''}</span><div class="ex-routes">${routes.filter((m) => (m.tier || '') === t).map(rcard).join('')}</div></div>`).join('')}
            ${sets().some((m) => n(m.id)) ? `<div class="exam-grp"><span class="exam-gk">iPAS 初級練習題（自己寫的，不是官方試題）</span><div class="filter-row">${sets().filter((m) => n(m.id)).map((m) => chip('scope', m.id, `${H.esc(m.area)}<span class="n">${n(m.id)}</span>`, String(st.scope) === String(m.id))).join('')}</div></div>` : ''}
          </div></div>

          <div class="exam-row"><span class="exam-k" id="ek-size">題數</span><div class="filter-row" role="group" aria-labelledby="ek-size">
            ${SIZES.map((n) => chip('size', n, n ? `${n} 題` : '全部', st.size === n)).join('')}
          </div></div>
          <div class="exam-row"><span class="exam-k" id="ek-time">計時</span><div class="filter-row" role="group" aria-labelledby="ek-time">
            ${chip('timed', 0, '不計時', !st.timed)}${chip('timed', 1, `計時（每題 ${SEC_PER_Q / 60} 分鐘）`, st.timed)}
          </div></div>
          ${(() => {
            /* 阿哲依進度和目前的選擇給一句話 */
            let face = 'calm', say;
            if (!seenN) { face = 'worry'; say = '你還沒上過課，題目會有還沒教到的內容。可以先考 10 題試試手感，或先去上第 1 關。'; }
            else if (unseen && st.scope !== 'seen') say = `這個範圍有 ${unseen} 題出自還沒上過的關卡。想先考學過的，選「上過的關卡」。`;
            else if (doneN === H.lessons.length) { face = 'happy'; say = '每一關你都上過了。選「全部路線＋iPAS」考全部，看看哪裡還不熟。'; }
            else if (st.scope === 'seen') { face = 'happy'; say = `你上過 ${doneN} 關，這次只考學過的內容，剛好檢查有沒有記住。`; }
            else say = '準備好就開始吧，每題答完都會馬上看到解析。';
            if (wrongN && face !== 'worry') say += `錯題本裡還有 ${wrongN} 題，右邊可以單獨練。`;
            return `<div class="coach ex-coach" role="status">${H.ART.bust('阿哲', face, 'coach-bust')}<p class="say">${H.esc(say)}</p></div>`;
          })()}
          <div class="exam-go">
            <button type="button" class="btn ${saved ? 'ghost' : 'primary'}" data-act="go"${saved ? '' : ' data-key="enter"'} ${pool.length ? '' : 'disabled'}>${saved ? '重新開一場' : '開始考試'}</button>
            <span class="exam-sum">${summary(pool.length)}</span>
          </div>
        </div>`;
      const k = st.size ? Math.min(st.size, pool.length) : pool.length;
      side.innerHTML = `
        <section class="es-sec">
          <h2 class="es-h">這次會考什麼</h2>
          <dl class="es-facts">
            <div><dt>範圍</dt><dd>${H.esc(scopeLabel())}</dd></div>
            <div><dt>題數</dt><dd>${pool.length ? `${k} 題<small>從 ${pool.length} 題隨機抽</small>` : '這個範圍還沒有題目'}</dd></div>
            <div><dt>時間</dt><dd>${st.timed ? `限時 ${fmt(k * SEC_PER_Q)}<small>每題 1 分鐘，時間到自動交卷</small>` : '不限時間<small>大約每題 1 分鐘</small>'}</dd></div>
          </dl>
          <p class="es-note">一題一個畫面，答完立刻看解析。可以按「← 上一題」回去看，但不能改答案。</p>
        </section>
        <section class="es-sec">
          <h2 class="es-h">錯題本</h2>
          ${wrongN ? `<p class="es-p">之前答錯的 <strong>${wrongN}</strong> 題，答對了就會移出來。</p>
            <button type="button" class="btn ghost small" data-act="wrong">練錯題（${wrongN} 題）</button>`
            : '<p class="es-p">目前是空的。考試時答錯的題目會自動放進來。</p>'}
        </section>
        ${rec.history.length ? `<section class="es-sec"><h2 class="es-h">最近的成績</h2><ul class="es-hist">${rec.history.slice(0, 5).map((h) =>
          `<li><span>${H.esc(h.at)}．${H.esc(h.label)}${h.timeout ? '（時間到）' : ''}</span><strong>${h.correct} / ${h.total}</strong></li>`).join('')}</ul></section>` : ''}`;
      H.$$('[data-scope]', box).forEach((b) => b.onclick = () => { st.scope = b.dataset.scope; setup(); focusSame('scope', st.scope); });
      H.$$('[data-size]', box).forEach((b) => b.onclick = () => { st.size = +b.dataset.size; setup(); focusSame('size', st.size); });
      H.$$('[data-timed]', box).forEach((b) => b.onclick = () => { st.timed = b.dataset.timed === '1'; setup(); focusSame('timed', st.timed ? 1 : 0); });
      H.$('[data-act="go"]', box).onclick = () => { LiveStore.clear(); start(pick(pool), scopeLabel()); };
      if (saved) {
        H.$('[data-act="resume"]', box).onclick = () => start(svList, saved.label, saved);
        H.$('[data-act="drop"]', box).onclick = () => { LiveStore.clear(); setup(); };
      }
      const w = H.$('[data-act="wrong"]', side);
      if (w) w.onclick = () => { LiveStore.clear(); start(H.shuffle(all.filter((x) => rec.wrong[x.key])), '錯題本'); };
    }
    /* 重畫設定畫面後，焦點留在剛剛按的那顆（鍵盤操作不會跳回頁首） */
    function focusSame(name, val) { const b = H.$(`[data-${name}="${val}"]`, box); if (b) b.focus({ preventScroll: true }); }
    /* 「上過的關卡」：題目對應的關卡至少上完課（iPAS 題有對應關卡的也算） */
    function seen(x) { return !!x.lesson && H.Store.status(x.lesson.id) !== 'new'; }
    function poolOf(all) { return st.scope === 'all' ? all : st.scope === 'seen' ? all.filter(seen) : all.filter((x) => String(x.module) === String(st.scope)); }
    function pick(pool) { const s = H.shuffle(pool); return st.size ? s.slice(0, st.size) : s; }
    function scopeLabel() { if (st.scope === 'seen') return '上過的關卡'; const m = modOf(st.scope); return m ? m.area : '全部路線＋iPAS'; }  /* 和範圍膠囊同名（F13） */
    /* iPAS 題庫的分科（js/data/exam-*.js 的 window.EXAM_SETS），在範圍裡排在路線前面 */
    function sets() { return (window.EXAM_SETS || []).map((x) => ({ id: x.id, area: x.name })); }
    function modOf(id) { return sets().find((x) => x.id === String(id)) || H.modOf(id); }
    function summary(n) {
      const k = st.size ? Math.min(st.size, n) : n;
      return n ? `從 ${n} 題裡隨機抽 ${k} 題${st.timed ? `，限時 ${fmt(k * SEC_PER_Q)}` : '，不限時間'}。` : '這個範圍還沒有題目。';
    }
    function srcOf(it, newTab) {
      const link = (l, txt) => `<a href="#/lesson/${encodeURIComponent(l.id)}/core"${newTab ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>${newTab ? '<span class="sr">（另開分頁）</span>' : ''}`;
      if (it.set) return `${H.esc(it.q.topic || '')}${it.lesson ? `．${link(it.lesson, `對應第 ${it.lesson.no} 關`)}` : ''}`;
      return it.lesson ? `出自${link(it.lesson, `第 ${it.lesson.no} 關「${H.esc(it.lesson.title)}」`)}` : '';
    }

    /* ---------- 考試 ---------- */
    function start(list, label, resume) {
      const n = list.length, fix = (a) => (a || []).map((x) => (x === null ? undefined : x));
      const res = resume ? fix(resume.res) : [], snap = resume ? fix(resume.snap) : [];
      let view = 0, left = resume && typeof resume.left === 'number' ? resume.left : n * SEC_PER_Q, over = false;
      if (!n) return;
      stopTimer();
      const timed = resume ? !!resume.timed : st.timed && label !== '錯題本';
      const persist = () => LiveStore.save({ keys: list.map((it) => it.key), res, snap, label, timed, left });
      if (timed) {
        timer = setInterval(() => {
          left--;
          if (left % 5 === 0) persist();
          H.$$('.js-timer').forEach((t) => { t.textContent = fmt(Math.max(0, left)); t.classList.toggle('low', left <= 60); });
          if (left <= 0) { stopTimer(); over = true; result(true); }
        }, 1000);
      }

      /* 第 k 題：答過的用快照唯讀重現，還沒答的出新題 */
      function show(k) {
        view = k;
        if (res[k] !== undefined) review(k); else question(k);
        panel();
        const r = box.getBoundingClientRect();
        if (r.top < 70 || r.top > innerHeight * 0.5) box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
      const top = (k, q) => `
          <div class="quiz-top">
            <span class="qtype">${H.qLabel(q.type)}</span>
            <div class="dots" aria-hidden="true">${n <= 30 ? list.map((_, j) => `<i class="${res[j] !== undefined ? (res[j] ? 'ok' : 'no') : ''}${j === k ? ' cur' : ''}"></i>`).join('') : `<i class="cur" style="flex:none;width:${Math.round(res.length / n * 100)}%"></i>`}</div>
            <span class="qnum">第 ${k + 1} / ${n} 題</span>
            ${timer ? `<span class="exam-timer js-timer" role="timer" aria-label="剩餘時間">${fmt(Math.max(0, left))}</span>` : ''}
          </div>`;
      const backBtn = (k) => k > 0 ? '<button type="button" class="btn ghost p-back" data-act="back">← 上一題</button>' : '';
      const kbd = '<span class="p-kbd"><kbd>Enter</kbd> 繼續</span>';

      function question(k) {
        const it = list[k], q = it.q;
        box.innerHTML = `${top(k, q)}
          <h2 class="qtext" id="qtext" tabindex="-1">${H.md(q.q)}</h2>
          <div class="qbody"></div>
          <div class="q-actions"></div>
          <div class="feedback" aria-live="polite"></div>
          ${k > 0 ? `<div class="exam-nav">${backBtn(k)}</div>` : ''}`;
        const ui = { body: H.$('.qbody', box), actions: H.$('.q-actions', box), fb: H.$('.feedback', box) };
        H.quiz[q.type].render(q, ui, (ok, detail) => answered(k, ok, detail, ui), H);
        bindNav();
        H.$('#qtext', box).focus({ preventScroll: true });
      }

      function fbHtml(k, ok, detail) {
        const it = list[k];
        return `<h4>${ok ? '答對了！' : '沒關係，記起來就好'}</h4>
          ${detail}
          ${it.q.explain ? `<div class="concept">${H.ART.bust('阿哲', ok ? 'happy' : 'calm', 'mini')}<p><strong>阿哲補一句：</strong>${H.md(it.q.explain)}</p></div>` : ''}`;
      }
      function actions(k) {
        const last = k === n - 1;
        return `<div class="q-actions">
            ${backBtn(k)}
            <span class="grow">${srcOf(list[k], true)}</span>
            ${kbd}
            <button type="button" class="btn primary" data-act="next" data-key="enter">${last ? '看結果' : '下一題 →'}</button>
          </div>`;
      }

      function answered(k, ok, detail, ui) {
        if (over || res[k] !== undefined) return;
        res[k] = ok;
        snap[k] = { body: ui.body.innerHTML, fb: fbHtml(k, ok, detail) };
        persist();
        ui.actions.innerHTML = '';
        const nav = H.$('.exam-nav', box); if (nav) nav.remove();
        ui.fb.className = 'feedback ' + (ok ? 'ok' : 'no');
        ui.fb.innerHTML = snap[k].fb + actions(k);
        const dots = H.$('.dots', box); if (dots && n <= 30) dots.children[k].className = (ok ? 'ok' : 'no') + ' cur'; /* 進度點跟著更新 */
        bindNav();
        panel();
        const btn = H.$('[data-act="next"]', ui.fb);
        btn.focus({ preventScroll: true });
        H.reveal(ui.fb, H.$('#qtext', box));
      }

      /* 回頭看：題目、作答結果、解析都照答完那一刻重現，選項不能再按 */
      function review(k) {
        const it = list[k], s = snap[k];
        box.innerHTML = `${top(k, it.q)}
          <p class="exam-rv">回顧第 ${k + 1} 題．答案已經送出，不能修改</p>
          <h2 class="qtext">${H.md(it.q.q)}</h2>
          <div class="qbody" inert>${s.body}</div>
          <div class="feedback ${res[k] ? 'ok' : 'no'}">${s.fb}${actions(k)}</div>`;
        const nx = H.$('[data-act="next"]', box);
        /* 回顧時，下一題如果還沒答，按鈕寫「回到第 N 題」 */
        if (k < n - 1 && res[k + 1] === undefined) nx.textContent = `回到第 ${k + 2} 題 →`;
        bindNav();
        nx.focus({ preventScroll: true });
      }

      function bindNav() {
        const b = H.$('[data-act="back"]', box); if (b) b.onclick = () => show(view - 1);
        const nx = H.$('[data-act="next"]', box);
        /* 一定是照順序作答，所以 res.length 就是已答題數；最後一題答完才會出現「看結果」 */
        if (nx) nx.onclick = () => { if (view < n - 1) show(view + 1); else result(false); };
      }

      /* 右欄：作答進度 */
      function panel() {
        const done = res.filter((x) => x !== undefined).length, ok = res.filter(Boolean).length;
        const it = list[view];
        side.innerHTML = `
          <section class="es-sec">
            <h2 class="es-h">作答進度</h2>
            <p class="es-label">${H.esc(label)}</p>
            <dl class="es-stats">
              <div><dt>已答</dt><dd>${done}<small> / ${n}</small></dd></div>
              <div><dt>答對</dt><dd>${ok}<small> 題</small></dd></div>
              ${timer || (timed && over) ? `<div><dt>剩餘時間</dt><dd class="js-timer exam-timer-big${left <= 60 ? ' low' : ''}">${fmt(Math.max(0, left))}</dd></div>` : ''}
            </dl>
            <div class="es-bar" aria-hidden="true"><i style="width:${Math.round(done / n * 100)}%"></i></div>
            ${done && done < n ? `<button type="button" class="btn ghost small es-early" data-act="early">提早交卷（只算已答的 ${done} 題）</button>` : ''}
          </section>
          <section class="es-sec">
            <h2 class="es-h">這題對應的關卡</h2>
            <p class="es-p">${res[view] === undefined ? '答完這題就會顯示出處，先專心作答。' : (srcOf(it, true) || '這題沒有對應的關卡。')}</p>
          </section>
          <section class="es-sec">
            <p class="es-note"><span class="kb-only">鍵盤：<kbd>1</kbd>–<kbd>4</kbd> 選擇、<kbd>Enter</kbd> 送出／繼續、<kbd>←</kbd> 上一題。</span>作答會自動保存，先離開也沒關係，回到模擬考可以接著考。</p>
          </section>`;
        /* 提早交卷：按兩次才算，免得手滑（不用瀏覽器的確認框） */
        const e = H.$('[data-act="early"]', side);
        if (e) e.onclick = () => { if (e.dataset.confirm) result(false, true); else { e.dataset.confirm = '1'; e.textContent = `確定交卷？再按一次（已答 ${done} 題）`; e.classList.add('danger'); } };
      }

      function result(timeout, early) {
        stopTimer(); LiveStore.clear(); over = true; mode('result');
        const correct = res.filter(Boolean).length;
        /* 提早交卷：只算已答的題目，沒答的不列進錯題回顧 */
        const m = early ? res.filter((x) => x !== undefined).length : n;
        /* 錯題本：答錯的加進去，答對的移出來；時間到還沒作答的不算 */
        const rec = ExamStore.load();
        list.forEach((it, k) => { if (res[k] === false) rec.wrong[it.key] = true; else if (res[k] === true) delete rec.wrong[it.key]; });
        rec.history.unshift({ at: today(), label: early ? `${label}（提早交卷）` : label, correct, total: m, timeout: !!timeout });
        rec.history = rec.history.slice(0, HISTORY_MAX);
        ExamStore.save(rec);

        const ratio = m ? correct / m : 0;
        /* 各範圍答對率 */
        const by = {};
        list.forEach((it, k) => { if (early && res[k] === undefined) return; const g = String(it.module); (by[g] = by[g] || { ok: 0, n: 0 }).n++; if (res[k]) by[g].ok++; });
        const wrong = list.map((it, k) => ({ it, k })).filter((x) => !res[x.k] && !(early && res[x.k] === undefined));
        box.innerHTML = `
          <div class="result exam-result">
            <div class="er-head">
              ${(() => {
                /* 依分數換角色和表情：全對阿哲出來誇獎，其他是小安的反應 */
                const [who, face, title, line] = ratio === 1 ? ['阿哲', 'happy', '滿分', '全對！這個範圍你已經很熟了。']
                  : ratio >= 0.8 ? ['小安', 'happy', '很穩', '很穩，錯的那幾題翻回去看一下就好。']
                  : ratio >= 0.6 ? ['小安', 'calm', '及格', '不錯喔，把錯的那幾關再翻一下就穩了。']
                  : ['小安', 'worry', '再加油', '沒關係，先回去複習下面這幾關，再來考一次。'];
                return `${H.ART.bust(who, face, 'res-bust')}
              <div>
                ${timeout ? '<p class="exam-timeout">時間到！</p>' : early ? `<p class="exam-timeout">提早交卷：只算已答的 ${m} 題（共 ${n} 題）</p>` : ''}
                <span class="er-title${ratio < 0.6 ? ' low' : ''}">${title}</span>
                <div class="score">${correct}<small> / ${m} 題答對</small></div>
                <p>${line}</p>
              </div>`;
              })()}
            </div>
            ${wrong.length ? `<div class="review"><h3 class="er-h">錯題回顧</h3><ol class="er-list">${wrong.map(({ it, k }) =>
              `<li><span class="er-no">第 ${k + 1} 題${res[k] === undefined ? '．沒作答' : ''}</span><span class="er-q">${H.esc(H.plain(it.q.q))}</span>
                ${it.lesson ? `<a class="er-go" href="#/lesson/${encodeURIComponent(it.lesson.id)}/core">複習第 ${it.lesson.no} 關 →</a>` : it.q.topic ? `<span class="er-go muted">${H.esc(it.q.topic)}</span>` : ''}</li>`).join('')}</ol>
              <p class="muted small">答錯的題目已經放進錯題本，下次答對就會移出來。</p></div>` : ''}
            <div class="btns">
              <button type="button" class="btn ghost" data-act="setup">回到設定</button>
              <button type="button" class="btn primary" data-act="again" data-key="enter">${label === '錯題本' ? '再練一次錯題' : '再考一次'}</button>
            </div>
          </div>`;
        side.innerHTML = `
          <section class="es-sec">
            <h2 class="es-h">各範圍答對率</h2>
            <ul class="es-by">${Object.entries(by).map(([m, v]) => { const mm = modOf(m), p = Math.round(v.ok / v.n * 100); return `
              <li><span class="es-by-k">${H.esc(mm ? mm.area : '其他')}</span><span class="es-by-v">${v.ok} / ${v.n}</span>
                <span class="es-bar ${p < 60 ? 'low' : ''}" aria-hidden="true"><i style="width:${p}%"></i></span></li>`; }).join('')}</ul>
          </section>
          ${rec.history.length > 1 ? `<section class="es-sec"><h2 class="es-h">最近的成績</h2><ul class="es-hist">${rec.history.slice(0, 5).map((h, j) =>
            `<li${j ? '' : ' class="now"'}><span>${j ? `${H.esc(h.at)}．${H.esc(h.label)}` : '這一次'}${h.timeout ? '（時間到）' : ''}</span><strong>${h.correct} / ${h.total}</strong></li>`).join('')}</ul></section>` : ''}`;
        H.$('[data-act="setup"]', box).onclick = setup;
        H.$('[data-act="again"]', box).onclick = () => {
          if (label === '錯題本') { const all = bank(H), r = ExamStore.load(), w = H.shuffle(all.filter((x) => r.wrong[x.key])); if (w.length) start(w, label); else setup(); }
          else start(pick(poolOf(bank(H))), label);
        };
        box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }

      /* 上面的 const（top、backBtn、kbd）宣告完才能開始 */
      mode('q');
      if (!resume) persist();
      show(resume ? Math.min(res.filter((x) => x !== undefined).length, n - 1) : 0);
    }
  }

  window.SECNOVICE = window.SECNOVICE || {};
  (window.SECNOVICE.pages = window.SECNOVICE.pages || {}).exam = {
    title: '模擬考', nav: '模擬考', render, bind, leave
  };
})();
