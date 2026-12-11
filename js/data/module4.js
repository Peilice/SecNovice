/* 路線 4：地下機房｜Linux 與系統調查（第二季，進階）
 * 事件：官網主機 web01 半夜 CPU 飆到 100%。阿哲把 SSH 視窗推給小安：「這次你自己查。」
 * 終端機用的假主機在 js/data/machines.js（web01、web01-day2），時間軸也寫在那裡。
 * 終端機步驟（kind: 'terminal'）和指令題（type: 'cmd'）的寫法見 js/ext/terminal.js 開頭的說明。
 */
window.LESSONS = window.LESSONS || [];
window.STEPS = window.STEPS || {};

/* 每一行都要包含 timed out，而且至少 9 行（error.log 裡剛好 9 行） */
const onlyTimedOut = (api, res) => { const ls = res.out.split('\n').filter((x) => x.trim()); return ls.length >= 9 && ls.every((x) => /timed out/.test(x)); };

window.LESSONS.push(
/* ================= 101 ================= */
{
  id: 101, module: 'linux', emoji: '⌨️', minutes: 10,
  title: '黑畫面不可怕：指令基本功',
  focus: 'SSH、pwd ls cd cat、路徑、管線與 grep',
  goals: ['連上一台 Linux 主機後，怎麼知道自己在哪裡、旁邊有什麼', '用 `pwd` `ls` `cd` `cat` 四個指令走路和讀檔', '用 `grep` 從一大堆紀錄裡找出關鍵字'],
  goalAt: [2, 4, 6], /* 每個學習目標在第幾個上課步驟教完（從 0 數），見 EXTENDING.md */
  quizLabel: '指令題＋選擇題',
  teaser: '半夜兩點，官網主機的 CPU 衝到 100%。阿哲把一個只有游標在閃的視窗推給小安。',
  story: {
    title: '這次你自己查',
    scene: '⌨️',
    lines: [
      '凌晨兩點零五分，阿哲的手機響了。監控通知：官網主機 web01，CPU 使用率 100%。',
      '早上九點，小安一進辦公室，阿哲就把筆電推過來。螢幕上只有一行字，跟一個一閃一閃的游標。',
      '阿哲：「官網從半夜慢到現在，客人在罵了。這次你自己查，我在旁邊。」',
      '小安：「我自己查？我連要打什麼都不知道……」',
      '阿哲：「黑畫面只是換個方式問電腦問題。你問對了，它什麼都會告訴你。」',
      '小安深呼吸，把手放到鍵盤上。最下面那行寫著：`an@web01:~$`。',
      '阿哲：「先搞清楚三件事：你在哪裡、旁邊有什麼、裡面寫了什麼。」'
    ],
    bridge: '只要學會六、七個指令，就能在一台陌生的主機裡走來走去。先把主機想成一棟大樓。'
  },
  core: [
    { type: 'p', text: '在自己電腦打 `ssh an@web01`，意思是「用 an 這個帳號，登入 web01 這台主機」。\n[[SSH]] 會把整段連線加密，所以帳密和指令在路上不會被偷看（{{lesson:2}} 的 22 號櫃台）。' },
    { type: 'p', text: '連上之後看到的 `an@web01:~$` 叫提示字元，它一直在告訴你：**誰**（an）、**在哪台主機**（web01）、**站在哪個資料夾**（`~` 是自己的家目錄）。\n最後的 `$` 代表一般使用者，如果變成 `#`，代表你現在是 root。' },
    { type: 'table', title: '把主機想成一棟大樓', head: ['指令', '在做什麼', '大樓比喻'], rows: [
      ['`pwd`', '印出現在所在的資料夾', '我現在在幾樓哪一間？'],
      ['`ls`', '列出資料夾裡有什麼（`-l` 看詳細，`-a` 連隱藏檔）', '這間房裡放了什麼？'],
      ['`cd`', '走到別的資料夾', '走去別的房間'],
      ['`cat`', '把檔案整份印出來', '把文件從頭念到尾'],
      ['`less`、`head`、`tail`', '一頁一頁看、只看開頭、只看結尾', '翻目錄、看第一頁、看最後一頁'],
      ['`指令 --help`', '看這個指令怎麼用', '門口的使用說明牌']
    ]},
    { type: 'p', text: '[[Path|路徑]]有兩種寫法。從 `/` 開始的是絕對路徑，像 `/var/log`，從大樓門口開始報路；不是從 `/` 開始的是相對路徑，從你現在站的地方開始算。\n`..` 是上一層，`~` 是自己的家。' },
    { type: 'tty', title: '小安的前三個指令', lines: ['$ pwd', '/home/an', '$ ls', 'note.txt', '$ cat note.txt', '小安：', '官網主機 web01 從凌晨兩點開始 CPU 一直 100%……'] },
    { type: 'p', text: 'Log 動不動就幾千行。這時候用[[Pipe|管線]] `|`：把前一個指令的輸出，直接倒進下一個指令。`grep` 是篩子，只留下有關鍵字的那幾行；`wc -l` 會算出有幾行。' },
    { type: 'tty', title: '一行指令，從幾千行裡挑出重點', prompt: 'an@web01:/var/log$', lines: ['$ grep "timed out" nginx/error.log | wc -l', '9'] },
    { type: 'tip', text: '`ls`、`cat`、`grep` 這些指令只看不改，打錯也不會怎樣，放心打。會改東西的指令（`rm`、`chmod`、`kill`）才要停一下，想清楚再按 Enter。' }
  ],
  versus: {
    attack: [
      { t: '駭客進來第一件事，也是 ls 跟 cat', d: '到處翻設定檔找密碼、看別人的 `.bash_history`、查自己能不能用 sudo。' },
      { t: '把東西藏在點開頭的資料夾', d: '`ls` 預設看不到 `.` 開頭的檔案，很多惡意程式就住在 `/tmp/.x` 這種地方。' },
      { t: '專挑沒人在看的 Log', d: '紀錄寫得再完整，沒人去看就等於沒有。' }
    ],
    defense: [
      { t: '自己先會看', d: '看得懂正常的樣子，才看得出哪裡不正常。' },
      { t: '查東西先用只看不改的指令', d: '先 `ls`、`cat`、`grep` 把狀況看清楚，再決定要不要動手。' },
      { t: '養成加 `-a` 的習慣', d: '調查時用 `ls -la`，藏起來的檔案才不會漏掉。' }
    ]
  },
  takeaways: [
    '提示字元告訴你：你是誰、在哪台主機、在哪個資料夾。',
    '`pwd` 在哪、`ls` 有什麼、`cd` 走過去、`cat` 讀內容。',
    '管線 `|` 把結果交給下一個指令，`grep` 負責篩出關鍵字。'
  ],
  cliff: '小安照著阿哲的話，把 `/etc` 底下的檔案一個一個翻。\n翻到 `/etc/passwd` 最後一行的時候，手停住了：「阿哲……我們公司有人叫 backup2 嗎？」',
  terms: ['SSH', 'Shell', 'Path', 'Pipe', 'Linux', 'Log'],
  quiz: [
    { type: 'cmd', ref: 'core', machine: 'web01',
      q: '小安剛登入，想確認自己現在在哪個資料夾。要打什麼？',
      accept: ['pwd'], answer: 'pwd',
      good: '`pwd` 會印出現在所在的完整路徑。',
      explain: 'pwd 是 Print Working Directory，「印出我現在在哪」。' },
    { type: 'choice', ref: 'core',
      q: '提示字元變成 `an@web01:/var/log$`，代表什麼？',
      options: [
        { t: 'an 在 web01 的 /var/log 資料夾', ok: true, why: '提示字元依序是：誰、哪台主機、哪個資料夾。' },
        { t: '你已經切換成 root，可以讀 /var/log 了', why: '結尾還是 `$`，代表一般使用者；root 的結尾是 `#`。' },
        { t: '主機名稱改成 /var/log 了', why: '主機名稱是 @ 後面那段 web01，冒號後面才是資料夾。' },
        { t: 'web01 正在把新的 Log 寫進 /var/log，寫完前請先不要打字', why: '提示字元只告訴你身分和位置，跟檔案狀態沒關係。' }
      ],
      explain: '看懂提示字元，就不會在一台陌生的主機裡迷路。' },
    { type: 'cmd', ref: 'core', machine: 'web01',
      q: '從家目錄走到 `/var/log` 資料夾。',
      accept: ['cd /var/log', 'cd /var/log/'], test: (api) => api.cwd === '/var/log', answer: 'cd /var/log',
      good: '看提示字元，`~` 變成 `/var/log` 了。',
      explain: '從 / 開始寫的是絕對路徑，不管你現在在哪裡都能用。' },
    { type: 'cmd', ref: 'core', machine: 'web01',
      q: '`/var/log/nginx/error.log` 很長。用一行指令，只顯示含有 `timed out` 的那幾行。',
      test: onlyTimedOut, answer: 'grep "timed out" /var/log/nginx/error.log',
      why: '關鍵字中間有空白，要用引號包起來。也可以寫成 `cat /var/log/nginx/error.log | grep "timed out"`。',
      good: '只剩 9 行，全部都是逾時。也可以寫成 `cat 檔名 | grep "timed out"`，效果一樣。',
      explain: 'grep 是篩子：給它關鍵字跟檔案，它只留下符合的行。' },
    { type: 'choice', ref: 'core',
      q: '下面哪一個指令，按下 Enter 之前最該停下來想一想？',
      options: [
        { t: '`rm -r /var/www/shop`', ok: true, why: '`rm` 會刪除檔案，`-r` 連整個資料夾一起刪。Linux 沒有資源回收筒，刪了就沒了。' },
        { t: '`ls -la /var/www/shop`', why: '`ls` 只是列出來看，不會改任何東西。' },
        { t: '`cat /etc/hostname`', why: '`cat` 只是把內容印出來。' },
        { t: '`grep error /var/log/syslog`', why: '`grep` 只是篩選，不會改檔案。' }
      ],
      explain: '只看不改的指令放心打；會刪、會改、會停掉東西的，先停一下。' }
  ]
},

/* ================= 102 ================= */
{
  id: 102, module: 'linux', emoji: '🪪', minutes: 10,
  title: '誰進來過？帳號與登入紀錄',
  focus: '/etc/passwd 與 /etc/shadow、UID 0、sudo、last、auth.log',
  goals: ['Linux 的帳號名冊放在哪，怎麼看出誰是 root', '密碼存在哪裡，誰讀得到', '怎麼查誰登入過、誰拿得到管理員權限'],
  goalAt: [2, 3, 5], /* 每個學習目標在第幾個上課步驟教完（從 0 數），見 EXTENDING.md */
  quizLabel: '找碴題＋指令題＋選擇題',
  teaser: '`/etc/passwd` 最後一行，多了一個沒人認得的帳號 backup2。',
  story: {
    title: '沒人認得的帳號',
    scene: '🪪',
    lines: [
      '阿哲湊過來看了一眼 `/etc/passwd`，臉色變了。',
      '阿哲：「沒有。這個帳號不是我開的，也不是你。」',
      '小安：「會不會是上一家廠商留下來的？名字叫 backup，看起來很正常啊。」',
      '阿哲：「你看它第三格。」',
      '那一格寫著 0。小安往上翻，整個檔案裡第三格是 0 的只有兩行：root，還有 backup2。',
      '阿哲：「UID 0 就是房東。有人偷偷打了一把房東鑰匙，還取了一個看起來很無聊的名字。」',
      '小安：「那它是什麼時候進來的？」',
      '阿哲：「主機都有記下來。去翻登入紀錄。」'
    ],
    bridge: '要知道誰進來過，要看兩本簿子：住戶名冊，還有門口警衛的進出登記簿。'
  },
  core: [
    { type: 'p', text: 'Linux 的帳號都寫在 `/etc/passwd`，這就是住戶名冊。每行一個帳號，用冒號 `:` 分成七格：' },
    { type: 'code', lines: ['backup2:x:0:0::/home/backup2:/bin/bash'] },
    { type: 'table', title: '七格拆開來看', head: ['格', '內容', '這一行寫的', '說明'], rows: [
      ['1', '帳號名稱', 'backup2', '名字可以隨便取'],
      ['2', '密碼', 'x', '真的密碼不放這裡，放在 `/etc/shadow`'],
      ['3', '[[UID]]', '**0**', '0 就是 root，系統只認數字不認名字'],
      ['4', '群組編號 GID', '0', '0 是 root 群組'],
      ['5', '說明', '（空白）', '正常帳號通常會寫是誰'],
      ['6', '家目錄', '/home/backup2', '登入後一開始在哪裡'],
      ['7', '登入用的 shell', '/bin/bash', '`/usr/sbin/nologin` 代表不能登入']
    ]},
    { type: 'p', text: '為什麼密碼要另外放？因為 `/etc/passwd` 大家都要讀（系統靠它把 UID 翻成名字），`/etc/shadow` 只有 root 讀得到，裡面放的是密碼的[[Hash|雜湊值]]（{{lesson:6}}）。\n所以一般使用者 `cat /etc/shadow` 會看到 Permission denied，要在前面加 [[sudo]]，跟房東借鑰匙（{{lesson:3}}）。' },
    { type: 'steps', title: '查「誰進來過」的三個地方', items: [
      { icon: '📒', t: '`last`：進出登記簿', d: '誰、從哪個 IP、什麼時候登入、待了多久。' },
      { icon: '📜', t: '`/var/log/auth.log`：警衛的值班日誌', d: '每一次登入嘗試都記，成功的寫 `Accepted`，失敗的寫 `Failed`，連帳號建立、密碼修改也會留下一行。' },
      { icon: '🔑', t: '`/etc/group` 的 sudo 群組：誰能借房東鑰匙', d: '在 sudo 群組裡的人，可以用 sudo 做任何事。名單越短越好。' }
    ]},
    { type: 'p', text: '還記得 {{lesson:11}} 學過的嗎？同一個 IP 連續好幾行 `Failed password`，最後接一行 `Accepted password`，就是[[BruteForce|暴力破解]]猜中了。' },
    { type: 'code', lines: [
      'Nov 24 03:13:40 web01 sshd[2170]: Failed password for test from 203.0.113.45 port 51290 ssh2',
      'Nov 24 03:13:51 web01 sshd[2170]: Failed password for test from 203.0.113.45 port 51290 ssh2',
      'Nov 24 03:14:22 web01 sshd[2188]: Accepted password for test from 203.0.113.45 port 51340 ssh2'
    ], caption: 'test 是上一家廠商留下來的測試帳號，密碼五年沒改過。' },
    { type: 'tip', text: 'UID 0 不一定叫 root。盤點帳號時要看第三格，不要只看名字。' }
  ],
  versus: {
    attack: [
      { t: '撿沒人管的帳號', d: '測試帳號、離職員工的帳號、廠商的帳號，密碼通常很久沒改，也沒人在看。' },
      { t: '開一個 UID 0 的分身', d: '名字取得很無聊，像 backup2、sysadm，混在帳號清單裡不容易被注意。' },
      { t: '清掉或改寫登入紀錄', d: '拿到 root 之後，連 auth.log 都改得了。' }
    ],
    defense: [
      { t: '定期盤點帳號', d: '用不到的帳號直接停用；特別檢查第三格是 0 的有沒有 root 以外的。' },
      { t: '關掉密碼登入，改用金鑰', d: '`sshd_config` 設 `PasswordAuthentication no`、`PermitRootLogin no`，暴力猜密碼就沒用了。' },
      { t: 'Log 即時送到別台', d: '紀錄一產生就送到另一台主機或 [[SIEM]]，入侵者就算拿到 root，也改不到已經送走的那份。' }
    ]
  },
  takeaways: [
    '`/etc/passwd` 每行一個帳號，第三格 UID 是 0 就等於 root。',
    '密碼的雜湊值放在 `/etc/shadow`，只有 root 讀得到。',
    '查誰進來過：`last` 看登入、`auth.log` 看每一次嘗試、sudo 群組看誰拿得到房東鑰匙。'
  ],
  cliff: '時間軸拼出來了：24 號凌晨 test 被猜中密碼，25 號 backup2 出現，26 號凌晨 backup2 登入。\n小安鬆了一口氣：「那把 backup2 停掉就好了吧？」\n阿哲指著 CPU 的曲線：「它進來不是為了參觀。先看看它留下什麼在跑。」',
  terms: ['UID', 'root', 'sudo', 'Hash', 'BruteForce', 'Log'],
  quiz: [
    { type: 'spot', ref: 'core', mono: true,
      q: '這是 web01 的 `auth.log` 片段。找出 **3 行**最值得追查的紀錄。',
      lines: [
        { t: 'Nov 23 17:40:02 sshd: Accepted publickey for zhe from 10.0.0.12', why: '阿哲從公司內網用金鑰登入，正常。' },
        { t: 'Nov 24 03:12:01 sshd: Failed password for invalid user admin from 203.0.113.45', why: '網路上每天都有人亂猜 admin，失敗了就還好。真正要看的是後面有沒有成功。' },
        { t: 'Nov 24 03:12:40 sshd: Failed password for root from 203.0.113.45', why: '猜 root 也是常見的掃描，失敗了沒進來。' },
        { t: 'Nov 24 03:14:22 sshd: Accepted password for test from 203.0.113.45', bad: true, why: '同一個 IP 猜了一輪之後，用密碼登入 test 成功了：暴力破解猜中。' },
        { t: 'Nov 25 02:00:01 CRON: session opened for user root', why: '每天凌晨兩點的備份排程，單看這行是正常的。' },
        { t: 'Nov 25 02:00:02 useradd: new user: name=backup2, UID=0, GID=0', bad: true, why: '有人建了一個 UID 0 的帳號，等於多了一個 root。' },
        { t: 'Nov 26 01:47:13 sshd: Accepted password for backup2 from 198.51.100.77', bad: true, why: '那個 UID 0 的帳號，半夜從外面的 IP 登入了。' },
        { t: 'Nov 26 09:01:13 sshd: Accepted publickey for an from 10.0.0.15', why: '這是小安自己登入調查。' }
      ],
      explain: '先找「成功」的紀錄，再往前看它之前發生了什麼。失敗的嘗試很多，成功的那一行才是重點。' },
    { type: 'cmd', ref: 'core', machine: 'web01',
      q: '用一個指令，列出最近有哪些帳號登入過這台主機、從哪個 IP 來。',
      accept: [/^last( -n \d+)?$/], want: /backup2\s+pts/, answer: 'last',
      good: '`last` 一眼就看到 backup2 從 198.51.100.77 登入過。',
      explain: 'last 讀的是登入紀錄檔，誰、從哪裡、什麼時候、待多久，一次列出來。' },
    { type: 'cmd', ref: 'core', machine: 'web01',
      q: '你是一般使用者 an。用一行指令讀出 `/etc/shadow` 的內容。',
      want: /backup2:\$y\$/, answer: 'sudo cat /etc/shadow',
      why: '`/etc/shadow` 只有 root 讀得到，要在前面加 `sudo`。',
      good: '加了 sudo，就是跟房東借鑰匙。這一次借用也會被記錄下來。',
      explain: '一般使用者讀不到 shadow 是正常的設計，不是壞掉。' },
    { type: 'choice', ref: 'core',
      q: '`/etc/passwd` 的第二格寫著 `x`，代表什麼？',
      options: [
        { t: '密碼雜湊放在 /etc/shadow', ok: true, why: '`x` 是在說「密碼不在這裡」。passwd 大家都讀得到，所以密碼移到只有 root 能讀的 shadow。' },
        { t: '這個帳號還沒有設定密碼，任何人都可以直接按 Enter 登入', why: '沒有密碼不會寫 x。x 只是說明密碼放在別的地方。' },
        { t: '這個帳號被停用了（x 代表打叉）', why: '停用的帳號，是在 shadow 的密碼欄前面加 `!`。' },
        { t: '這個帳號的密碼就是字母 x', why: '密碼不會用明碼寫在任何檔案裡。' }
      ],
      explain: '名冊公開，密碼另外鎖起來，這就是 passwd 和 shadow 分開的原因。' },
    { type: 'choice', ref: 'versus',
      q: '`/etc/passwd` 裡出現 `sysadm:x:0:0::/home/sysadm:/bin/bash`，最正確的判斷是？',
      options: [
        { t: '名字叫 sysadm，應該是系統管理用的，不用管', why: '名字可以隨便取。重點是第三格 UID 是 0。' },
        { t: 'UID 是 0，等於另一個 root，要立刻追查是誰建的', ok: true, why: '系統只認 UID。除了 root 之外出現 UID 0，幾乎都是後門。' },
        { t: '沒有說明欄，所以是壞掉的帳號', why: '說明欄空白不代表壞掉，正常帳號也可能沒寫。' },
        { t: '家目錄在 /home，又能用 bash，所以是一般使用者', why: '家目錄放哪裡跟權限無關，權限看 UID。' }
      ],
      explain: '盤點帳號時，先找 UID 0，再找不認得的名字。' }
  ]
},

/* ================= 103 ================= */
{
  id: 103, module: 'linux', emoji: '⛏️', minutes: 10,
  title: '它在偷跑什麼？行程與網路連線',
  focus: 'ps、top、ss、挖礦程式的特徵、kill 之前先保全證據',
  goals: ['怎麼看主機上有哪些程式在跑、誰在吃資源、誰在連外面', '怎麼認出冒牌的程式，例如偷偷挖礦的程式', '為什麼停掉它之前，要先保全證據'],
  goalAt: [2, 3, 5], /* 每個學習目標在第幾個上課步驟教完（從 0 數），見 EXTENDING.md */
  quizLabel: '指令題＋找碴題＋選擇題',
  teaser: '一個叫 kworkerd 的東西吃掉了 98% 的 CPU。名字看起來很像系統自己的。',
  story: {
    title: '冒牌的系統行程',
    scene: '⛏️',
    lines: [
      '小安打開 `top`，最上面那一行幾乎沒動過：一個叫 `kworkerd` 的東西，吃掉了 98% 的 CPU。',
      '小安：「kworker 我好像看過，是系統自己的東西吧？」',
      '阿哲：「真的 kworker 是核心的工作行程，名字會用中括號包起來，像 `[kworker/0:1]`。而且它不會住在 /tmp。」',
      '小安改用 `ps aux` 看完整的那一行：`/tmp/.x/kworkerd`。資料夾名字前面還有一個點，平常 `ls` 根本看不到。',
      '小安：「那我直接把它砍掉！」',
      '阿哲：「等一下。它在跟誰講話？它從哪裡來的？砍掉之前，先把能拍的照片都拍下來。」'
    ],
    bridge: '一台主機上同時有上百個程式在跑。要找出冒牌貨，看三件事：誰在吃資源、它住在哪裡、它在跟誰聯絡。'
  },
  core: [
    { type: 'p', text: '正在執行的程式叫[[Process|行程]]，每個都有一個編號 PID。`ps aux` 是拍一張所有行程的快照，`top` 則像即時監視器，最吃資源的排在最上面。' },
    { type: 'table', title: '`ps aux` 每一欄在說什麼', head: ['欄位', '意思', '調查時看什麼'], rows: [
      ['USER', '用誰的身分在跑', 'root 在跑的東西，出事時影響最大'],
      ['PID', '行程編號', '`kill` 要用這個號碼'],
      ['%CPU / %MEM', '吃掉多少 CPU、記憶體', '長時間接近 100% 很可疑'],
      ['START', '什麼時候開始跑', '對照入侵的時間軸'],
      ['COMMAND', '實際執行的指令和路徑', '**最重要**：路徑在哪裡、名字像不像冒牌貨']
    ]},
    { type: 'p', text: '網路連線用 `ss` 看。`ss -tulpn` 列出在等人連進來的門（LISTEN，就是 {{lesson:2}} 的櫃台），`ss -tnp` 列出已經接通（ESTAB）的連線。\n`-p` 會顯示是哪個行程，不過別人的行程要加 sudo 才看得到。' },
    { type: 'tty', title: '它在跟誰講話？', lines: ['$ sudo ss -tnp', 'State   Local Address:Port   Peer Address:Port  Process', 'ESTAB   10.0.0.20:22         10.0.0.15:52088    users:(("sshd",pid=412,fd=4))', 'ESTAB   10.0.0.20:48812      192.0.2.66:3333    users:(("kworkerd",pid=4242,fd=9))'], caption: '第一行是小安自己的 SSH 連線。第二行：kworkerd 正連到外面一台主機的 3333 埠。' },
    { type: 'steps', title: '挖礦程式常見的五個破綻', items: [
      { icon: '🔥', t: 'CPU 長時間接近 100%', d: '正常的服務會忙一陣、閒一陣，挖礦程式是整天全速。' },
      { icon: '🎭', t: '名字模仿系統行程', d: 'kworkerd、systemd-update、[kthreadd]……就是要你以為它是系統的一部分。' },
      { icon: '🗑️', t: '住在誰都能寫的地方', d: '`/tmp`、`/var/tmp`、`/dev/shm`，而且常常藏在 `.` 開頭的資料夾裡。' },
      { icon: '📡', t: '連到礦池常用的埠', d: '3333、4444、5555、7777 這幾個號碼很常見，網址裡也常出現 pool、stratum。' },
      { icon: '👛', t: '設定檔裡有錢包地址', d: '一長串英數字，挖到的錢就是進這個錢包。' }
    ]},
    { type: 'p', text: '這種手法叫[[Cryptojacking|挖礦綁架]]：攻擊者用你的 CPU 和電費，幫自己挖虛擬貨幣。它通常不偷資料，所以很多公司是看到電費帳單或網站變慢才發現。\n不過別忘了，能裝挖礦程式，代表對方早就拿到 root，想做什麼都可以。' },
    { type: 'steps', title: '動手之前，先保全證據', items: [
      { icon: '📸', t: '存下行程清單', d: '`ps aux > ~/evidence/ps.txt`，把現場拍下來。' },
      { icon: '🔌', t: '存下網路連線', d: '`sudo ss -tnp > ~/evidence/ss.txt`，記下它連去哪裡。' },
      { icon: '🧬', t: '算出檔案的雜湊值', d: '`sha256sum /tmp/.x/kworkerd`，像 {{lesson:6}} 學的指紋，之後可以拿去比對是哪一種惡意程式。' },
      { icon: '🕒', t: '記下時間', d: '你做了什麼、幾點做的，都寫下來，之後寫報告用得到。' }
    ]},
    { type: 'tip', text: '[[Evidence|證據保全]]就像車禍現場先拍照再移車。直接 `kill` 掉，記憶體裡的線索就跟著消失了（{{lesson:12}} 那台收銀機也是先拔網路線，不關機）。' }
  ],
  versus: {
    attack: [
      { t: '取一個像系統的名字', d: '在幾百個行程裡，kworkerd 跟 kworker 只差一個字母。' },
      { t: '藏在點開頭的資料夾', d: '`/tmp/.x` 用 `ls` 看不到，要 `ls -a` 才會出現。' },
      { t: '降低存在感', d: '比較聰明的挖礦程式會限制只用一半的 CPU，或白天自動降速，讓人更晚才發現。' }
    ],
    defense: [
      { t: '監控 CPU 長期異常', d: '這次就是 CPU 告警把阿哲叫醒的。' },
      { t: '限制主機往外連', d: '網站主機只需要回應客人，不需要主動連到外面的 3333 埠。用防火牆限制對外連線，挖礦程式就算跑起來也挖不了。' },
      { t: '先存證據，再處理', d: '行程、連線、雜湊值、時間存好，再停掉它。' }
    ]
  },
  takeaways: [
    '`ps aux` 看誰在跑、`top` 看誰在吃資源、`ss` 看誰在連線。',
    '冒牌行程的破綻：路徑在 /tmp、名字模仿系統、連到礦池常用的埠。',
    '停掉之前先保全證據：行程清單、網路連線、雜湊值、時間。'
  ],
  cliff: '證據存好，小安打下 `sudo kill 4242`。CPU 曲線一路掉到 3%，網站恢復正常，兩人去吃了午餐。\n隔天早上九點，小安打開監控，愣住了：CPU，又是 100%。',
  terms: ['Process', 'Cryptojacking', 'Port', 'Hash', 'Evidence'],
  quiz: [
    { type: 'cmd', ref: 'core', machine: 'web01',
      q: '列出主機上**所有**正在執行的行程，包括其他使用者的。',
      accept: [/^(sudo )?ps (aux|-aux|-ef|-e|-A|ax)( --sort=-?%?cpu)?$/, /^(sudo )?top$/], answer: 'ps aux',
      good: '在最下面那幾行，找到 `/tmp/.x/kworkerd` 了嗎？',
      explain: 'ps aux 是快照，top 是即時監視；調查時兩個都很常用。' },
    { type: 'spot', ref: 'core', mono: true,
      q: '這是 `ps aux` 和 `sudo ss -tnp` 的片段。找出 **2 行**屬於冒牌貨的紀錄。',
      lines: [
        { t: 'root        15  0.0  0.0  [kworker/0:1-events]', why: '名字用中括號包起來，這是真的核心工作行程。' },
        { t: 'mysql      611  0.8  9.8  /usr/sbin/mysqld', why: '資料庫，住在正常的系統路徑，用 mysql 帳號在跑。' },
        { t: 'www-data   703  0.4  0.3  nginx: worker process', why: '網站伺服器，正常。' },
        { t: 'root      4242 98.7  2.4  /tmp/.x/kworkerd -c /tmp/.x/config.json', bad: true, why: 'CPU 98.7%、住在 /tmp 的隱藏資料夾、名字模仿 kworker，三個破綻全中。' },
        { t: 'ESTAB  10.0.0.20:22     10.0.0.15:52088   users:(("sshd",pid=412))', why: '這是小安自己從內網連進來的 SSH。' },
        { t: 'ESTAB  10.0.0.20:443    203.0.113.88:61234 users:(("nginx",pid=703))', why: '客人在逛官網，正常。' },
        { t: 'ESTAB  10.0.0.20:48812  192.0.2.66:3333   users:(("kworkerd",pid=4242))', bad: true, why: '主動往外連到 3333 埠，礦池最常用的號碼之一。' }
      ],
      explain: '看路徑、看名字、看它連去哪裡。三個線索湊在一起，冒牌貨就藏不住了。' },
    { type: 'cmd', ref: 'core', machine: 'web01',
      q: '查出 kworkerd 正在連線到哪一個 IP。（提示：要看到是哪個程式的連線，記得加 sudo）',
      want: /192\.0\.2\.66:3333.*kworkerd/, answer: 'sudo ss -tnp',
      why: '`-t` TCP、`-n` 顯示數字、`-p` 顯示程式；別人的程式要加 sudo 才看得到名字。',
      good: '192.0.2.66 的 3333 埠，這個 IP 要記進證據裡。',
      explain: 'ss -tnp 看「現在接通的連線」，加 sudo 才看得到每一條是誰的。' },
    { type: 'choice', ref: 'core',
      q: '確定 kworkerd 是挖礦程式了。下一步最應該做什麼？',
      options: [
        { t: '馬上 `sudo kill 4242` 停掉它，越快越好', why: '停掉之後，記憶體裡的線索、它正在連的 IP 都會消失，之後很難查它從哪裡來。' },
        { t: '先存證據，再停掉它', ok: true, why: '先保全證據再處理。這幾個指令幾秒鐘就跑完了，不差這一點時間。' },
        { t: '直接刪掉 /tmp/.x 整個資料夾', why: '檔案刪了也沒用，行程還在記憶體裡跑，而且證據也沒了。' },
        { t: '重開機', why: '重開機會清掉記憶體裡所有線索，而且如果它有設定開機自動啟動，重開機後還是會回來。' }
      ],
      explain: '車禍現場先拍照再移車。資安事件也一樣，先存證據再動手。' },
    { type: 'choice', ref: 'core',
      q: '下面哪一個名字，最像是**真正的**系統核心行程？',
      options: [
        { t: '`[kworker/1:2-events]`', ok: true, why: '核心行程在 ps 裡會用中括號包起來，而且沒有檔案路徑。' },
        { t: '`/tmp/.x/kworkerd`', why: '系統程式不會住在 /tmp 的隱藏資料夾裡。' },
        { t: '`/var/tmp/systemd-update`', why: '名字裝成 systemd，但住在誰都能寫的 /var/tmp，很可疑。' },
        { t: '`/dev/shm/.k/kthreadd`', why: '真的 kthreadd 會寫成 `[kthreadd]`，不會住在 /dev/shm。' }
      ],
      explain: '名字可以模仿，路徑很難裝。看到 /tmp、/var/tmp、/dev/shm 就要多看兩眼。' }
  ]
},

/* ================= 104 ================= */
{
  id: 104, module: 'linux', emoji: '⏰', minutes: 10,
  title: '砍了又回來：排程與持久化',
  focus: 'crontab、systemd 服務、authorized_keys、處理順序',
  goals: ['駭客怎麼讓惡意程式「砍了又回來」，這叫持久化', '要去哪裡找：排程、系統服務、SSH 金鑰', '清除時的正確順序'],
  goalAt: [1, 3, 5], /* 每個學習目標在第幾個上課步驟教完（從 0 數），見 EXTENDING.md */
  quizLabel: '指令題＋流程排序題＋選擇題',
  teaser: '行程砍掉了，隔天早上又出現。這次要把它所有的後路一次找出來。',
  story: {
    title: '每天叫它起床的鬧鐘',
    scene: '⏰',
    lines: [
      '小安：「我明明砍掉了啊！」',
      '阿哲：「你砍掉的是它的身體。它還留著好幾把鑰匙，跟一個每天叫它起床的鬧鐘。」',
      '阿哲在白板上畫了三個框：排程、服務、鑰匙。「這種被清掉還能自己回來的手法，叫做持久化。」',
      '阿哲：「另外還有一件事沒搞懂。test 只是普通帳號，它怎麼開得出 UID 0 的 backup2？」',
      '小安想起 auth.log 裡，useradd 那行的前一行是 CRON，時間是凌晨兩點整。',
      '小安：「是排程幫它開的？」',
      '阿哲：「去把排程翻出來。這次要全部找到，一次清乾淨。」'
    ],
    bridge: '攻擊者留後路的地方，來來去去就那幾個。像大掃除一樣，一間一間檢查。'
  },
  core: [
    { type: 'p', text: '[[Cron|排程]]是 Linux 的鬧鐘。`crontab -l` 看自己的，`sudo crontab -l` 看 root 的，系統層級的寫在 `/etc/crontab`。每一行前面五格是時間：' },
    { type: 'table', title: '排程的時間怎麼讀', head: ['寫法', '意思'], rows: [
      ['`0 2 * * *`', '每天 02:00（分、時、日、月、星期，`*` 是「每一個」）'],
      ['`0 4 * * *`', '每天 04:00'],
      ['`*/10 * * * *`', '每 10 分鐘'],
      ['`@reboot`', '每次開機']
    ]},
    { type: 'steps', title: '最常見的三種[[Persistence|持久化]]', items: [
      { icon: '⏰', t: '排程', d: 'root 的 crontab 多了 `0 4 * * * /var/tmp/.update.sh`：每天四點檢查挖礦程式還在不在，不在就重新下載。這就是它「隔天又回來」的原因。' },
      { icon: '⚙️', t: '系統服務', d: '`/etc/systemd/system/kworkerd.service`，取名叫 Kernel Worker Daemon，每次開機自動執行。用 `systemctl status` 查。' },
      { icon: '🔑', t: 'SSH 金鑰', d: '`/root/.ssh/authorized_keys` 多了一把不認得的公鑰。就算改了所有密碼，攻擊者還是能用這把鑰匙直接登入。這是一種[[Backdoor|後門]]。' }
    ]},
    { type: 'p', text: '再加上 {{lesson:102}} 找到的 UID 0 帳號 backup2，一共四條後路。少清一條，它就會回來。' },
    { type: 'p', text: '最後的謎底在 `/opt/scripts/backup.sh`：' },
    { type: 'tty', lines: ['$ ls -l /opt/scripts/backup.sh', '-rwxrwxrwx 1 root root 243 Nov 24 03:22 /opt/scripts/backup.sh'], caption: '權限 777，誰都能改；修改時間是 test 登入的那天凌晨。' },
    { type: 'p', text: '這個備份腳本每天凌晨兩點由 root 執行，權限卻是 777。test 登入後，在裡面加了一行 `useradd`；隔天兩點，root 照常執行備份，順手幫攻擊者開了 backup2。\n這就是 {{lesson:3}} 說的「在誰都能改的檔案裡加料」，也是一次[[PrivEsc|權限提升]]。' },
    { type: 'steps', title: '處理順序（照 {{lesson:12}} 的 IR 流程）', items: [
      { icon: '📸', t: '① 保全證據', d: '排程、服務檔、金鑰、腳本的內容和雜湊值，全部先存一份。' },
      { icon: '🧱', t: '② 圍堵', d: '用防火牆擋掉攻擊者的 IP，斷開它的連線。' },
      { icon: '🧹', t: '③ 一次清除', d: '排程、服務、金鑰、backup2 帳號、挖礦程式，同一段時間內全部清掉，最後才 kill。只清一半，攻擊者會發現，然後換個地方藏。' },
      { icon: '🩹', t: '④ 補好入口', d: 'backup.sh 改回 755、停用 test、改掉所有密碼、`sshd_config` 關掉密碼登入和 root 直接登入。' },
      { icon: '👀', t: '⑤ 觀察', d: '接下來幾天盯著 CPU 和對外連線，確定沒有再回來。' }
    ]},
    { type: 'tip', text: '最保險的做法其實是重建：被拿到 root 的主機，你永遠沒辦法百分之百確定清乾淨了。先用乾淨的備份重建一台，補好漏洞再上線。' }
  ],
  versus: {
    attack: [
      { t: '多留幾條路', d: '排程、服務、金鑰、分身帳號，被清掉一條還有別條。' },
      { t: '取一個無聊的名字', d: 'kworkerd.service、.update.sh，看起來就像系統本來就有的東西。' },
      { t: '改合法的腳本', d: '不自己新增檔案，而是在原本就會被執行的 backup.sh 裡加一行，更難被發現。' }
    ],
    defense: [
      { t: '定期盤點後路', d: '排程、`/etc/systemd/system`、每個帳號的 `authorized_keys`，列一張清單定期比對。' },
      { t: '監控重要檔案有沒有被改', d: '檔案完整性監控會在 backup.sh 被改的那一刻發出告警。' },
      { t: '找出誰都能寫的檔案', d: '`find / -perm -o+w -type f` 找出其他人能寫的檔案，特別是會被 root 執行的。' }
    ]
  },
  takeaways: [
    '持久化常見三種：排程、系統服務、SSH 金鑰，再加上 UID 0 的分身帳號。',
    '處理順序：先保全證據、再圍堵、一次清乾淨，最後補好入口。',
    '被拿到 root 的主機，最穩的做法是用乾淨的備份重建。'
  ],
  cliff: '主機清乾淨、漏洞補好，阿哲畫了一張時間軸給娟姐看。\n娟姐看了很久，只問了一句：「所以從他猜到密碼，到我們發現，中間隔了兩天？」\n阿哲點頭：「而且是因為他太貪心，把 CPU 吃滿了。如果他安安靜靜的，我們可能到現在都不知道。」\n隔週，娟姐簽了一份外包 SOC 的合約。',
  terms: ['Cron', 'Persistence', 'Backdoor', 'PrivEsc', 'Evidence', 'IR'],
  quiz: [
    { type: 'cmd', ref: 'core', machine: 'web01-day2',
      q: '你是一般使用者 an。查看 **root** 的排程。',
      want: /\.update\.sh/, answer: 'sudo crontab -l',
      why: '`crontab -l` 只會列出你自己的排程；要看 root 的，前面加 `sudo`。',
      good: '`0 4 * * *`：每天凌晨四點，把挖礦程式叫回來。',
      explain: 'sudo crontab -l 就是用 root 的身分列出 root 自己的排程。' },
    { type: 'choice', ref: 'core',
      q: '排程裡寫著 `0 4 * * * /var/tmp/.update.sh`，意思是？',
      options: [
        { t: '每天凌晨 4 點執行一次', ok: true, why: '五格依序是分、時、日、月、星期。0 分、4 時，其他都是「每一個」。' },
        { t: '每 4 分鐘執行一次', why: '每 4 分鐘會寫成 `*/4 * * * *`。' },
        { t: '每個月 4 號執行', why: '日期在第三格，這裡第三格是 `*`。' },
        { t: '開機後第 4 秒自動執行一次', why: '開機執行要寫 `@reboot`，而且 cron 沒有秒這一格。' }
      ],
      explain: '分、時、日、月、星期，五格記熟，排程就看得懂了。' },
    { type: 'order', ref: 'core',
      q: '把清除入侵者的步驟排出正確順序。',
      items: [
        '存下排程、服務檔、金鑰和腳本的內容與雜湊值',
        '用防火牆擋掉攻擊者的 IP，斷開它的連線',
        '一次清掉排程、服務、金鑰、backup2 帳號，最後停掉挖礦程式',
        '把 backup.sh 改回 755、停用 test、改掉密碼、關閉密碼登入',
        '持續觀察幾天，確定沒有再出現'
      ],
      explain: '保全、圍堵、清除、修補、觀察。順序錯了，不是證據不見，就是它又回來。' },
    { type: 'cmd', ref: 'core', machine: 'web01-day2',
      q: '`/opt/scripts/backup.sh` 現在是 777。把它改成：主人可以讀、寫、執行，其他人只能讀和執行。（檔案的主人是 root）',
      test: (api) => api.mode('/opt/scripts/backup.sh') === '-rwxr-xr-x', answer: 'sudo chmod 755 /opt/scripts/backup.sh',
      why: 'rwx = 7、r-x = 5，所以是 755。檔案是 root 的，要加 sudo 才改得動。',
      good: '改好了。現在只有 root 能修改這個會被 root 執行的腳本。',
      explain: '會被 root 執行的檔案，絕對不能讓其他人改。這次整件事就是從這一個 777 開始的。' },
    { type: 'choice', ref: 'versus',
      q: '為什麼阿哲說：被拿到 root 的主機，最保險的做法是重建？',
      options: [
        { t: '可能還藏著你沒找到的後門', ok: true, why: 'root 什麼都能改，連查看用的指令都可能被換掉。找到四條後路，不代表只有四條。' },
        { t: '挖礦程式長時間把 CPU 吃滿，主機的硬體可能已經受損', why: '挖礦會讓機器很操，但重建是為了確保系統乾淨，不是修硬體。' },
        { t: '被改過的系統檔案太多，一個一個刪太慢', why: 'Linux 當然可以刪檔案，問題是你不知道還有哪些該刪。' },
        { t: '資安法規定被入侵的主機一定要重建', why: '沒有這種規定，這是實務上最穩的做法。' }
      ],
      explain: '清得再仔細，也比不上一台確定乾淨的新主機。重建之前，記得先把入口補好。' }
  ]
}
);

