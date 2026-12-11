/* 模擬終端機（E1）：純前端的假主機，給 Linux 路線（還有之後的 SOC 路線）用
 *
 * 主機資料放在 js/data/machines.js 的 window.TERM_MACHINES；每次打開終端機都會複製一份新的，
 * 讀者在裡面 rm、kill、chmod 都只影響這一份，不會帶到下一步或下一題。
 *
 * 提供三樣東西（寫法見 EXTENDING.md）：
 *   上課步驟 terminal：{ kind: 'terminal', machine, cwd, say, tasks: [{ goal, fill, hint, cmd, out, test, note }], good }
 *   測驗題型 cmd：    { type: 'cmd', q, machine, cwd, pre, answer, accept, want, test, explain }
 *   內容區塊 tty：    { type: 'tty', lines: ['$ ls', 'note.txt'], prompt, caption }
 *
 * 判斷「做對了沒」的三種寫法（任何一種成立就算對）：
 *   cmd / accept  指令本身：字串（空白會先整理過）或正規表示式；指令要成功執行（沒有錯誤）才算
 *   out / want    輸出結果：正規表示式，比對指令印出來的內容
 *   test          函式 (api, res, line) => 布林；api 可以查目前資料夾、檔案權限、行程還在不在
 */
(function () {
  'use strict';
  const SN = window.SECNOVICE = window.SECNOVICE || {};
  ['quiz', 'steps', 'blocks'].forEach((k) => { SN[k] = SN[k] || {}; });

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).trim().replace(/\s+/g, ' ');
  const lines = (s) => (s === '' || s == null ? [] : String(s).split('\n'));
  const pad = (s, n) => String(s).padEnd(n);
  const lpad = (s, n) => String(s).padStart(n);

  /* ================= 路徑 ================= */
  const parent = (p) => (p === '/' ? null : p.slice(0, p.lastIndexOf('/')) || '/');
  const base = (p) => (p === '/' ? '/' : p.slice(p.lastIndexOf('/') + 1));
  const join = (a, b) => (a === '/' ? '/' + b : a + '/' + b);
  function globRe(g) { return new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); }

  /* ================= 主機 ================= */
  function Machine(name, cwd) {
    const src = (window.TERM_MACHINES || {})[name];
    if (!src) { console.warn('[SecNovice] 找不到模擬主機：', name); }
    const d = JSON.parse(JSON.stringify(src || { host: 'localhost', user: 'user', home: '/home/user', files: {} }));
    const m = {
      d, name, user: d.user, host: d.host, home: d.home, groups: d.groups || [d.user],
      cwd: cwd || d.cwd || d.home, prev: null, hist: [], files: {}, dirs: { '/': {} },
      procs: d.procs || [], sockets: d.sockets || [], svc: d.services || {}, cron: d.cron || {}, fw: []
    };
    Object.entries(d.files || {}).forEach(([p, n]) => {
      if (n && n.dir) m.dirs[p] = n; else m.files[p] = typeof n === 'string' ? { c: n } : n;
    });
    Object.keys(m.files).concat(Object.keys(m.dirs)).forEach((p) => {
      let q = parent(p); while (q && !m.dirs[q]) { m.dirs[q] = {}; q = parent(q); }
    });
    if (!m.dirs[m.cwd]) m.cwd = m.home;
    return m;
  }
  const node = (m, p) => m.files[p] || m.dirs[p];
  const isDir = (m, p) => !!m.dirs[p];
  function meta(m, p) {
    const n = node(m, p) || {}, dir = isDir(m, p);
    const o = n.o || 'root';
    return {
      mode: n.m || (dir ? 'drwxr-xr-x' : '-rw-r--r--'), owner: o, group: n.g || o,
      date: n.d || m.d.date0 || 'Nov 18 10:00',
      size: dir ? 4096 : (n.s != null ? n.s : new TextEncoder().encode(n.c || '').length)
    };
  }
  /* 依 rwx 判斷權限：主人看第 1 組、同群組看第 2 組、其他人看第 3 組；root 一律通過 */
  function can(m, p, bit, root) {
    if (root) return true;
    const t = meta(m, p), who = t.owner === m.user ? 0 : m.groups.includes(t.group) ? 1 : 2;
    return t.mode[1 + who * 3 + 'rwx'.indexOf(bit)] !== '-';
  }
  function resolve(m, p) {
    if (p == null || p === '') return m.cwd;
    p = String(p);
    if (p === '~' || p.startsWith('~/')) p = m.home + p.slice(1);
    if (!p.startsWith('/')) p = join(m.cwd, p);
    const out = [];
    p.split('/').forEach((s) => { if (!s || s === '.') return; if (s === '..') out.pop(); else out.push(s); });
    return '/' + out.join('/');
  }
  function kids(m, dir) {
    const set = new Set();
    Object.keys(m.files).concat(Object.keys(m.dirs)).forEach((p) => { if (p !== '/' && parent(p) === dir) set.add(base(p)); });
    return [...set].sort((a, b) => a.replace(/^\./, '').localeCompare(b.replace(/^\./, '')));
  }
  /* 能不能走到這個路徑：一路上的每個資料夾都要有 x 權限 */
  function reach(m, p, root) {
    let q = parent(p);
    while (q) { if (!can(m, q, 'x', root)) return false; q = parent(q); }
    return true;
  }
  const disp = (m) => (m.cwd === m.home ? '~' : m.cwd.startsWith(m.home + '/') ? '~' + m.cwd.slice(m.home.length) : m.cwd);
  const prompt = (m) => `${m.user}@${m.host}:${disp(m)}$`;
  function fakeHash(s, n) {
    let out = '', h = 2166136261;
    for (let k = 0; out.length < n; k++) {
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i) + k; h = Math.imul(h, 16777619) >>> 0; }
      out += h.toString(16).padStart(8, '0');
    }
    return out.slice(0, n);
  }
  function modeFrom(old, spec) {
    const dirCh = old[0];
    if (/^[0-7]{3,4}$/.test(spec)) {
      return dirCh + spec.slice(-3).split('').map((d) => { d = +d; return (d & 4 ? 'r' : '-') + (d & 2 ? 'w' : '-') + (d & 1 ? 'x' : '-'); }).join('');
    }
    const mm = spec.match(/^([ugoa]*)([+\-=])([rwx]+)$/);
    if (!mm) return null;
    const who = (mm[1] || 'a').replace('a', 'ugo'), bits = old.slice(1).split('');
    'ugo'.split('').forEach((w, gi) => {
      if (!who.includes(w)) return;
      'rwx'.split('').forEach((b, bi) => {
        const i = gi * 3 + bi;
        if (mm[2] === '=') bits[i] = mm[3].includes(b) ? b : '-';
        else if (mm[3].includes(b)) bits[i] = mm[2] === '+' ? b : '-';
      });
    });
    return dirCh + bits.join('');
  }

  /* ================= 指令說明（--help） ================= */
  const HELP = {
    pwd: '用法：pwd\n印出你現在所在的資料夾（Print Working Directory）。',
    ls: '用法：ls [選項] [路徑]\n列出資料夾裡有什麼。\n  -l   詳細資料：權限、擁有者、大小、修改時間\n  -a   連「.」開頭的隱藏檔也列出來\n  -h   大小用 K、M 顯示（模擬環境不影響）',
    cd: '用法：cd [路徑]\n走到別的資料夾。\n  cd /var/log   絕對路徑，從最上層 / 開始\n  cd ..         回到上一層\n  cd ~ 或 cd    回到自己的家目錄\n  cd -          回到上一個去過的地方',
    cat: '用法：cat 檔案...\n把檔案內容整份印出來。檔案很長時，可以改用 less，或搭配 head、tail、grep。',
    less: '用法：less 檔案\n一頁一頁看檔案（真的主機上用方向鍵翻頁、按 q 離開；模擬環境會直接印出全部）。',
    head: '用法：head [-n 行數] [檔案]\n只看開頭幾行，預設 10 行。',
    tail: '用法：tail [-n 行數] [檔案]\n只看最後幾行，預設 10 行。看 Log 最新的紀錄很常用。\n  -f   持續顯示新寫進來的內容（模擬環境不支援）',
    grep: '用法：grep [選項] 關鍵字 [檔案...]\n只留下含有關鍵字的行。沒給檔案時，處理管線 | 傳進來的內容。\n  -i   不分大小寫\n  -v   反過來，留下「不含」關鍵字的行\n  -n   顯示行號\n  -c   只顯示有幾行符合\n  -E   關鍵字用延伸正規表示式，例如 "Failed|Invalid"',
    wc: '用法：wc [-l|-w|-c] [檔案]\n計算行數（-l）、字數（-w）、位元組數（-c）。',
    sort: '用法：sort [-r] [-n] [-u] [檔案]\n把每一行排序。-r 反過來、-n 照數字大小、-u 去掉重複。',
    cut: '用法：cut -d 分隔符號 -f 第幾欄 [檔案]\n每一行只取出某幾欄。例如 CSV 用逗號分隔：cut -d, -f3 alerts.csv 取第 3 欄。',
    uniq: '用法：uniq [-c]\n把「相鄰」的重複行合併成一行，-c 會在前面標出出現幾次。通常先 sort 再 uniq。',
    find: '用法：find [起點] [條件]\n在資料夾底下一層一層找檔案。\n  -name "*.sh"   檔名符合\n  -type f / d    只找檔案 / 只找資料夾\n  -user 帳號     擁有者是誰\n  -perm 777      權限剛好是 777\n  -perm -o+w     其他人可以寫入（最容易被加料的檔案）',
    whoami: '用法：whoami\n印出你現在是用哪個帳號。',
    id: '用法：id [帳號]\n顯示帳號的 UID、GID，以及屬於哪些群組。',
    sudo: '用法：sudo 指令\n用 root（房東）的身分執行後面那個指令。只有在 sudo 群組裡的人可以用，而且每次都會留下紀錄。\n  sudo -l   看看自己被允許用 sudo 做什麼',
    last: '用法：last [帳號]\n列出最近的登入紀錄：誰、從哪個 IP、什麼時候、待了多久。',
    ps: '用法：ps aux\n拍一張「現在有哪些程式在跑」的快照。\n  a  所有使用者的   u  顯示是誰在跑   x  連沒有終端機的背景程式也列出來',
    top: '用法：top\n即時顯示最吃 CPU、記憶體的程式（真的 top 會一直更新，按 q 離開）。',
    ss: '用法：ss [選項]\n列出網路連線。\n  -t  TCP   -u  UDP   -l  只列出「在等人連進來」的（LISTEN）\n  -n  直接顯示數字，不轉成名稱   -p  顯示是哪個程式（看別人的程式要 sudo）\n  -a  全部都列出來\n常用：ss -tulpn（開了哪些門）、sudo ss -tnp（現在跟誰連線）',
    kill: '用法：kill [-9] PID\n叫某個程式停下來。PID 用 ps 或 top 查。-9 是強制停止。\n⚠️ 停掉之前，先把證據存下來。',
    crontab: '用法：crontab -l [-u 帳號]\n列出排程（定時自動執行的工作）。\n  -l   列出   -u   指定帳號（看別人的要 sudo）   -r   刪除整份排程',
    systemctl: '用法：systemctl 動作 服務名稱\n管理系統服務。\n  status    看狀態\n  stop      停止\n  disable   取消開機自動啟動\n  list-unit-files --type=service   列出所有服務',
    sha256sum: '用法：sha256sum 檔案\n計算檔案的 SHA-256 雜湊值（檔案的指紋），可以拿去比對是不是已知的惡意程式。',
    md5sum: '用法：md5sum 檔案\n計算 MD5 雜湊值。MD5 已經不夠安全，比對惡意程式時建議用 sha256sum。',
    file: '用法：file 檔案\n判斷檔案是什麼類型（文字檔、程式、腳本……），不看副檔名。',
    strings: '用法：strings 檔案\n從二進位檔裡挑出看得懂的文字，常用來找程式裡藏的網址、IP。',
    chmod: '用法：chmod 權限 檔案\n修改權限，例如 chmod 755 a.sh、chmod o-w a.sh（拿掉其他人的寫入權限）。\n只有檔案主人或 root 可以改。',
    cp: '用法：cp 來源 目的地\n複製檔案。',
    mkdir: '用法：mkdir [-p] 資料夾\n建立資料夾。-p 會連中間不存在的資料夾一起建。',
    rm: '用法：rm [-r] [-f] 檔案\n刪除檔案。-r 連資料夾一起刪，-f 不詢問。\n⚠️ Linux 沒有資源回收筒，刪了就沒了。',
    userdel: '用法：userdel 帳號\n刪除帳號（要 root）。',
    passwd: '用法：passwd -l 帳號\n鎖住帳號的密碼，讓它不能再用密碼登入（要 root）。',
    ufw: '用法：ufw deny from IP\n防火牆：擋掉某個 IP（要 root）。\n  ufw status   看目前的規則',
    pgrep: '用法：pgrep 名稱\n找出名稱符合的程式 PID。',
    echo: '用法：echo 文字\n把後面的文字印出來。',
    history: '用法：history\n列出你打過的指令。',
    clear: '用法：clear\n把畫面清乾淨。',
    uname: '用法：uname -a\n顯示作業系統和核心版本。',
    uptime: '用法：uptime\n顯示開機多久、目前負載（load average）。',
    date: '用法：date\n顯示現在時間。',
    hostname: '用法：hostname\n顯示主機名稱。',
    w: '用法：w\n顯示現在有誰登入、在做什麼。',
    help: '用法：help\n列出模擬終端機認得的指令。'
  };

  /* ================= 指令 ================= */
  const R = (out = '', err = '', code = 0, extra) => Object.assign({ out, err, code }, extra || {});
  const ERR = (err, code = 1) => R('', err, code);
  function flagsOf(args) {
    const f = new Set(), rest = [];
    args.forEach((a) => { if (/^-[a-zA-Z]+$/.test(a)) a.slice(1).split('').forEach((c) => f.add(c)); else rest.push(a); });
    return { f, rest };
  }
  function readFile(m, p, io, cmd, label) {
    const ap = resolve(m, p), n = node(m, ap);
    if (!reach(m, ap, io.root)) return { err: `${cmd}: ${label || p}: Permission denied` };
    if (!n) return { err: `${cmd}: ${label || p}: No such file or directory` };
    if (isDir(m, ap)) return { err: `${cmd}: ${label || p}: Is a directory` };
    if (!can(m, ap, 'r', io.root)) return { err: `${cmd}: ${label || p}: Permission denied` };
    return { text: n.c || '', path: ap, node: n };
  }
  /* 讀檔或讀管線：沒給檔名就用前一個指令的輸出 */
  function inputs(m, files, io, cmd) {
    if (!files.length) return { parts: [{ text: io.stdin == null ? '' : io.stdin }], errs: [] };
    const parts = [], errs = [];
    files.forEach((f) => { const r = readFile(m, f, io, cmd); if (r.err) errs.push(r.err); else parts.push({ text: r.text, name: f }); });
    return { parts, errs };
  }
  const writable = (m, p, root) => (node(m, p) ? can(m, p, 'w', root) : can(m, parent(p), 'w', root) && can(m, parent(p), 'x', root));

  function procLine(p, fmt) {
    if (fmt === 'ef') return `${pad(p.u, 9)}${lpad(p.pid, 5)} ${lpad(p.ppid || 1, 5)}  ${lpad(Math.round(p.cpu), 2)} ${pad(p.start, 5)} ${pad(p.tty, 8)} ${lpad(p.time, 8)} ${p.cmd}`;
    return `${pad(p.u, 9)}${lpad(p.pid, 5)} ${lpad(p.cpu.toFixed(1), 4)} ${lpad(p.mem.toFixed(1), 4)} ${lpad(p.vsz, 7)} ${lpad(p.rss, 6)} ${pad(p.tty, 8)} ${pad(p.stat, 4)} ${pad(p.start, 5)} ${lpad(p.time, 7)} ${p.cmd}`;
  }
  const svcName = (s) => String(s || '').replace(/\.service$/, '');

  const CMDS = {
    pwd: (a, io, m) => R(m.cwd),
    whoami: (a, io, m) => R(io.root ? 'root' : m.user),
    hostname: (a, io, m) => R(m.host),
    id: (a, io, m) => R(io.root && !a[0] ? 'uid=0(root) gid=0(root) groups=0(root)' : (m.d.ids || {})[a[0] || m.user] || `id: '${a[0]}': no such user`),
    uname: (a, io, m) => R(a.includes('-a') ? m.d.uname : 'Linux'),
    uptime: (a, io, m) => R(m.d.uptime || ''),
    date: (a, io, m) => R(m.d.now || ''),
    w: (a, io, m) => R(m.d.w || ''),
    who: (a, io, m) => R(m.d.who || ''),
    echo: (a, io, m) => R(a.join(' ')),
    clear: () => R('', '', 0, { clear: true }),
    history: (a, io, m) => R(m.hist.map((h, k) => `${lpad(k + 1, 5)}  ${h}`).join('\n')),
    help: () => R('模擬終端機認得這些指令（每個都可以加 --help 看說明）：\n\n'
      + '  看位置和檔案：pwd  ls  cd  cat  less  head  tail  file  strings\n'
      + '  篩選和統計：  grep  wc  sort  uniq  cut  find\n'
      + '  帳號和登入：  whoami  id  last  w  sudo\n'
      + '  行程和連線：  ps  top  ss  pgrep  kill\n'
      + '  排程和服務：  crontab  systemctl\n'
      + '  證據和處理：  sha256sum  md5sum  cp  mkdir  chmod  rm  userdel  passwd  ufw\n'
      + '  其他：        echo  history  clear  uname  uptime  date  hostname\n\n'
      + '  另外支援：管線 |、存成檔案 > 和 >>、接續執行 ; 和 &&'),
    man: (a) => ERR(`模擬環境沒有安裝 man。可以改打「${a[0] || '指令'} --help」看說明。`),
    nano: () => ERR('模擬環境不能開文字編輯器。真的主機上可以用 nano 或 vim 修改檔案。'),
    ssh: (a, io, m) => ERR(`你已經連在 ${m.host} 上了（模擬環境不能再連到別台主機）。`),
    exit: () => R('logout（模擬環境：其實沒有真的斷線，可以繼續打）'),
    su: () => ERR('模擬環境不開放切換成 root。請在單一指令前面加 sudo，例如 sudo cat /etc/shadow。'),
    netstat: () => ERR('bash: netstat: command not found\n（新版的 Linux 預設沒裝 netstat，改用 ss，例如 ss -tulpn）', 127),

    cd(a, io, m) {
      let t = a[0];
      if (t === '-') { if (!m.prev) return ERR('bash: cd: OLDPWD not set'); t = m.prev; }
      const p = t == null ? m.home : resolve(m, t);
      if (!node(m, p)) return ERR(`bash: cd: ${t}: No such file or directory`);
      if (!isDir(m, p)) return ERR(`bash: cd: ${t}: Not a directory`);
      if (!reach(m, p, false) || !can(m, p, 'x', false)) return ERR(`bash: cd: ${t}: Permission denied`);
      m.prev = m.cwd; m.cwd = p;
      return R(a[0] === '-' ? p : '');
    },

    ls(a, io, m) {
      const { f, rest } = flagsOf(a);
      const long = f.has('l'), all = f.has('a') || f.has('A');
      const targets = rest.length ? rest : ['.'];
      const out = [], html = [], errs = [];
      const ent = (p, name) => {
        const t = meta(m, p), dir = isDir(m, p), exe = !dir && /x/.test(t.mode.slice(1));
        const cls = dir ? 't-dir' : exe ? 't-exe' : '';
        const nm = cls ? `<span class="${cls}">${esc(name)}</span>` : esc(name);
        if (!long) return { t: name, h: nm };
        const pre = `${t.mode} ${lpad(dir ? 2 : 1, 2)} ${pad(t.owner, 8)} ${pad(t.group, 8)} ${lpad(t.size, 6)} ${t.date} `;
        return { t: pre + name, h: esc(pre) + nm };
      };
      const dirsList = [], filesList = [];
      targets.forEach((tg) => {
        const p = resolve(m, tg);
        if (!node(m, p) || !reach(m, p, io.root)) { errs.push(`ls: cannot access '${tg}': ${node(m, p) ? 'Permission denied' : 'No such file or directory'}`); return; }
        (isDir(m, p) ? dirsList : filesList).push({ tg, p });
      });
      const emit = (items) => {
        if (long || !io.tty) { items.forEach((x) => { out.push(x.t); html.push(x.h); }); }
        else if (items.length) { out.push(items.map((x) => x.t).join('  ')); html.push(items.map((x) => x.h).join('  ')); }
      };
      emit(filesList.map((x) => ent(x.p, x.tg)));
      dirsList.forEach((x, k) => {
        if (!can(m, x.p, 'r', io.root)) { errs.push(`ls: cannot open directory '${x.tg}': Permission denied`); return; }
        if (dirsList.length + filesList.length > 1) { if (out.length) { out.push(''); html.push(''); } out.push(x.tg + ':'); html.push(esc(x.tg) + ':'); }
        let names = kids(m, x.p).filter((n) => all || !n.startsWith('.'));
        const items = names.map((n) => ent(join(x.p, n), n));
        if (all) { items.unshift(ent(x.p, '.'), ent(parent(x.p) || '/', '..')); }
        if (long) { out.push(`total ${items.length * 4}`); html.push(`total ${items.length * 4}`); }
        emit(items);
      });
      return R(out.join('\n'), errs.join('\n'), errs.length ? 2 : 0, { html: html.join('\n') });
    },

    cat(a, io, m) {
      const files = a.filter((x) => !/^-/.test(x));
      const { parts, errs } = inputs(m, files, io, 'cat');
      return R(parts.map((p) => p.text).join('\n'), errs.join('\n'), errs.length ? 1 : 0);
    },
    less(a, io, m) { return CMDS.cat(a, io, m); },
    more(a, io, m) { return CMDS.cat(a, io, m); },

    head(a, io, m, tail) {
      let n = 10; const files = [];
      for (let i = 0; i < a.length; i++) {
        if (a[i] === '-n') n = +a[++i];
        else if (/^-n\d+$/.test(a[i])) n = +a[i].slice(2);
        else if (/^-\d+$/.test(a[i])) n = +a[i].slice(1);
        else if (a[i] === '-f') { /* 不支援，下面提示 */ }
        else files.push(a[i]);
      }
      if (!(n >= 0)) return ERR(`${tail ? 'tail' : 'head'}: invalid number of lines`);
      const { parts, errs } = inputs(m, files, io, tail ? 'tail' : 'head');
      const out = parts.map((p) => {
        const ls = lines(p.text), cut = tail ? ls.slice(Math.max(0, ls.length - n)) : ls.slice(0, n);
        return (parts.length > 1 ? `==> ${p.name} <==\n` : '') + cut.join('\n');
      }).join('\n\n');
      const note = tail && a.includes('-f') ? '（模擬環境不支援 -f 持續追蹤，先顯示最後幾行）' : '';
      return R(out, errs.join('\n'), errs.length ? 1 : 0, { note });
    },
    tail(a, io, m) { return CMDS.head(a, io, m, true); },

    grep(a, io, m) {
      const f = new Set(); const rest = [];
      a.forEach((x) => { if (/^-[a-zA-Z]+$/.test(x) && !rest.length) x.slice(1).split('').forEach((c) => f.add(c)); else rest.push(x); });
      if (!rest.length) return ERR('用法：grep [選項] 關鍵字 [檔案...]（打 grep --help 看說明）', 2);
      const pat = rest[0], files = rest.slice(1);
      if (!files.length && io.stdin == null) return ERR('grep：沒有給檔案，也沒有從管線 | 傳東西進來。在後面加上檔名，例如 grep Failed /var/log/auth.log', 2);
      let re;
      try { re = new RegExp(f.has('E') ? pat : pat.replace(/\\\|/g, '|'), f.has('i') ? 'i' : ''); } catch (e) { re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), f.has('i') ? 'i' : ''); }
      const { parts, errs } = inputs(m, files, io, 'grep');
      const out = []; let total = 0;
      parts.forEach((p) => {
        let c = 0;
        lines(p.text).forEach((ln, k) => {
          if (re.test(ln) === f.has('v')) return;
          c++;
          if (!f.has('c')) out.push((files.length > 1 ? p.name + ':' : '') + (f.has('n') ? (k + 1) + ':' : '') + ln);
        });
        total += c;
        if (f.has('c')) out.push((files.length > 1 ? p.name + ':' : '') + c);
      });
      return R(out.join('\n'), errs.join('\n'), errs.length ? 2 : total ? 0 : 1);
    },

    wc(a, io, m) {
      const { f, rest } = flagsOf(a);
      const { parts, errs } = inputs(m, rest, io, 'wc');
      const out = parts.map((p) => {
        const t = p.text, l = t === '' ? 0 : lines(t).length, w = t.split(/\s+/).filter(Boolean).length, c = new TextEncoder().encode(t).length + (t ? 1 : 0);
        const nums = f.size ? [f.has('l') && l, f.has('w') && w, f.has('c') && c].filter((x) => x !== false) : [l, w, c];
        return nums.join(' ') + (p.name ? ' ' + p.name : '');
      });
      return R(out.join('\n'), errs.join('\n'), errs.length ? 1 : 0);
    },
    sort(a, io, m) {
      const { f, rest } = flagsOf(a);
      const { parts, errs } = inputs(m, rest, io, 'sort');
      let ls = parts.flatMap((p) => lines(p.text));
      ls.sort(f.has('n') ? (x, y) => parseFloat(x) - parseFloat(y) : (x, y) => (x < y ? -1 : x > y ? 1 : 0));
      if (f.has('r')) ls.reverse();
      if (f.has('u')) ls = ls.filter((x, i) => ls.indexOf(x) === i);
      return R(ls.join('\n'), errs.join('\n'));
    },
    cut(a, io, m) {
      let d = '\t', f = null; const files = [];
      for (let i = 0; i < a.length; i++) {
        if (a[i] === '-d') d = a[++i]; else if (/^-d./.test(a[i])) d = a[i].slice(2);
        else if (a[i] === '-f') f = a[++i]; else if (/^-f./.test(a[i])) f = a[i].slice(2);
        else files.push(a[i]);
      }
      if (!f) return ERR('cut: you must specify a list of bytes, characters, or fields（例如 cut -d, -f3 檔案）');
      const want = new Set();
      f.split(',').forEach((x) => { const r = x.split('-').map(Number); if (r.length === 2) { for (let n = r[0] || 1; n <= (r[1] || 99); n++) want.add(n); } else want.add(r[0]); });
      const { parts, errs } = inputs(m, files, io, 'cut');
      const out = parts.flatMap((p) => lines(p.text)).map((ln) => ln.split(d).filter((_, i) => want.has(i + 1)).join(d));
      return R(out.join('\n'), errs.join('\n'), errs.length ? 1 : 0);
    },
    uniq(a, io, m) {
      const { f, rest } = flagsOf(a);
      const { parts } = inputs(m, rest, io, 'uniq');
      const out = [];
      parts.flatMap((p) => lines(p.text)).forEach((ln) => {
        const last = out[out.length - 1];
        if (last && last.t === ln) last.n++; else out.push({ t: ln, n: 1 });
      });
      return R(out.map((x) => (f.has('c') ? lpad(x.n, 7) + ' ' : '') + x.t).join('\n'));
    },

    find(a, io, m) {
      let i = 0; const starts = [];
      while (i < a.length && !a[i].startsWith('-')) starts.push(a[i++]);
      if (!starts.length) starts.push('.');
      const conds = [];
      for (; i < a.length; i++) {
        const k = a[i], v = a[i + 1];
        if (k === '-name' || k === '-iname') { const re = globRe(v || ''); conds.push((p) => (k === '-iname' ? new RegExp(re.source, 'i') : re).test(base(p))); i++; }
        else if (k === '-type') { conds.push((p) => (v === 'd' ? isDir(m, p) : v === 'l' ? meta(m, p).mode[0] === 'l' : !isDir(m, p) && meta(m, p).mode[0] !== 'l')); i++; }
        else if (k === '-user') { conds.push((p) => meta(m, p).owner === v); i++; }
        else if (k === '-perm') {
          const want = v || '';
          if (/^[0-7]{3}$/.test(want)) conds.push((p) => meta(m, p).mode.slice(1) === modeFrom('-rwxrwxrwx', want).slice(1));
          else if (/^-?o\+w$|^-0*002$|^-o=w$/.test(want)) conds.push((p) => meta(m, p).mode[8] === 'w');
          else if (/^-?[0-7]{3}$/.test(want)) { const need = modeFrom('----------', want.replace('-', '')); conds.push((p) => need.slice(1).split('').every((c, j) => c === '-' || meta(m, p).mode[j + 1] !== '-')); }
          i++;
        } else if (k === '-mtime' || k === '-mmin' || k === '-newer' || k === '-size') { i++; }
        else if (k === '-ls' || k === '-print') { /* 預設就會印 */ }
        else return ERR(`find: unknown predicate '${k}'`);
      }
      const out = [], errs = [];
      starts.forEach((s) => {
        const sp = resolve(m, s);
        if (!node(m, sp)) { errs.push(`find: '${s}': No such file or directory`); return; }
        const show = (p) => (s.startsWith('/') ? p : s.replace(/\/$/, '') + p.slice(sp.length) || s);
        const walk = (p) => {
          if (conds.every((c) => c(p))) out.push(show(p));
          if (!isDir(m, p)) return;
          if (!can(m, p, 'r', io.root) || !can(m, p, 'x', io.root)) { errs.push(`find: '${show(p)}': Permission denied`); return; }
          kids(m, p).forEach((n) => walk(join(p, n)));
        };
        walk(sp);
      });
      return R(out.join('\n'), errs.join('\n'), errs.length ? 1 : 0);
    },

    file(a, io, m) {
      const out = [];
      a.forEach((x) => {
        const p = resolve(m, x), n = node(m, p);
        if (!n) out.push(`${x}: cannot open \`${x}' (No such file or directory)`);
        else if (isDir(m, p)) out.push(`${x}: directory`);
        else if (n.ft) out.push(`${x}: ${n.ft}`);
        else if (!can(m, p, 'r', io.root)) out.push(`${x}: regular file, no read permission`);
        else if (/^#!.*(bash|sh)/.test(n.c || '')) out.push(`${x}: Bourne-Again shell script, ASCII text executable`);
        else out.push(`${x}: ${/[^\x00-\x7f]/.test(n.c || '') ? 'Unicode text, UTF-8 text' : 'ASCII text'}`);
      });
      return R(out.join('\n'));
    },
    strings(a, io, m) {
      const r = readFile(m, a[0] || '', io, 'strings');
      if (r.err) return ERR(r.err);
      return R(r.node.strs || String(r.text).split(/[^\x20-\x7e]+/).filter((s) => s.length >= 4).join('\n'));
    },
    sha256sum(a, io, m, md5) {
      const out = [], errs = [];
      a.forEach((x) => {
        const r = readFile(m, x, io, md5 ? 'md5sum' : 'sha256sum');
        if (r.err) errs.push(r.err);
        else out.push(`${(md5 ? r.node.md5 : r.node.sha) || fakeHash((r.node.c || '') + r.path, md5 ? 32 : 64)}  ${x}`);
      });
      return R(out.join('\n'), errs.join('\n'), errs.length ? 1 : 0);
    },
    md5sum(a, io, m) { return CMDS.sha256sum(a, io, m, true); },

    sudo(a, io, m) {
      if (!a.length) return ERR('usage: sudo command（在想用 root 身分執行的指令前面加 sudo）');
      if (!m.groups.includes('sudo') && !m.groups.includes('wheel')) return ERR(`${m.user} is not in the sudoers file.  This incident will be reported.`);
      if (a[0] === '-l') return R(m.d.sudoL || '');
      if (a[0] === '-i' || a[0] === '-s' || a[0] === 'su' || a[0] === 'bash') return CMDS.su();
      return exec(a, Object.assign({}, io, { root: true }), m);
    },

    last(a, io, m) {
      let ls = lines(m.d.last || '');
      const { rest } = flagsOf(a.filter((x, k) => !(a[k - 1] === '-n') && x !== '-n'));
      const ni = a.indexOf('-n');
      if (rest[0]) ls = ls.filter((l) => l.startsWith(rest[0] + ' ') || !l.trim() || l.startsWith('wtmp'));
      if (ni >= 0) { const n = +a[ni + 1]; const body = ls.filter((l) => l.trim() && !l.startsWith('wtmp')).slice(0, n); ls = body.concat(['', lines(m.d.last || '').slice(-1)[0]]); }
      return R(ls.join('\n'));
    },

    ps(a, io, m) {
      const sortCpu = a.some((x) => /^--sort=-?(%cpu|pcpu)$/.test(x));
      const procs = sortCpu ? m.procs.slice().sort((x, y) => y.cpu - x.cpu) : m.procs;
      a = a.filter((x) => !x.startsWith('--sort'));
      const opt = a.join(' ').replace(/^-(aux)$/, '$1');
      if (!a.length) {
        const mine = m.procs.filter((p) => p.u === m.user && p.tty !== '?');
        return R(['    PID TTY          TIME CMD'].concat(mine.map((p) => `${lpad(p.pid, 7)} ${pad(p.tty, 12)} 00:00:00 ${p.comm}`)).join('\n'));
      }
      if (/^-?ef$|^-e$/.test(opt)) return R(['UID          PID    PPID  C STIME TTY          TIME CMD'].concat(procs.map((p) => procLine(p, 'ef'))).join('\n'));
      if (/^(aux|auxf|-A|ax)$/.test(opt)) return R(['USER       PID %CPU %MEM     VSZ    RSS TTY      STAT START    TIME COMMAND'].concat(procs.map((p) => procLine(p))).join('\n'));
      return ERR('模擬環境的 ps 支援：ps、ps aux、ps -ef');
    },
    top(a, io, m) {
      const ps = m.procs.slice().sort((x, y) => y.cpu - x.cpu).slice(0, 10);
      const cpu = Math.min(99.3, ps.reduce((s, p) => s + p.cpu, 0));
      const head = (m.d.topHead || '').replace('{CPU}', cpu.toFixed(1)).replace('{IDLE}', (100 - cpu).toFixed(1)).replace('{TASKS}', m.procs.length + 102);
      const body = ps.map((p) => `${lpad(p.pid, 7)} ${pad(p.u, 9)} 20   0 ${lpad(p.vsz, 7)} ${lpad(p.rss, 6)} ${lpad(Math.round(p.rss / 4), 6)} ${p.stat[0]} ${lpad(p.cpu.toFixed(1), 5)} ${lpad(p.mem.toFixed(1), 5)} ${lpad(p.time, 9)} ${p.comm}`);
      return R(head + '\n\n    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND\n' + body.join('\n'), '', 0,
        { note: '真的 top 會每 3 秒更新一次畫面，按 q 離開；模擬環境只顯示一個畫面。' });
    },
    pgrep(a, io, m) {
      const { f, rest } = flagsOf(a);
      if (!rest[0]) return ERR('pgrep: no matching criteria specified');
      const hit = m.procs.filter((p) => (f.has('f') ? p.cmd.includes(rest[0]) : f.has('x') ? p.comm === rest[0] : p.comm.includes(rest[0])));
      return R(hit.map((p) => (f.has('a') || f.has('l') ? `${p.pid} ${f.has('a') ? p.cmd : p.comm}` : p.pid)).join('\n'), '', hit.length ? 0 : 1);
    },
    kill(a, io, m) {
      const pids = a.filter((x) => !/^-/.test(x));
      if (!pids.length) return ERR('kill: usage: kill [-s sigspec | -n signum | -sigspec] pid（PID 用 ps aux 或 top 查）');
      const errs = [];
      pids.forEach((x) => {
        const i = m.procs.findIndex((p) => String(p.pid) === x);
        if (i < 0) errs.push(`bash: kill: (${x}) - No such process`);
        else if (!io.root && m.procs[i].u !== m.user) errs.push(`bash: kill: (${x}) - Operation not permitted`);
        else m.procs.splice(i, 1);
      });
      return R('', errs.join('\n'), errs.length ? 1 : 0);
    },
    pkill(a, io, m) {
      const name = a.filter((x) => !/^-/.test(x))[0];
      const hit = m.procs.filter((p) => p.comm.includes(name || '\u0000'));
      if (!hit.length) return R('', '', 1);
      if (!io.root && hit.some((p) => p.u !== m.user)) return ERR(`pkill: killing pid ${hit[0].pid} failed: Operation not permitted`);
      m.procs = m.procs.filter((p) => !hit.includes(p));
      return R();
    },
    killall(a, io, m) { return CMDS.pkill(a, io, m); },

    ss(a, io, m) {
      const { f } = flagsOf(a);
      const tcp = f.has('t') || !f.has('u'), udp = f.has('u');
      const rows = m.sockets.filter((s) => (s.proto === 'udp' ? udp : tcp))
        .filter((s) => (f.has('a') ? true : f.has('l') ? s.st === 'LISTEN' || s.st === 'UNCONN' : s.st !== 'LISTEN' && s.st !== 'UNCONN'))
        .filter((s) => !s.pid || m.procs.some((p) => p.pid === s.pid));
      const showNet = f.has('l') || f.has('a') || udp;
      const procOf = (s) => {
        if (!f.has('p') || !s.pid) return '';
        const p = m.procs.find((x) => x.pid === s.pid);
        if (!p || (!io.root && p.u !== m.user)) return '';
        return `users:(("${p.comm}",pid=${p.pid},fd=${s.fd || 3}))`;
      };
      const head = `${showNet ? 'Netid ' : ''}State      Recv-Q Send-Q   Local Address:Port      Peer Address:Port  ${f.has('p') ? 'Process' : ''}`.trimEnd();
      const body = rows.map((s) => `${showNet ? pad(s.proto, 6) : ''}${pad(s.st, 10)} ${lpad(0, 6)} ${lpad(s.sq || 0, 6)} ${lpad(s.local, 20)} ${lpad(s.peer, 22)}  ${procOf(s)}`.trimEnd());
      const note = f.has('p') && !io.root && rows.some((s) => s.pid && !procOf(s)) ? '有幾行沒有顯示是哪個程式：那些程式不是你的，要加 sudo 才看得到。' : '';
      return R([head].concat(body).join('\n'), '', 0, { note });
    },

    crontab(a, io, m) {
      const ui = a.indexOf('-u'), who = ui >= 0 ? a[ui + 1] : io.root ? 'root' : m.user;
      if (who !== m.user && !io.root) return ERR('crontab: must be privileged to use -u');
      if (a.includes('-e')) return ERR('模擬環境不能開編輯器。真的主機上 crontab -e 會打開編輯器修改排程。');
      if (a.includes('-r')) { if (!m.cron[who]) return ERR(`no crontab for ${who}`); delete m.cron[who]; return R(); }
      if (a.includes('-l')) return m.cron[who] ? R(m.cron[who]) : ERR(`no crontab for ${who}`);
      return ERR('用法：crontab -l（打 crontab --help 看說明）');
    },

    systemctl(a, io, m) {
      const act = a[0], name = svcName(a[1]), s = m.svc[name];
      if (!act || act === 'list-units' || act === 'list-unit-files') {
        const rows = Object.entries(m.svc).map(([k, v]) => act === 'list-unit-files' ? `${pad(k + '.service', 34)} ${v.enabled}` : `  ${pad(k + '.service', 32)} loaded ${pad(v.active.split(' ')[0], 8)} ${pad((v.active.match(/\((\w+)\)/) || [, ''])[1], 8)} ${v.desc}`);
        return R(act === 'list-unit-files' ? `${pad('UNIT FILE', 34)} STATE\n${rows.join('\n')}` : `  ${pad('UNIT', 32)} LOAD   ACTIVE   SUB      DESCRIPTION\n${rows.join('\n')}`);
      }
      if (!s) return ERR(`Unit ${name || '?'}.service could not be found.`, 4);
      if (act === 'status') {
        return R(`● ${name}.service - ${s.desc}\n     Loaded: loaded (${s.unit}; ${s.enabled}; vendor preset: enabled)\n     Active: ${s.active}${s.since ? ' since ' + s.since : ''}${s.extra ? '\n' + s.extra : ''}`);
      }
      if (['stop', 'disable', 'start', 'enable', 'restart', 'mask'].includes(act)) {
        if (!io.root) return ERR(`Failed to ${act} ${name}.service: Interactive authentication required.\n（要加 sudo）`);
        if (act === 'stop') { s.active = 'inactive (dead)'; s.since = ''; s.extra = ''; return R(); }
        if (act === 'disable') { s.enabled = 'disabled'; return R(`Removed /etc/systemd/system/multi-user.target.wants/${name}.service.`); }
        return R();
      }
      return ERR(`模擬環境的 systemctl 支援：status、stop、disable、list-unit-files`);
    },

    chmod(a, io, m) {
      const args = a.filter((x) => x !== '-R'), spec = args[0], targets = args.slice(1);
      if (!spec || !targets.length) return ERR('chmod: missing operand（例如 chmod 755 檔案）');
      const errs = [];
      targets.forEach((x) => {
        const p = resolve(m, x), n = node(m, p);
        if (!n) { errs.push(`chmod: cannot access '${x}': No such file or directory`); return; }
        const t = meta(m, p);
        if (!io.root && t.owner !== m.user) { errs.push(`chmod: changing permissions of '${x}': Operation not permitted`); return; }
        const nm = modeFrom(t.mode, spec);
        if (!nm) { errs.push(`chmod: invalid mode: '${spec}'`); return; }
        n.m = nm;
      });
      return R('', errs.join('\n'), errs.length ? 1 : 0);
    },
    mkdir(a, io, m) {
      const { f, rest } = flagsOf(a), errs = [];
      rest.forEach((x) => {
        const p = resolve(m, x);
        if (node(m, p)) { if (!f.has('p')) errs.push(`mkdir: cannot create directory '${x}': File exists`); return; }
        if (!node(m, parent(p)) && !f.has('p')) { errs.push(`mkdir: cannot create directory '${x}': No such file or directory`); return; }
        let q = p; const chain = [];
        while (!node(m, q)) { chain.unshift(q); q = parent(q); }
        if (!can(m, q, 'w', io.root)) { errs.push(`mkdir: cannot create directory '${x}': Permission denied`); return; }
        chain.forEach((c) => { m.dirs[c] = { o: io.root ? 'root' : m.user, d: m.d.nowShort }; });
      });
      return R('', errs.join('\n'), errs.length ? 1 : 0);
    },
    cp(a, io, m) {
      const args = a.filter((x) => !/^-/.test(x));
      if (args.length < 2) return ERR('cp: missing destination file operand');
      const dst = args.pop(), dp = resolve(m, dst), errs = [];
      args.forEach((x) => {
        const r = readFile(m, x, io, 'cp');
        if (r.err) { errs.push(r.err); return; }
        const tp = isDir(m, dp) ? join(dp, base(r.path)) : dp;
        if (!node(m, parent(tp))) { errs.push(`cp: cannot create regular file '${dst}': No such file or directory`); return; }
        if (!writable(m, tp, io.root)) { errs.push(`cp: cannot create regular file '${dst}': Permission denied`); return; }
        m.files[tp] = Object.assign({}, r.node, { o: io.root ? 'root' : m.user, g: undefined, d: m.d.nowShort });
      });
      return R('', errs.join('\n'), errs.length ? 1 : 0);
    },
    rm(a, io, m) {
      const { f, rest } = flagsOf(a), errs = [];
      if (!rest.length) return ERR('rm: missing operand');
      rest.forEach((x) => {
        const p = resolve(m, x);
        if (!node(m, p)) { if (!f.has('f')) errs.push(`rm: cannot remove '${x}': No such file or directory`); return; }
        if (isDir(m, p) && !f.has('r') && !f.has('R')) { errs.push(`rm: cannot remove '${x}': Is a directory`); return; }
        if (p === '/' || p === m.home) { errs.push(`rm: 模擬環境不讓你刪掉 '${x}'（真的主機上這樣做會出大事）`); return; }
        if (!can(m, parent(p), 'w', io.root)) { errs.push(`rm: cannot remove '${x}': Permission denied`); return; }
        Object.keys(m.files).concat(Object.keys(m.dirs)).forEach((k) => { if (k === p || k.startsWith(p + '/')) { delete m.files[k]; delete m.dirs[k]; } });
      });
      return R('', errs.join('\n'), errs.length ? 1 : 0);
    },
    userdel(a, io, m) {
      const name = a.filter((x) => !/^-/.test(x))[0];
      if (!io.root) return ERR('userdel: Permission denied.\nuserdel: cannot lock /etc/passwd; try again later.');
      const pw = m.files['/etc/passwd'];
      if (!name || !pw || !lines(pw.c).some((l) => l.startsWith(name + ':'))) return ERR(`userdel: user '${name}' does not exist`, 6);
      ['/etc/passwd', '/etc/shadow'].forEach((f) => { if (m.files[f]) m.files[f].c = lines(m.files[f].c).filter((l) => !l.startsWith(name + ':')).join('\n'); });
      return R();
    },
    passwd(a, io, m) {
      const name = a.filter((x) => !/^-/.test(x))[0];
      if (!a.includes('-l')) return ERR('模擬環境的 passwd 只支援 passwd -l 帳號（鎖住帳號）');
      if (!io.root) return ERR('passwd: You may not view or modify password information for ' + name + '.');
      const sh = m.files['/etc/shadow'];
      if (!sh || !lines(sh.c).some((l) => l.startsWith(name + ':'))) return ERR(`passwd: user '${name}' does not exist`);
      sh.c = lines(sh.c).map((l) => (l.startsWith(name + ':') && l[name.length + 1] !== '!' ? l.replace(':', ':!') : l)).join('\n');
      return R('passwd: password expiry information changed.');
    },
    usermod(a, io, m) { return a.includes('-L') ? CMDS.passwd(['-l'].concat(a.filter((x) => !/^-/.test(x))), io, m) : ERR('模擬環境的 usermod 只支援 usermod -L 帳號'); },
    ufw(a, io, m) {
      if (!io.root) return ERR('ERROR: You need to be root to run this script');
      if (a[0] === 'status') return R(m.fw.length ? `Status: active\n\nTo                         Action      From\n--                         ------      ----\n${m.fw.map((ip) => `${pad('Anywhere', 27)}DENY        ${ip}`).join('\n')}` : 'Status: active');
      if (a[0] === 'deny' && a[1] === 'from' && a[2]) { m.fw.push(a[2]); m.sockets = m.sockets.filter((s) => !s.peer.startsWith(a[2] + ':')); return R('Rule added'); }
      return ERR('模擬環境的 ufw 支援：ufw deny from IP、ufw status');
    }
  };
  CMDS.vim = CMDS.vi = CMDS.nano;
  CMDS.logout = CMDS.exit;

  /* ================= 解析一行指令 ================= */
  /* 拆成字詞和運算子；引號裡的空白和符號照原樣保留 */
  function tokenize(line, m) {
    const toks = []; let cur = null, q = null;
    const push = () => { if (cur) { toks.push(cur); cur = null; } };
    const word = () => (cur = cur || { w: '', q: false });
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) {
        if (ch === q) q = null;
        else if (ch === '$' && q === '"') { const v = line.slice(i).match(/^\$(HOME|USER|PWD)\b/); if (v) { word().w += { HOME: m.home, USER: m.user, PWD: m.cwd }[v[1]]; i += v[0].length - 1; } else word().w += ch; }
        else word().w += ch;
        continue;
      }
      if (ch === '"' || ch === "'") { q = ch; word().q = true; continue; }
      if (/\s/.test(ch)) { push(); continue; }
      if (ch === '|' || ch === ';' || ch === '&' || ch === '>') {
        if (ch === '>' && cur && cur.w === '2' && !cur.q) { cur = null; const two = line.slice(i, i + 3) === '>&1' ? '2>&1' : '2>'; toks.push({ op: two }); i += two === '2>&1' ? 2 : 0; continue; }
        push();
        const two = line.slice(i, i + 2);
        if (two === '&&' || two === '||' || two === '>>') { toks.push({ op: two }); i++; }
        else if (ch === '&') { /* 背景執行：模擬環境忽略 */ }
        else toks.push({ op: ch });
        continue;
      }
      if (ch === '$' ) { const v = line.slice(i).match(/^\$(HOME|USER|PWD)\b/); if (v) { word().w += { HOME: m.home, USER: m.user, PWD: m.cwd }[v[1]]; i += v[0].length - 1; continue; } }
      if (ch === '~' && !cur && (line[i + 1] === undefined || /[\s/]/.test(line[i + 1]))) { word().w += m.home; continue; }
      word().w += ch;
    }
    if (q) return { error: 'bash: 引號沒有成對（少了一個 ' + q + '）' };
    push();
    return { toks };
  }
  /* 萬用字元 * ?：照真的 shell，有對到檔案才展開，沒對到就保留原字 */
  function glob(m, t) {
    if (t.q || !/[*?]/.test(t.w)) return [t.w];
    const absP = resolve(m, t.w), dir = parent(absP), pat = base(absP);
    if (/[*?]/.test(dir || '')) return [t.w];
    const re = globRe(pat);
    const hit = kids(m, dir).filter((n) => re.test(n) && (pat.startsWith('.') || !n.startsWith('.')));
    if (!hit.length) return [t.w];
    const prefix = t.w.slice(0, t.w.length - pat.length);
    return hit.map((n) => prefix + n);
  }

  /* 找不到指令時的提示（#16）：打到大寫、全形字的人最常卡在這裡（手機輸入法會自動變大寫） */
  function notFoundTip(cmd) {
    if (/[\uFF01-\uFF5E\u3000]/.test(cmd)) {
      const half = cmd.replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/\u3000/g, ' ');
      return `\n（打到全形字了。請把輸入法切成半形再打一次，例如 ${half}）`;
    }
    if (cmd !== cmd.toLowerCase() && CMDS[cmd.toLowerCase()]) return `\n（Linux 的指令要分大小寫，試試小寫的 ${cmd.toLowerCase()}）`;
    if (/[\u4e00-\u9fff]/.test(cmd)) return '\n（指令都是英文的。打 help 看看有哪些指令可以用）';
    return /^[a-z]+$/.test(cmd) ? '\n（模擬終端機只認得常用指令，打 help 看看有哪些）' : '';
  }
  function exec(argv, io, m) {
    if (!argv.length) return R();
    const [cmd, ...args] = argv;
    if (args.includes('--help') && cmd !== 'sudo') return R(HELP[cmd] || `${cmd}：模擬環境沒有這個指令的說明。`);
    const fn = CMDS[cmd];
    if (!fn) return ERR(`${cmd}: command not found${notFoundTip(cmd)}`, 127);
    return fn(args, io, m);
  }

  /* 執行一整行：支援 ; && | > >> 2>/dev/null 2>&1 */
  function run(m, line) {
    const res = { chunks: [], out: '', err: '', code: 0, clear: false, unknown: false };
    if (!norm(line)) return res;
    m.hist.push(norm(line));
    const tk = tokenize(line, m);
    if (tk.error) { res.chunks.push({ t: 'err', s: tk.error }); res.err = tk.error; res.code = 2; return res; }
    /* 依 ; && 切成好幾段 */
    const seqs = [[]]; const joins = [];
    tk.toks.forEach((t) => { if (t.op === ';' || t.op === '&&' || t.op === '||') { joins.push(t.op); seqs.push([]); } else seqs[seqs.length - 1].push(t); });
    let last = 0;
    for (let si = 0; si < seqs.length; si++) {
      if (si > 0 && joins[si - 1] === '&&' && last !== 0) break;
      if (si > 0 && joins[si - 1] === '||' && last === 0) continue;
      const stages = [[]];
      seqs[si].forEach((t) => { if (t.op === '|') stages.push([]); else stages[stages.length - 1].push(t); });
      let stdin = null;
      for (let k = 0; k < stages.length; k++) {
        const toks = stages[k], argv = []; let redir = null, errNull = false, errOut = false;
        for (let j = 0; j < toks.length; j++) {
          const t = toks[j];
          if (t.op === '>' || t.op === '>>') { const f = toks[++j]; if (!f || f.op) { res.chunks.push({ t: 'err', s: 'bash: syntax error near unexpected token `newline\'' }); return res; } redir = { mode: t.op, path: f.w }; }
          else if (t.op === '2>') { const f = toks[++j]; errNull = !!f && f.w === '/dev/null'; }
          else if (t.op === '2>&1') errOut = true;
          else if (t.w != null) argv.push(...glob(m, t));
        }
        if (!argv.length) { if (stages.length > 1) { res.chunks.push({ t: 'err', s: "bash: syntax error near unexpected token `|'" }); res.code = 2; return res; } continue; }
        const lastStage = k === stages.length - 1;
        const r = exec(argv, { stdin, tty: lastStage && !redir, root: false }, m);
        if (r.code === 127) res.unknown = true;
        if (r.clear) { res.clear = true; res.chunks = []; }
        let out = r.out;
        if (r.err && !errNull) { if (errOut) out = out ? out + '\n' + r.err : r.err; else { res.chunks.push({ t: 'err', s: r.err }); res.err += (res.err ? '\n' : '') + r.err; } }
        if (lastStage) {
          if (redir) {
            const p = resolve(m, redir.path);
            if (isDir(m, p)) { res.chunks.push({ t: 'err', s: `bash: ${redir.path}: Is a directory` }); last = 1; break; }
            if (!node(m, parent(p))) { res.chunks.push({ t: 'err', s: `bash: ${redir.path}: No such file or directory` }); last = 1; break; }
            /* 注意：> 是由你自己的 shell 寫檔，就算前面加了 sudo，寫檔的還是你，不是 root */
            if (!writable(m, p, false)) { res.chunks.push({ t: 'err', s: `bash: ${redir.path}: Permission denied` }); last = 1; break; }
            const old = m.files[p];
            m.files[p] = { c: redir.mode === '>>' && old ? (old.c ? old.c + '\n' : '') + out : out, o: old ? old.o : m.user, m: old ? old.m : '-rw-rw-r--', d: m.d.nowShort };
          } else if (out !== '') {
            res.chunks.push(r.html != null && !errOut ? { t: 'html', s: r.html } : { t: 'out', s: out });
            res.out += (res.out ? '\n' : '') + out;
          }
          last = r.code;
          if (r.note) res.chunks.push({ t: 'note', s: r.note });
        } else stdin = out;
      }
    }
    res.code = last;
    return res;
  }

  /* Tab 自動完成：第一個字補指令名稱，其他補路徑 */
  function complete(m, val) {
    const parts = val.split(/(\s+)/), lastW = parts[parts.length - 1];
    const first = parts.filter((x) => x.trim()).length <= 1 && !/\s$/.test(val);
    let cands;
    if (first) cands = Object.keys(CMDS).filter((c) => c.startsWith(lastW)).sort();
    else {
      const slash = lastW.lastIndexOf('/');
      const dirPart = slash >= 0 ? lastW.slice(0, slash + 1) : '', pre = lastW.slice(slash + 1);
      const dir = resolve(m, dirPart || '.');
      if (!isDir(m, dir)) return null;
      cands = kids(m, dir).filter((n) => n.startsWith(pre) && (pre.startsWith('.') || !n.startsWith('.'))).map((n) => dirPart + n + (isDir(m, join(dir, n)) ? '/' : ''));
    }
    if (!cands.length) return null;
    let common = cands[0];
    cands.forEach((c) => { while (!c.startsWith(common)) common = common.slice(0, -1); });
    const done = cands.length === 1 && !first ? common : cands.length === 1 ? common + ' ' : common;
    return { val: parts.slice(0, -1).join('') + done, list: cands.length > 1 && common === lastW ? cands : null };
  }

  /* ================= 畫面 ================= */
  function chunkHTML(c) {
    if (c.t === 'note') return `<p class="tty-note">${esc(c.s)}</p>`;
    return `<pre class="tty-o${c.t === 'err' ? ' tty-err' : ''}">${c.t === 'html' ? c.s : esc(c.s)}</pre>`;
  }
  function ttyHTML(m, opt = {}) {
    const motd = opt.motd === false ? '' : (m.d.motd || '');
    return `<div class="tty${opt.small ? ' small' : ''}">
      <div class="tty-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(m.user)}@${esc(m.host)} — SSH</span></div>
      <div class="tty-out" role="log" aria-label="終端機輸出">${motd ? `<pre class="tty-o tty-dim">${esc(motd)}</pre>` : ''}</div>
      <div class="tty-in"><label class="tty-ps"><span>${esc(prompt(m))}</span><input class="tty-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="輸入指令，按 Enter 執行"></label>
      <button type="button" class="tty-run" aria-label="執行指令">↵</button></div>
    </div>`;
  }
  function show(el, m, line, res, label) {
    const out = el.querySelector('.tty-out');
    if (res.clear) out.innerHTML = '';
    else out.insertAdjacentHTML('beforeend', `<div class="tty-line">${label ? `<span class="tty-tag">${esc(label)}</span>` : ''}<span class="tty-ps">${esc(res.ps || '')}</span> <span class="tty-cmd">${esc(line)}</span></div>${res.chunks.map(chunkHTML).join('')}`);
    el.querySelector('.tty-ps span').textContent = prompt(m);
    out.scrollTop = out.scrollHeight;
    /* 輸入列可能被播放器的底部按鈕列蓋住：捲到看得到（留白靠 CSS 的 scroll-margin-bottom） */
    const inp = el.querySelector('.tty-in');
    if (inp && el.closest('.player')) { const r = inp.getBoundingClientRect(), bar = document.querySelector('#p-bottom'), b = bar ? bar.getBoundingClientRect().top : innerHeight; if (r.bottom > b - 8 || r.top < 70) inp.scrollIntoView({ block: 'end' }); }
  }
  /* 執行輸入框裡的指令並顯示；回傳結果（空白就回傳 null） */
  function submit(el, m) {
    const input = el.querySelector('.tty-input'), line = input.value;
    if (!norm(line)) return null;
    const ps = prompt(m);
    const res = run(m, line); res.ps = ps; res.line = line;
    show(el, m, line, res);
    input.value = ''; el._hi = m.hist.length;
    return res;
  }
  function onKey(e, el, m, onRun) {
    const input = el.querySelector('.tty-input');
    if (e.target !== input) return;
    if (e.key === 'Enter') { e.preventDefault(); const r = submit(el, m); if (r && onRun) onRun(r); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!m.hist.length) return;
      e.preventDefault();
      el._hi = Math.max(0, Math.min(m.hist.length, (el._hi ?? m.hist.length) + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = m.hist[el._hi] || '';
      return;
    }
    if (e.key === 'Tab' && input.value.trim()) {
      const c = complete(m, input.value);
      if (!c) return;
      e.preventDefault();
      input.value = c.val;
      if (c.list) { const out = el.querySelector('.tty-out'); out.insertAdjacentHTML('beforeend', `<pre class="tty-o tty-dim">${esc(c.list.join('  '))}</pre>`); out.scrollTop = out.scrollHeight; }
      return;
    }
    if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); el.querySelector('.tty-out').innerHTML = ''; }
  }

  /* 判斷「做到了沒」 */
  function api(m) {
    return {
      cwd: m.cwd, user: m.user,
      exists: (p) => !!node(m, p), mode: (p) => (node(m, p) ? meta(m, p).mode : null), owner: (p) => (node(m, p) ? meta(m, p).owner : null),
      file: (p) => (m.files[p] ? m.files[p].c : null),
      alive: (pid) => m.procs.some((x) => String(x.pid) === String(pid)),
      procNamed: (n) => m.procs.some((x) => x.comm === n || x.cmd.includes(n)),
      cron: (u) => m.cron[u] || null, svc: (n) => m.svc[n] || null, blocked: (ip) => m.fw.includes(ip)
    };
  }
  function passes(t, res, m) {
    const n = norm(res.line || '');
    const pats = [].concat(t.cmd || t.accept || []);
    if (pats.length && res.code === 0 && !res.err && pats.some((p) => (p instanceof RegExp ? p.test(n) : norm(p) === n))) return true;
    const want = t.out || t.want;
    if (want && want.test(res.out)) return true;
    if (t.test) { try { if (t.test(api(m), res, n)) return true; } catch (e) { console.warn('[SecNovice] 終端機判斷函式出錯：', e); } }
    return false;
  }

  /* ================= 上課步驟：terminal ================= */
  let H0 = null;
  const termEl = (c) => c.stage.querySelector('.tty');
  SN.steps.terminal = {
    actLabel: '繼續',
    wait: (s, c) => { const n = (s.tasks || []).length - (c.state.k || 0); return n > 0 ? `還有 ${n} 個任務` : ''; },
    render(s, c, H) {
      H0 = H;
      const m = c.state.m = Machine(s.machine, s.cwd);
      c.state.k = 0;
      const tasks = s.tasks || [];
      if (!tasks.length) c.ready();
      return `${s.pre || ''}${s.say ? c.coach(s.coach || 'zhe-calm', H.mdSay(s.say)) : ''}
        ${tasks.length ? `<ol class="tty-tasks">${tasks.map((t, k) => `<li class="${k === 0 ? 'cur' : ''}" data-k="${k}"><span class="tt-n" aria-hidden="true">${k + 1}</span><span class="tt-g">${H.md(t.goal)}</span></li>`).join('')}</ol>` : ''}
        ${ttyHTML(m, { motd: s.motd })}
        ${tasks.length ? `<div class="tty-help"><button type="button" class="link-btn tty-hint">給我一點提示</button><span class="tty-hint-t" aria-live="polite"></span></div>` : ''}`;
    },
    advance(s, c, res) {
      const tasks = s.tasks || [], k = c.state.k, t = tasks[k];
      if (!t || !passes(t, res, c.state.m)) return;
      const el = termEl(c), out = el.querySelector('.tty-out');
      if (t.note) { out.insertAdjacentHTML('beforeend', `<div class="tty-coach">${H0.ART.bust('阿哲', 'happy', 'tty-face')}<p>${H0.mdSay(t.note)}</p></div>`); out.scrollTop = out.scrollHeight; }
      const lis = c.stage.querySelectorAll('.tty-tasks li');
      lis[k].classList.remove('cur'); lis[k].classList.add('done');
      c.state.k = k + 1; c.state.hint = 0;
      if (c.sync) c.sync();
      const ht = c.stage.querySelector('.tty-hint-t'); if (ht) ht.innerHTML = '';
      const hb = c.stage.querySelector('.tty-hint'); if (hb) hb.textContent = '給我一點提示';
      if (lis[k + 1]) lis[k + 1].classList.add('cur');
      else {
        if (hb) hb.parentElement.hidden = true;
        c.setBottom('good', s.doneTitle || '都做到了！', H0.md(s.good || '這幾個指令記起來，測驗會用到。'));
        c.ready();
      }
    },
    keydown(s, e, c) {
      const el = termEl(c); if (!el) return;
      onKey(e, el, c.state.m, (res) => this.advance(s, c, res));
    },
    click(s, e, c) {
      const el = termEl(c); if (!el) return;
      if (e.target.closest('.tty-run')) { const r = submit(el, c.state.m); if (r) this.advance(s, c, r); el.querySelector('.tty-input').focus(); return; }
      if (e.target.closest('.tty-hint')) {
        const t = (s.tasks || [])[c.state.k]; if (!t) return;
        const ht = c.stage.querySelector('.tty-hint-t'), hb = e.target.closest('.tty-hint');
        c.state.hint = (c.state.hint || 0) + 1;
        if (c.state.hint === 1) { ht.innerHTML = H0.md(t.hint || (t.fill ? `打 \`${t.fill}\`，再按 Enter。` : '')); if (t.fill) hb.textContent = '直接幫我打好'; }
        else if (t.fill) { const inp = el.querySelector('.tty-input'); inp.value = t.fill; inp.focus(); ht.innerHTML = H0.md('打好了，按 Enter 執行。'); }
        return;
      }
      if (e.target.closest('.tty') && !e.target.closest('.term, a, button') && !String(window.getSelection())) el.querySelector('.tty-input').focus({ preventScroll: true });
    }
  };

  /* ================= 測驗題型：cmd（指令題） ================= */
  SN.quiz.cmd = {
    label: '指令題',
    render(q, ui, done, H) {
      const m = Machine(q.machine || 'web01', q.cwd);
      ui.body.innerHTML = `${q.pre ? `<div class="qpre">${H.md(q.pre)}</div>` : ''}${ttyHTML(m, { small: true, motd: false })}
        <p class="qhint">在上面輸入一行指令，按 Enter 送出。指令名稱打錯不算，可以重打。</p>`;
      ui.actions.innerHTML = `<button type="button" class="btn ghost small" data-act="give">不會，看答案</button><span class="grow"></span><button type="button" class="btn primary" data-act="run">送出</button>`;
      const el = ui.body.querySelector('.tty'), input = el.querySelector('.tty-input');
      let over = false;
      const finish = (res) => {
        over = true; input.disabled = true; el.querySelector('.tty-in').hidden = true;
        ui.body.querySelector('.qhint').textContent = '';
        const ok = !!res && passes(q, res, m);
        let detail;
        if (ok) detail = `<p>${q.good ? H.md(q.good) : `指令正確。`}</p>`;
        else {
          const ref = Machine(q.machine || 'web01', q.cwd), ps = prompt(ref), r2 = run(ref, q.answer); r2.ps = ps;
          show(el, ref, q.answer, r2, '參考答案');
          detail = `${res ? `<p>你打的是 <code>${esc(res.line)}</code>${res.err ? '，結果出現錯誤訊息' : ''}。</p>` : ''}<p>參考答案：<code>${esc(q.answer)}</code>（結果顯示在上面的終端機裡）。${q.why ? H.md(q.why) : ''}</p>`;
        }
        done(ok, detail);
      };
      const go = () => {
        if (over) return;
        const res = submit(el, m);
        if (!res) { input.focus(); return; }
        if (res.unknown || res.clear || /^(help|history|clear)$/.test(norm(res.line)) || / --help\b/.test(res.line)) {
          ui.body.querySelector('.qhint').innerHTML = res.unknown ? '這個指令模擬終端機不認得，檢查一下拼字再打一次（不扣分）。' : '說明看完了，再輸入一次你的答案。';
          input.focus(); return;
        }
        finish(res);
      };
      el.addEventListener('keydown', (e) => onKey(e, el, m, () => {}));
      /* Enter 交給 go 處理（onKey 會先執行指令，所以這裡攔下來） */
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } }, true);
      ui.actions.querySelector('[data-act="run"]').onclick = go;
      ui.actions.querySelector('[data-act="give"]').onclick = () => { if (!over) finish(null); };
      el.querySelector('.tty-run').onclick = go;
      el.addEventListener('click', (e) => { if (!e.target.closest('button') && !String(window.getSelection())) input.focus({ preventScroll: true }); });
    }
  };

  /* ================= 內容區塊：tty（固定的終端機畫面） ================= */
  SN.blocks.tty = (b, title, H) => `<div class="blk">${title}<div class="tty static"><div class="tty-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(b.bar || 'an@web01 — SSH')}</span></div>
    <pre class="tty-out">${b.lines.map((l) => (l.startsWith('$ ') ? `<span class="tty-ps">${esc(b.prompt || 'an@web01:~$')}</span> <span class="tty-cmd">${esc(l.slice(2))}</span>` : esc(l))).join('\n')}</pre></div>
    ${b.caption ? `<div class="code-cap">${H.md(b.caption)}</div>` : ''}</div>`;

  /* 給除錯和之後的路線用 */
  SN.term = { Machine, run, prompt };
})();
