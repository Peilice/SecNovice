/* 學習進度：存在這台裝置上的紀錄，以及「有沒有碰過」「下一關」這些規則（全站只有這一份）
 * - 不碰畫面：資料變了就通知 onChange 的監聽者（XP 徽章、課程頁打勾由 app.js 自己畫）
 * - 儲存體從外面傳進來：網頁用 localStorage，測試用記憶體物件（見 tools/progress/progress.test.js）
 * - 資料格式（key secnovice:v1，上線後不要改欄位名，舊紀錄要能直接讀）：
 *   read[id] = true        上完課
 *   quiz[id] = { best, total, done, last, at }  測驗紀錄（at 是第一次完成的日期）
 *   goals[id] = [k…]       學會的學習目標（lesson.goals 的位置）
 *   at[id] = { sec, step, q: { i, res, det } }  中途離開後接著上；測驗做完就清掉
 *   warm = 1               做過首頁熱身
 * 用法：const P = SN_PROGRESS({ storage, lessons, xp: { read: 10, question: 10 } }) */
(function (root) {
  'use strict';
  const KEY = 'secnovice:v1';
  const empty = () => ({ read: {}, quiz: {} });
  const ymd = (d) => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;

  function createProgress(opt) {
    const storage = opt.storage, key = opt.key || KEY;
    const XP_READ = (opt.xp && opt.xp.read) || 10, XP_Q = (opt.xp && opt.xp.question) || 10;
    const now = opt.now || (() => new Date());
    let lessons = opt.lessons || [];
    let d = empty();
    const subs = [];

    function save() { try { storage.set(key, JSON.stringify(d)); } catch (e) { /* 無痕模式等情況 */ } }
    function changed() { save(); subs.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } }); }

    const status = (id) => (d.quiz[id] && d.quiz[id].done) ? 'done' : d.read[id] ? 'read' : 'new';

    const P = {
      XP_READ, XP_Q,
      load() {
        d = empty();
        try {
          const v = JSON.parse(storage.get(key));
          if (v && typeof v === 'object' && v.read && v.quiz) d = v;
        } catch (e) { /* 忽略損毀資料 */ }
        return P;
      },
      setLessons(ls) { lessons = ls || []; },
      onChange(fn) { subs.push(fn); return () => { const k = subs.indexOf(fn); if (k >= 0) subs.splice(k, 1); }; },

      /* ---- 查詢 ---- */
      status,
      isRead: (id) => !!d.read[id],
      isDone: (id) => status(id) === 'done',
      /* 碰過：上完課或做完測驗（辭典「學過」、模擬考範圍、靶場推薦、地圖路線都用這個） */
      touched: (id) => status(id) !== 'new',
      started: () => Object.keys(d.read).length > 0,
      /* 下一關：第一個還沒完成的；全部完成回傳 null */
      nextLesson() { return lessons.find((l) => status(l.id) !== 'done') || null; },
      /* 一組關卡（路線）的統計 */
      countOf(ls) {
        return { total: ls.length, done: ls.filter((l) => status(l.id) === 'done').length, touched: ls.filter((l) => status(l.id) !== 'new').length };
      },
      quizOf: (id) => d.quiz[id] || null,
      goals: (id) => ((d.goals && d.goals[id]) || []).slice(),
      /* 第 k 件學習目標（從 0 數）打勾了沒：教到那一步就勾；整關上完一律全勾（舊紀錄沒有 goals 也一樣） */
      goalDone: (id, k) => !!d.read[id] || !!(d.goals && d.goals[id] && d.goals[id].includes(k)),
      resume: (id) => Object.assign({}, d.at && d.at[id]),
      warmed: () => !!d.warm,
      xp() {
        let x = 0;
        Object.keys(d.read).forEach((k) => { if (d.read[k]) x += XP_READ; });
        Object.values(d.quiz).forEach((q) => { x += ((q && q.best) || 0) * XP_Q; });
        return x;
      },

      /* ---- 寫入（有變才存、才通知） ---- */
      /* 回傳 true 代表第一次上完 */
      markRead(id) { if (d.read[id]) return false; d.read[id] = true; changed(); return true; },
      markGoal(id, k) {
        const g = d.goals = d.goals || {}, a = g[id] = g[id] || [];
        if (a.includes(k)) return false;
        a.push(k); changed(); return true;
      },
      markWarm() { if (d.warm) return false; d.warm = 1; changed(); return true; },
      /* 記錄停在哪：patch 裡值是 null 的欄位會刪掉；沒有欄位了就整筆清掉 */
      setResume(id, patch) {
        const a = d.at = d.at || {}, v = Object.assign({}, a[id], patch);
        Object.keys(v).forEach((k) => { if (v[k] == null) delete v[k]; });
        if (Object.keys(v).length) a[id] = v; else delete a[id];
        save();
      },
      clearResume(id) { if (d.at && d.at[id]) { delete d.at[id]; save(); } },
      /* 測驗做完：保留最好成績；回傳這次多拿的 XP（只算比上次多答對的題數） */
      recordQuiz(id, correct, total) {
        const prev = d.quiz[id], before = prev ? prev.best || 0 : 0;
        const best = Math.max(before, correct);
        d.quiz[id] = { best, total, done: true, last: correct, at: (prev && prev.at) || ymd(now()) };
        if (d.at && d.at[id]) delete d.at[id];
        changed();
        return (best - before) * XP_Q;
      },
      reset() { d = empty(); changed(); }
    };
    return P;
  }

  /* 儲存體 adapter：get(key) → 字串或 null、set(key, 字串) */
  createProgress.localStorage = () => ({
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => localStorage.setItem(k, v)
  });
  createProgress.memory = (init) => {
    const m = Object.assign({}, init);
    return { get: (k) => (k in m ? m[k] : null), set: (k, v) => { m[k] = String(v); }, dump: () => m };
  };
  createProgress.KEY = KEY;

  if (typeof module !== 'undefined' && module.exports) module.exports = createProgress;
  else root.SN_PROGRESS = createProgress;
})(typeof window !== 'undefined' ? window : globalThis);