/* ================= 互動上課步驟 ================= */
window.STEPS[101] = [
  { kind: 'info', coach: 'zhe-calm',
    say: '連上主機後，最下面那行 `an@web01:~$` 叫提示字元。它一直在告訴你三件事：你是誰、在哪台主機、站在哪個資料夾。',
    figure: '<div class="flowfig"><span class="node mono">an</span><span class="arrow">@</span><span class="node mono">web01</span><span class="arrow">:</span><span class="node mono hl">~</span><span class="arrow">$</span><span class="node">一般使用者</span></div>' },
  { kind: 'choice', q: '提示字元變成 `an@web01:/var/log$`，代表什麼？',
    opts: [
      { t: '你現在站在 /var/log 資料夾', ok: true, why: '對！冒號後面就是你現在的位置。' },
      { t: '你已經變成 root，可以改任何東西了', why: '結尾還是 `$`。root 的結尾會是 `#`。' },
      { t: '主機名稱被改成了 /var/log', why: '主機名稱是 @ 後面的 web01，沒有變。' }
    ] },
  { kind: 'terminal', machine: 'web01', coach: 'zhe-smile',
    say: '換你打。打完按 Enter。這幾個指令都只看不改，打錯也不會怎樣。',
    tasks: [
      { goal: '我在哪裡？打 `pwd` 問問看', fill: 'pwd', cmd: ['pwd'], note: '`/home/an` 就是你的家目錄，也就是提示字元裡的 `~`。' },
      { goal: '旁邊有什麼？用 `ls` 列出來', fill: 'ls', cmd: [/^ls( -[a-zA-Z]+)?( \.| ~)?$/], note: '有一個 `note.txt`，看名字像是有人留給你的。' },
      { goal: '用 `cat` 讀讀看 `note.txt`', fill: 'cat note.txt', out: /阿哲/, note: '紀錄都在 `/var/log`，等一下就過去看。' },
      { goal: '有沒有藏起來的檔案？在 `ls` 後面加上 `-a`', fill: 'ls -a', cmd: [/^ls -[a-zA-Z]*a[a-zA-Z]*( \.| ~)?$/], note: '名字開頭是點的檔案，平常 `ls` 不會顯示。很多惡意程式就愛藏在這種地方，記住 `-a`。' }
    ],
    good: '你已經會在一台陌生主機裡「看東西」了。' },
  { kind: 'flip', q: '路徑有四種常見的寫法。', hint: '把四張卡都翻過來看看',
    cards: [
      { t: '/var/log', d: '**絕對路徑**：從最上層 `/` 開始寫，像從大樓門口開始報路。不管你站在哪裡都能用。' },
      { t: 'nginx', d: '**相對路徑**：從你現在站的地方開始算。\n在 `/var/log` 裡寫 `nginx`，就是 `/var/log/nginx`。' },
      { t: '..', d: '**上一層**。在 `/var/log` 打 `cd ..`，就會回到 `/var`。' },
      { t: '~', d: '**自己的家**。an 的家是 `/home/an`。只打 `cd` 不加東西，也會回家。' }
    ],
    good: '絕對路徑最保險，相對路徑打起來比較短，兩種都會用到。' },
  { kind: 'terminal', machine: 'web01', coach: 'zhe-calm',
    say: '去紀錄都放在那裡的 `/var/log` 看看。',
    tasks: [
      { goal: '走到 `/var/log`', fill: 'cd /var/log', test: (api) => api.cwd === '/var/log', note: '看提示字元，`~` 變成 `/var/log` 了。' },
      { goal: '列出這裡的檔案，加上 `-l` 看詳細資料', fill: 'ls -l', cmd: [/^ls -[a-zA-Z]*l[a-zA-Z]*( \.)?$/], note: '每一行開頭那串就是 {{lesson:3}} 學過的權限。開頭是 `d` 的 `nginx` 是一個資料夾。' },
      { goal: '網站變慢了，看看網站伺服器的錯誤紀錄 `nginx/error.log`', fill: 'cat nginx/error.log', out: /timed out/, note: '一大堆 `upstream timed out`：網站後端忙到來不及回應客人。' }
    ],
    good: '用相對路徑 `nginx/error.log`，就不用每次都打完整的 `/var/log/nginx/error.log`。' },
  { kind: 'info', coach: 'zhe-smile',
    say: 'Log 一長，一行一行看會看到眼花。這時候用管線 `|`：把前一個指令的輸出，倒進下一個指令。`grep` 是篩子，只留下有關鍵字的那幾行。',
    figure: '<div class="flowfig"><span class="node mono">cat error.log</span><span class="arrow">|</span><span class="node mono hl">grep "timed out"</span><span class="arrow">只剩</span><span class="node">有關的那幾行</span></div>' },
  { kind: 'terminal', machine: 'web01', cwd: '/var/log',
    tasks: [
      { goal: '只看有 `timed out` 的行（關鍵字有空白，要加引號）', fill: 'cat nginx/error.log | grep "timed out"', test: onlyTimedOut, note: '也可以直接寫 `grep "timed out" nginx/error.log`，效果一樣。' },
      { goal: '總共有幾行？在後面再接上 `| wc -l`', fill: 'grep "timed out" nginx/error.log | wc -l', out: /^\s*9\s*$/, note: '9 次逾時，全部在今天凌晨兩點之後，跟 CPU 爆掉的時間對上了。' },
      { goal: '忘記指令怎麼用？試試 `grep --help`', fill: 'grep --help', cmd: [/^\S+ --help$/], note: '幾乎每個指令都有 `--help`。真的主機上還可以打 `man grep` 看完整說明書。' }
    ],
    good: '管線可以一直接下去。之後查 Log，你會一直用到 `grep` 跟 `|`。' },
  { kind: 'choice', q: '下面哪一個指令，按 Enter 之前最該停下來想一想？',
    opts: [
      { t: '`rm -r /var/www/shop`', ok: true, why: '`rm` 會刪除，`-r` 連整個資料夾。Linux 沒有資源回收筒。' },
      { t: '`ls -la /var/www/shop`', why: '`ls` 只是列出來看。' },
      { t: '`grep error /var/log/syslog`', why: '`grep` 只是篩選，不會改檔案。' }
    ] }
];

window.STEPS[102] = [
  { kind: 'info', coach: 'zhe-calm',
    say: '`/etc/passwd` 是住戶名冊，每行一個帳號，用冒號分成七格。先來看看 backup2 那一行。',
    figure: '<div class="flowfig"><span class="node mono">backup2</span><span class="arrow">:</span><span class="node mono">x</span><span class="arrow">:</span><span class="node mono hl">0</span><span class="arrow">:</span><span class="node mono">0</span><span class="arrow">:</span><span class="node mono">/home/backup2</span><span class="arrow">:</span><span class="node mono">/bin/bash</span></div>' },
  { kind: 'flip', q: '七格裡面，調查時最常看這四格。', hint: '翻開每一張',
    cards: [
      { t: '第 1 格：帳號名稱', d: '名字可以隨便取。backup2 聽起來很正常，但正不正常不看名字。' },
      { t: '第 2 格：x', d: '代表「密碼不在這裡」。\n真的密碼雜湊值放在只有 root 讀得到的 `/etc/shadow`。' },
      { t: '第 3 格：UID', d: '系統只認這個數字。**0 就是 root**，不管名字叫什麼。' },
      { t: '第 7 格：shell', d: '`/bin/bash` 可以登入；`/usr/sbin/nologin` 代表這個帳號不能登入。' }
    ],
    good: '盤點帳號時，先找第三格是 0 的。' },
  { kind: 'terminal', machine: 'web01', coach: 'zhe-smile',
    say: '用你上一關學的 `cat` 和 `grep`，自己查一遍。',
    tasks: [
      { goal: '印出 `/etc/passwd`，找到最後一行的 backup2', fill: 'cat /etc/passwd', out: /backup2:x:0:0/, note: '第三格是 0。整個檔案裡，第三格是 0 的只有 root 跟 backup2。' },
      { goal: '試試看讀 `/etc/shadow`', fill: 'cat /etc/shadow', test: (api, res) => /shadow/.test(res.line), note: '一般使用者讀不到，出現 Permission denied 是正常的。密碼的雜湊值只給 root 看。' },
      { goal: '在前面加上 `sudo`，跟房東借鑰匙再讀一次', fill: 'sudo cat /etc/shadow', out: /backup2:\$y\$/, note: 'backup2 的密碼最後修改日是 20782，換算成日期是 11 月 25 日，跟它出現的時間對得上。' },
      { goal: '誰可以用 sudo？在 `/etc/group` 裡找 `sudo` 那一行', fill: 'grep sudo /etc/group', out: /sudo:x:27/, note: '只有阿哲跟你。backup2 不需要 sudo，因為它本身就是 UID 0。' }
    ],
    good: '名冊看完了，接下來看登記簿。' },
  { kind: 'choice', q: '一般使用者 `cat /etc/shadow` 出現 Permission denied，代表什麼？',
    opts: [
      { t: '正常，這個檔案本來就只有 root 能讀', ok: true, why: '對，這是刻意的設計。要讀就加 sudo，而且會留下紀錄。' },
      { t: '主機可能被駭了，駭客把這個檔案整個加密鎖住', why: '這是正常的權限設定，不是被駭。' },
      { t: '這個檔案不見了，可能被別人刪掉了', why: '檔案不見會顯示 No such file or directory。' }
    ] },
  { kind: 'terminal', machine: 'web01', coach: 'zhe-calm',
    say: '來翻登記簿。`last` 看登入紀錄，`auth.log` 看每一次嘗試。',
    tasks: [
      { goal: '用 `last` 看最近誰登入過', fill: 'last', cmd: [/^last( -n \d+)?$/], note: 'backup2 在 26 號凌晨 01:47 從 198.51.100.77 登入；再往下，24 號凌晨還有一筆 test 從 203.0.113.45 登入。' },
      { goal: '在 `/var/log/auth.log` 裡，只看有 `Accepted`（登入成功）的行', fill: 'grep Accepted /var/log/auth.log', test: (api, res) => /Accepted/.test(res.out) && !/Failed/.test(res.out), note: '先找成功的。test 和 backup2 都是用密碼登入，而且都從外面的 IP 來。' },
      { goal: '那 203.0.113.45 之前做了什麼？用 `grep 203.0.113.45` 把它的紀錄全部挑出來', fill: 'grep 203.0.113.45 /var/log/auth.log', test: (api, res) => /Failed/.test(res.out) && /Accepted password for test/.test(res.out), note: 'admin、oracle、root、ubuntu 一個一個猜，最後猜中 test。這就是暴力破解。' },
      { goal: '最後，backup2 是怎麼被建立的？在 auth.log 找 `useradd`', fill: 'grep useradd /var/log/auth.log', test: (api, res) => /useradd/.test(res.out), note: '凌晨兩點整、由 root 建立的。可是 test 只是普通帳號……這個謎題 {{lesson:104}} 會解開。' }
    ],
    good: '時間軸出來了：24 號 test 被猜中 → 25 號 backup2 出現 → 26 號 backup2 登入。' },
  { kind: 'bins', q: '這些紀錄，哪些要追查？', bins: ['正常', '要追查'],
    items: [
      { t: '阿哲從 10.0.0.12 用金鑰登入', bin: 0 },
      { t: 'test 從 203.0.113.45 用密碼登入成功', bin: 1 },
      { t: '有人亂猜 admin，失敗了', bin: 0 },
      { t: '建立了一個 UID 0 的帳號', bin: 1 }
    ],
    good: '全對。失敗的嘗試每天都有，成功的那一行才是重點。',
    bad: '有幾張放錯了。記得：先找成功登入，再找 UID 0。' }
];

window.STEPS[103] = [
  { kind: 'info', coach: 'zhe-calm',
    say: '先講這次的犯人：**挖礦程式**。它偷用你的主機去算一種很耗電的數學題，算出來就能換成加密貨幣，錢進攻擊者的口袋，電費和變慢的主機留給你。\n很多台被駭的電腦會一起連到同一個「**礦池**」分工算題目，所以它一定會往外連線。\n主機上正在跑的程式叫**行程**，每個都有編號 PID。`top` 像即時監視器，`ps aux` 像拍一張快照。先看看是誰在吃 CPU。' },
  { kind: 'terminal', machine: 'web01', coach: 'zhe-smile',
    tasks: [
      { goal: '打 `top`，看最上面是誰', fill: 'top', cmd: ['top'], note: 'kworkerd 吃掉 98.7% 的 CPU，PID 是 4242。可是 top 只看得到短短的名字。' },
      { goal: '用 `ps aux` 看完整的指令和路徑', fill: 'ps aux', cmd: [/^(sudo )?ps (aux|-aux|-ef)( --sort=-?%?cpu)?$/], note: '完整路徑是 `/tmp/.x/kworkerd`。再往上看，真的核心行程長這樣：`[kworker/0:1-events]`，用中括號包起來。' },
      { goal: '太多行了，用管線只挑出 `kworker`', fill: 'ps aux | grep kworker', test: (api, res) => /kworkerd/.test(res.out) && res.out.split('\n').length <= 4, note: '一真一假擺在一起，差別很明顯：真的沒有路徑，假的住在 /tmp。' }
    ],
    good: '冒牌貨找到了。接下來看它跟誰聯絡。' },
  { kind: 'terminal', machine: 'web01', coach: 'zhe-calm',
    say: '用 `ss` 看網路連線。`-t` 只看 TCP、`-n` 直接顯示數字、`-p` 顯示是哪個程式。',
    tasks: [
      { goal: '先看主機開了哪些門：`ss -tulpn`', fill: 'ss -tulpn', cmd: [/^(sudo )?ss -[a-z]*l[a-z]*$/], note: '22、80、443 對外開著，3306 資料庫只開給自己（127.0.0.1）。這幾扇門都是正常的。' },
      { goal: '再看現在接通的連線：`ss -tnp`', fill: 'ss -tnp', cmd: ['ss -tnp', 'ss -ntp', 'ss -tpn', 'ss -antp', 'ss -tanp'], note: '有一條連到 192.0.2.66 的 3333 埠，可是看不到是誰的連線。別人的程式要加 sudo。' },
      { goal: '加上 `sudo` 再看一次', fill: 'sudo ss -tnp', out: /kworkerd/, note: '就是 kworkerd。3333 號 Port（中文也叫「埠」）是礦池最常用的號碼之一。' }
    ],
    good: '吃滿 CPU、住在 /tmp、名字模仿系統、連到礦池常用的埠，四個破綻全中。' },
  { kind: 'terminal', machine: 'web01', coach: 'zhe-smile',
    say: '去它住的地方看看。資料夾名字開頭是點，記得加 `-a`。',
    tasks: [
      { goal: '用 `ls -la /tmp` 找出藏起來的資料夾', fill: 'ls -la /tmp', cmd: [/^ls -[a-zA-Z]*a[a-zA-Z]* \/tmp\/?$/], note: '有一個 `.x`，26 號凌晨 02:02 建立的，就在 backup2 登入之後。' },
      { goal: '看看 `/tmp/.x/config.json` 寫了什麼', fill: 'cat /tmp/.x/config.json', out: /pool\.coinmine/, note: '礦池網址加上一長串錢包地址。挖到的錢，全部進這個錢包。' },
      { goal: '用 `file` 確認 `kworkerd` 是什麼檔案', fill: 'file /tmp/.x/kworkerd', out: /ELF/, note: 'ELF 是 Linux 的執行檔。用 `cat` 看會是一堆亂碼，所以先用 `file` 看類型。' }
    ],
    good: '它的身分、住處、聯絡對象都查清楚了。' },
  { kind: 'choice', q: '確定 kworkerd 是挖礦程式了，下一步呢？',
    opts: [
      { t: '先把現場存下來，再停掉它', ok: true, why: '對，先保全證據。幾個指令幾秒鐘就跑完了。' },
      { t: '馬上 `sudo kill 4242`', why: '停掉之後，它正在連的 IP、記憶體裡的線索都會消失。' },
      { t: '重開機', why: '重開機會清掉線索，而且它可能設定了開機自動啟動。' }
    ] },
  { kind: 'terminal', machine: 'web01', coach: 'zhe-calm',
    say: '在家目錄建一個 `evidence` 資料夾，把現場存進去。`>` 會把指令的輸出存成檔案，不印在畫面上。',
    tasks: [
      { goal: '建立資料夾：`mkdir evidence`', fill: 'mkdir evidence', test: (api) => api.exists('/home/an/evidence'), note: '有地方放證據了。' },
      { goal: '把行程清單存起來：`ps aux > evidence/ps.txt`', fill: 'ps aux > evidence/ps.txt', test: (api) => /kworkerd/.test(api.file('/home/an/evidence/ps.txt') || ''), note: '畫面上什麼都沒印，因為輸出都存進檔案裡了。' },
      { goal: '把網路連線存起來（記得 sudo）：`sudo ss -tnp > evidence/ss.txt`', fill: 'sudo ss -tnp > evidence/ss.txt', test: (api) => /kworkerd/.test(api.file('/home/an/evidence/ss.txt') || ''), note: '連到 192.0.2.66:3333 的紀錄也存好了。' },
      { goal: '算出挖礦程式的雜湊值：`sha256sum /tmp/.x/kworkerd`', fill: 'sha256sum /tmp/.x/kworkerd', out: /^[0-9a-f]{64}\s/, note: '這串就是它的指紋。之後可以拿去威脅情資網站比對，看看是不是已知的惡意程式。' },
      { goal: '證據存好了，停掉它：`sudo kill 4242`', fill: 'sudo kill 4242', test: (api) => !api.alive(4242), note: '再打一次 `top` 看看？CPU 降下來了。' }
    ],
    good: '先存證據、再停掉，順序對了。不過……它真的就這樣消失了嗎？' }
];

window.STEPS[104] = [
  { kind: 'info', coach: 'zhe-calm',
    say: '它砍了又回來，代表有東西在叫它起床。先確認它真的回來了，再去找鬧鐘。' },
  { kind: 'terminal', machine: 'web01-day2', coach: 'zhe-smile',
    tasks: [
      { goal: '用 `ps aux | grep kworkerd` 確認它又在跑', fill: 'ps aux | grep kworkerd', out: /kworkerd/, note: 'PID 變成 5120 了，START 欄寫著 04:00。凌晨四點整，有東西把它叫醒。' },
      { goal: '翻翻 `/var/log/syslog`，看凌晨四點發生了什麼', fill: 'grep "04:00" /var/log/syslog', test: (api, res) => /update\.sh/.test(res.out), hint: '打 `grep 04:00 /var/log/syslog`，或直接 `cat /var/log/syslog`。', note: '每天 04:00，root 的排程都會執行 `/var/tmp/.update.sh`。' },
      { goal: '看看 root 的排程：`sudo crontab -l`', fill: 'sudo crontab -l', out: /\.update\.sh/, note: '兩行：每天四點一次，每次開機（`@reboot`）也一次。' },
      { goal: '那個腳本在做什麼？`cat /var/tmp/.update.sh`', fill: 'cat /var/tmp/.update.sh', out: /pgrep/, note: '如果 kworkerd 沒在跑，就從 198.51.100.77 重新下載一份並啟動。這就是鬧鐘。' }
    ],
    good: '第一條後路：排程。' },
  { kind: 'terminal', machine: 'web01-day2', coach: 'zhe-calm',
    say: '排程找到了，但通常不會只有一條。再查服務和 SSH 金鑰。',
    tasks: [
      { goal: '列出系統服務：`systemctl list-unit-files --type=service`', fill: 'systemctl list-unit-files --type=service', test: (api, res) => /kworkerd/.test(res.out), hint: '打 `systemctl list-unit-files --type=service`，或直接 `systemctl status kworkerd`。', note: '混在 ssh、nginx、mysql 中間，有一個 `kworkerd.service`。' },
      { goal: '看它的設定檔：`cat /etc/systemd/system/kworkerd.service`', fill: 'cat /etc/systemd/system/kworkerd.service', out: /update\.sh/, note: '取名叫 Kernel Worker Daemon，開機時執行的還是那支 `.update.sh`。第二條後路。' },
      { goal: '看 root 的 SSH 金鑰：`sudo cat /root/.ssh/authorized_keys`', fill: 'sudo cat /root/.ssh/authorized_keys', out: /x@vps-77/, note: '一把不認得的公鑰，註解寫著 `x@vps-77`。有了它，就算改掉所有密碼，攻擊者還是能直接用 root 登入。第三條後路。' }
    ],
    good: '排程、服務、金鑰，再加上 backup2 帳號，一共四條。' },
  { kind: 'terminal', machine: 'web01-day2', coach: 'zhe-smile',
    say: '最後一個謎題：test 是普通帳號，怎麼開得出 UID 0 的帳號？線索是每天凌晨兩點的備份。',
    tasks: [
      { goal: '看系統排程：`cat /etc/crontab`', fill: 'cat /etc/crontab', out: /backup\.sh/, note: '每天 02:00，root 執行 `/opt/scripts/backup.sh`。' },
      { goal: '看這個腳本的權限：`ls -l /opt/scripts/backup.sh`', fill: 'ls -l /opt/scripts/backup.sh', out: /rwxrwxrwx/, note: '777，誰都能改。修改時間是 11 月 24 日 03:22，test 登入的那個凌晨。' },
      { goal: '看腳本內容：`cat /opt/scripts/backup.sh`', fill: 'cat /opt/scripts/backup.sh', out: /useradd/, note: '最後兩行是被加進去的。隔天兩點，root 照常跑備份，順手幫攻擊者開了 backup2。' },
      { goal: '用 sudo 看 test 打過的指令：`sudo cat /home/test/.bash_history`', fill: 'sudo cat /home/test/.bash_history', out: /backup\.sh/, note: '它先用 `find` 找誰都能寫的檔案，看到 backup.sh 是 777，就在裡面加料。{{lesson:3}} 說的事，真的發生了。' }
    ],
    good: '整條路線都清楚了：猜中 test → 改 777 的 backup.sh → root 幫它開 backup2 → 放挖礦程式和三條後路。' },
  { kind: 'choice', q: '後路都找到了，阿哲說：「要一次清乾淨。」為什麼不能一個一個慢慢清？',
    opts: [
      { t: '只清一半，攻擊者會發現，然後換個地方藏', ok: true, why: '對。攻擊者還連得進來，發現你在清，就會趕快多留幾條路。' },
      { t: '因為 Linux 一次只能刪一個檔案，要排隊', why: 'Linux 沒有這種限制。' },
      { t: '因為清太慢，CPU 會燒壞', why: '重點不是硬體，是不要給攻擊者反應的時間。' }
    ] },
  { kind: 'terminal', machine: 'web01-day2', coach: 'zhe-calm',
    say: '證據昨天已經存在 `~/evidence` 了。照順序來：先圍堵、再一次清除、最後補好入口。',
    tasks: [
      { goal: '圍堵：用主機內建的防火牆 `ufw`，擋掉下載挖礦程式的 IP：`sudo ufw deny from 198.51.100.77`', fill: 'sudo ufw deny from 198.51.100.77', test: (api) => api.blocked('198.51.100.77'), note: '它再也沒辦法從這台主機下載新的挖礦程式了。' },
      { goal: '清除排程：`sudo crontab -r`', fill: 'sudo crontab -r', test: (api) => !api.cron('root'), note: '鬧鐘拆掉了。（真實環境裡 root 若有其他正常排程，要用 `sudo crontab -e` 只刪那兩行。）' },
      { goal: '停用服務：`sudo systemctl disable kworkerd`', fill: 'sudo systemctl disable kworkerd', test: (api) => api.svc('kworkerd') && api.svc('kworkerd').enabled === 'disabled', note: '開機不會再自動執行了。' },
      { goal: '刪掉後門金鑰：`sudo rm /root/.ssh/authorized_keys`', fill: 'sudo rm /root/.ssh/authorized_keys', test: (api) => !api.exists('/root/.ssh/authorized_keys'), note: '這份檔案裡只有攻擊者的鑰匙，所以整份刪掉。' },
      { goal: '刪掉分身帳號：`sudo userdel backup2`', fill: 'sudo userdel backup2', test: (api) => !/^backup2:/m.test(api.file('/etc/passwd') || ''), note: 'UID 0 的分身沒了。' },
      { goal: '最後才停掉挖礦程式：`sudo kill 5120`', fill: 'sudo kill 5120', test: (api) => !api.alive(5120), note: '這次沒有鬧鐘會叫它起床了。' },
      { goal: '補好入口：`sudo chmod 755 /opt/scripts/backup.sh`', fill: 'sudo chmod 755 /opt/scripts/backup.sh', test: (api) => api.mode('/opt/scripts/backup.sh') === '-rwxr-xr-x', note: '現在只有 root 能改這個腳本。接下來還要停用 test、改掉所有密碼、在 `sshd_config` 關掉密碼登入。' }
    ],
    good: '保全、圍堵、清除、修補都做完了。接下來幾天，記得繼續盯著 CPU 和對外連線。' }
];
