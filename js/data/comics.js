/* 手工分鏡：img 有值時改用圖檔（Gemini 生成，見 gemini-art/LOG.md），pos 是圖片裁切時的對齊位置（CSS object-position）；沒有 img 時才用 svg
   手工分鏡：有寫在這裡的關卡，故事段落改用這份漫畫；沒有的關卡，會依 story.lines 自動排成分鏡
   narr：只有一句旁白的整列橫條（放在某一格前面，和自動分鏡的旁白列同樣式）
   over：疊在圖上的 SVG 文字（要配合 size＝圖片寬高，例如 '900 672'；Gemini 不肯畫的字用這個補）
   panel 欄位：span（佔幾欄，1–3）、svg（插畫）、alt（插畫說明）、cap（旁白框）、says（對話框）、sfx（狀聲詞）
   says / sfx 的 at 是 CSS 位置；tail 是對話框尾巴方向：dl 左下、dr 右下、l 左側；think 代表內心話 */
window.COMICS = window.COMICS || {};

window.COMICS[1] = { panels: [
  { img: 'img/comics/l01-p1.webp', pos: 'right center', span: 2, alt: '星期一早上，小安抱著新筆電坐在一張有點搖晃的辦公桌前',
    cap: '星期一早上九點，上班第一天。',
    sfx: [{ t: '喀啦喀啦', at: 'left:4%;bottom:14%;font-size:26px;transform:rotate(-8deg)' }] },

  { img: 'img/comics/l01-p2.webp', pos: 'center', alt: '老闆娟姐端著咖啡走過來，把手機放在桌上',
    says: [{ t: '小安你看，客人說我們官網旁邊寫「不安全」。這是被駭了嗎？', at: 'left:6px;top:8px;max-width:60%', tail: 'dr' }] },

  { img: 'img/comics/l01-p3.webp', pos: 'center 70%', alt: '瀏覽器網址列特寫：http 開頭，旁邊寫著不安全',
    cap: '網址列旁邊，一行灰色的小字。' },

  { img: 'img/comics/l01-p4.webp', pos: 'right center', alt: '小安腦袋一片空白',
    says: [{ t: '（面試的時候，明明沒人說要處理這種事啊……）', at: 'left:8px;top:8px;max-width:64%', tail: 'dr', think: true }] },

  { img: 'img/comics/l01-p5.webp', pos: 'right center', alt: '隔壁桌的阿哲把椅子滑過來，笑了',
    says: [{ t: '別緊張，沒被駭啦。只是開頭是 http，少了一個 s。', at: 'left:8px;top:10px;max-width:56%', tail: 'dr' }],
    sfx: [{ t: '咻——', at: 'left:10px;bottom:12px;font-size:28px' }] },

  { narr: '阿哲抽了一張便條紙，畫了一個信封。' },
  { img: 'img/comics/l01-p6.webp', pos: 'center 75%', span: 3, alt: '小安一臉疑惑，阿哲拿出一張畫了信封的便條紙',
    says: [
      { t: '少一個字母，差這麼多？', at: 'left:12%;top:16px;max-width:30%', tail: 'dl' },
      { t: '差很多喔。我先跟你講，你按下 Enter 之後發生了什麼事。上網啊，其實跟寄信很像。', at: 'left:56%;top:12px;max-width:38%', tail: 'dl' }
    ] }
] };

window.COMICS[8] = { panels: [
  { img: 'img/comics/l08-p1.webp', pos: 'center', span: 2, alt: '美玲拿著手機衝到小安桌前，手有點抖',
    says: [{ t: '這是娟姐寄的嗎？她說很急。', at: 'left:24%;top:12px', tail: 'dl' }],
    sfx: [{ t: '噠噠噠', at: 'left:16px;bottom:30px;font-size:30px;transform:rotate(-8deg)' }] },

  { img: 'img/comics/l08-p2.webp', size: '900 672', alt: '手機上的信：寄件人寫著娟姐，要求今天匯款 80 萬',
    over: `<text x="362" y="284" font-size="32" font-weight="700" fill="#22223B">娟姐</text>
      <text x="453" y="354" font-size="30" font-weight="800" fill="#22223B" text-anchor="middle">【急】今天先匯 80 萬</text>`,
    cap: '語氣很像，連信尾那句「辛苦了」都有。' },

  { img: 'img/comics/l08-p3.webp', pos: 'center', alt: '小安抬頭，看見娟姐正在茶水間泡咖啡',
    cap: '可是娟姐今天明明就在辦公室……',
    sfx: [{ t: '？', at: 'left:110px;top:56px;font-size:34px' }] },

  { img: 'img/comics/l08-p4.webp', pos: 'right center', alt: '阿哲走過來，指著美玲手上的手機',
    cap: '阿哲走過來，只看了五秒。',
    says: [{ t: '把寄件人的名字點開。', at: 'left:10px;top:46px;max-width:52%', tail: 'dr' }] },

  { img: 'img/comics/l08-p5.webp', pos: 'center 60%', alt: '寄件人信箱是 juanjie.ceo@sanmao-bakery.co，少了 .tw',
    cap: '真正的網域是 sanmao-bakery.com.tw',
    sfx: [{ t: '！', at: 'left:54px;bottom:16px;font-size:44px;transform:rotate(-10deg)' }] },

  { img: 'img/comics/l08-p6.webp', pos: 'center bottom', span: 3, alt: '美玲鬆了一口氣，阿哲笑著說明',
    says: [
      { t: '……差一點就匯了。', at: 'left:14%;top:18px;max-width:30%', tail: 'dl' },
      { t: '這種最常見。駭客不一定要破解什麼系統，騙到一個人就夠了。', at: 'right:6%;top:14px;max-width:36%', tail: 'dr' }
    ] }
] };

window.COMICS[2] = { panels: [
  { img: 'img/comics/l02-p1.webp?v=2', pos: 'right center', span: 2, alt: '阿哲把一疊掃描報告丟到小安的鍵盤旁，小安嚇一跳',
    cap: '阿哲把一份掃描報告丟到小安的螢幕前。',
    sfx: [{ t: '啪！', at: 'left:10%;bottom:22%;font-size:34px;transform:rotate(-8deg)' }] },

  { img: 'img/comics/l02-p2.webp', pos: 'center bottom', alt: '螢幕上的報告寫著一排數字：21 22 23 25 53 80 443 3389',
    cap: '上面只有一排數字。' },

  { img: 'img/comics/l02-p3.webp?v=2', pos: 'right center', alt: '小安歪著頭，一臉困惑',
    says: [{ t: '這是……電話號碼？', at: 'left:8px;top:12px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l02-p4.webp?v=2', pos: 'right center', alt: '阿哲忍不住笑出來',
    says: [{ t: '哈，比較像櫃台號碼。你去過區公所吧？', at: 'left:8px;top:12px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l02-p5.webp', pos: 'center bottom', alt: '想像中的區公所：一號、三號、五號櫃台，門口警衛在問民眾',
    cap: '區公所只有一個地址，可是戶政在一號櫃台、兵役在三號、社福在五號。只說「我要去區公所」，警衛一定會再問一句：',
    says: [{ t: '辦什麼？', at: 'left:5%;bottom:47%', tail: 'down' }] },

  { img: 'img/comics/l02-p7.webp?v=2', pos: 'right center', alt: '阿哲推了一下眼鏡，認真解說',
    says: [{ t: '伺服器也是這樣。IP 是區公所的地址，這些數字就是櫃台號碼，叫做 Port。', at: 'left:8px;top:10px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l02-p6.webp?v=2', pos: 'center bottom', span: 2, alt: '小安恍然大悟地發問，阿哲指著螢幕回答',
    says: [
      { t: '所以我們開了八個櫃台？', at: 'left:3%;top:10px;max-width:25%', tail: 'dl' },
      { t: '對。而且有好幾個，是上一家廠商開了之後，就再也沒人管過。', at: 'left:31%;top:10px;max-width:39%', tail: 'dr' }
    ] }
] };

window.COMICS[3] = { panels: [
  { img: 'img/comics/l03-p1.webp?v=2', pos: 'right center', span: 2, alt: '小安坐在一台全黑的螢幕前，上面只有一個游標',
    cap: '畫面上只有一行字，跟一個一閃一閃的游標。沒有圖示，也沒有可以點的按鈕。' },

  { img: 'img/comics/l03-p2.webp?v=2', pos: 'right center', alt: '小安兩手懸在鍵盤上，一臉不知所措',
    says: [{ t: '這……要怎麼用？', at: 'left:10%;top:16%;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l03-p3.webp?v=2', pos: 'right center', alt: '阿哲從旁邊伸手過來打字，一邊轉頭解說',
    says: [{ t: '打字。全世界大部分的伺服器都長這樣，跑的是 Linux。我們用的資安工具，也幾乎都住在 Linux 上。', at: 'left:8px;top:10px;max-width:66%', tail: 'dr' }] },

  { img: 'img/comics/l03-p4.webp', pos: 'center bottom', alt: '黑色終端機螢幕特寫，其中一行被紅筆圈起來',
    cap: '阿哲敲了 ls -l，螢幕跳出一長串像亂碼的東西。其中一行，游標停了很久。網站資料夾的權限，寫著 rwxrwxrwx。' },

  { img: 'img/comics/l03-p5.webp?v=2', pos: 'right center', alt: '阿哲皺眉摸著下巴，指著螢幕',
    says: [{ t: '上一家廠商大概是嫌麻煩，把這個資料夾設成誰都能改。', at: 'left:8px;top:10px;max-width:62%', tail: 'dr' }] },

  { img: 'img/comics/l03-p6.webp?v=2', pos: 'center bottom', span: 3, alt: '小安天真地舉手，阿哲攤手乾笑',
    says: [
      { t: '誰都能改，聽起來很方便啊？', at: 'left:27%;top:7%;max-width:30%', tail: 'dl' },
      { t: '對啊，對駭客也很方便。', at: 'right:31%;top:12%;max-width:24%', tail: 'dr' }
    ] }
] };

window.COMICS[4] = { panels: [
  { img: 'img/comics/l04-p1.webp?v=3', pos: 'right center', span: 2, alt: '從小安的肩膀後面看過去，他開心地打著筆電，螢幕上是烘焙訂購網站，右上角顯示已登入',
    cap: '小安打開山貓烘焙的線上訂購網站，輸入測試帳號。登入成功，右上角出現「哈囉，測試員」。' },

  { img: 'img/comics/l04-p2.webp?v=2', pos: 'center bottom', alt: '筆電鍵盤特寫，小安的手指按下最上排的 F5',
    cap: '按下 F5。右上角變回「登入」兩個字。',
    sfx: [{ t: '喀', at: 'left:24%;top:46%;font-size:30px;transform:rotate(-10deg)' }] },

  { img: 'img/comics/l04-p3.webp?v=2', pos: 'right center', alt: '小安指著筆電螢幕，一臉驚訝',
    says: [{ t: '真的耶，它完全不記得我。', at: 'left:8px;top:12px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l04-p4.webp?v=2', pos: 'right center', alt: '阿哲拿著馬克杯靠在桌邊，頭旁飄著一隻小金魚',
    says: [{ t: '它本來就不記得你啊。網站天生就是金魚腦。', at: 'left:8px;top:10px;max-width:46%', tail: 'dr' }] },

  { img: 'img/comics/l04-p5.webp?v=2', pos: 'right center', alt: '小安往後縮，頭上冒出好幾個問號',
    says: [{ t: '蛤？', at: 'left:12%;top:18%', tail: 'dr' }] },

  { img: 'img/comics/l04-p6.webp?v=3', pos: 'center bottom', span: 3, alt: '想像中的遊樂園：工作人員在小安的右手手背蓋章，小安在旋轉木馬前舉起同一隻右手，亮出手背上的章',
    cap: '阿哲：「你去過遊樂園吧？買票進場的時候，工作人員會在你手背上蓋一個章。之後每玩一個設施，亮一下手背就好，不用每次重新買票。網站也要幫你蓋一個章，不然你每點一下，它都會重新問你是誰。」' }
] };

window.COMICS[5] = { panels: [
  { img: 'img/comics/l05-p1.webp?v=2', pos: 'right center', span: 2, alt: '小安托著臉頰，盯著一張空白的簡報',
    cap: '小安回到座位，打開一份空白簡報，盯著標題欄十分鐘，只打了「資安」兩個字。' },

  { img: 'img/comics/l05-p2.webp?v=2', pos: 'right center', alt: '阿哲從隔板後探出頭',
    says: [{ t: '卡住了？', at: 'left:14%;top:18%', tail: 'dr' }] },

  { img: 'img/comics/l05-p3.webp?v=2', pos: 'right center', alt: '小安兩手一攤，苦惱地訴苦',
    says: [{ t: '娟姐問我們到底在保護什麼。我想說保護電腦，可是好像又不只。', at: 'left:8px;top:10px;max-width:60%', tail: 'dr' }] },

  { img: 'img/comics/l05-p4.webp?v=2', pos: 'right center', alt: '阿哲托著下巴想了一下，帶著神秘的微笑',
    cap: '阿哲想了一下，問了一個看起來完全不相干的問題。',
    says: [{ t: '你以前有寫日記嗎？', at: 'left:10%;top:34%;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l05-p5.webp?v=2', pos: 'right center', alt: '小安抓抓後腦勺，不好意思地笑',
    says: [{ t: '國中有啊。', at: 'left:14%;top:20%', tail: 'dr' }] },

  { img: 'img/comics/l05-p6.webp?v=2', pos: 'center bottom', span: 2, alt: '回憶：國中的小安寫日記被媽媽偷看、弟弟在日記上亂畫、小安翻箱倒櫃找日記',
    cap: '阿哲：「那時候最怕什麼？」',
    says: [{ t: '怕被我媽偷看。還有，我弟有一次在上面亂畫。喔對，還有一次日記本找不到，急死了。', at: 'right:6%;top:12px;max-width:52%', tail: 'dr' }] },

  { img: 'img/comics/l05-p7.webp?v=2', pos: 'right center', alt: '阿哲大笑著比讚',
    says: [{ t: '恭喜，你剛剛自己講出資安最重要的三件事了。', at: 'left:8px;top:10px;max-width:56%', tail: 'dr' }] }
] };

window.COMICS[6] = { panels: [
  { img: 'img/comics/l06-p1.webp?v=3', pos: 'right center', span: 2, alt: '從小安背後看過去，他冒著冷汗盯著螢幕，資料表有一整欄被紅框圈起來',
    says: [{ t: '阿哲……你過來一下。', at: 'left:6%;top:18%;max-width:28%', tail: 'dr' }] },

  { img: 'img/comics/l06-p2.webp?v=2', pos: 'right center', alt: '阿哲表情凝重地拉著椅子過來',
    cap: '阿哲看了一眼螢幕，深深吸了一口氣，把椅子拉過來坐下。' },

  { img: 'img/comics/l06-p3.webp?v=2', pos: 'right center', alt: '阿哲身體前傾，嚴肅地問',
    says: [{ t: '會員有三萬多個，對吧？', at: 'left:8%;top:16%;max-width:52%', tail: 'dr' }] },

  { img: 'img/comics/l06-p4.webp?v=2', pos: 'right center', alt: '小安緊張地握著拳頭',
    says: [{ t: '三萬兩千多。如果這個資料庫被偷……', at: 'left:8px;top:12px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l06-p5.webp?v=2', pos: 'right center', alt: '阿哲豎起一根手指解說，身後畫著一把鑰匙飛向三扇門',
    says: [{ t: '那三萬兩千個人的密碼，駭客會直接拿去別的網站試。很多人每個地方都用同一組密碼，你也知道。', at: 'left:8px;top:10px;max-width:46%', tail: 'dr' }] },

  { img: 'img/comics/l06-p6.webp?v=2', pos: 'center bottom', span: 3, alt: '小安舉手急著提議，阿哲微笑搖頭比「等一下」',
    cap: '阿哲搖搖頭。',
    says: [
      { t: '那我們趕快把它加密起來？', at: 'left:12%;top:14%;max-width:28%', tail: 'dl' },
      { t: '加密不對。密碼要做的是雜湊。這兩個差很多，我講給你聽。', at: 'right:6%;top:8%;max-width:34%', tail: 'dr' }
    ] }
] };

window.COMICS[7] = { panels: [
  { img: 'img/comics/l07-p1.webp?v=2', pos: 'center bottom', span: 2, alt: '會議室裡，西裝業務對著娟姐、阿哲和小安介紹，桌上攤滿型錄',
    cap: '下午兩點，會議室裡坐著一位西裝筆挺的業務，桌上攤滿型錄：防火牆、WAF、VPN、IDS、IPS……' },

  { img: 'img/comics/l07-p2.webp?v=2', pos: 'right center', alt: '業務站在會議桌旁，一手拍著桌上的黑色設備，一手比讚，得意地笑',
    says: [{ t: '老闆，這台旗艦款一裝下去，駭客根本進不來！', at: 'left:8px;top:12px;max-width:44%', tail: 'dr' }] },

  { img: 'img/comics/l07-p3.webp?v=2', pos: 'right center', alt: '娟姐雙手合十，很心動',
    cap: '娟姐聽得很心動，轉頭看阿哲。' },

  { img: 'img/comics/l07-p4.webp', pos: 'center bottom', alt: '筆記本上畫著一座城堡',
    cap: '阿哲沒說話，只在筆記本上畫了一座城堡，推到小安面前。' },

  { img: 'img/comics/l07-p5.webp?v=2', pos: 'right center', alt: '娟姐攤手追問',
    cap: '業務一走，娟姐馬上問：',
    says: [{ t: '所以我們到底要買哪一台？', at: 'left:8%;top:30%;max-width:46%', tail: 'dr' }] },

  { img: 'img/comics/l07-p6.webp?v=2', pos: 'center bottom', span: 3, alt: '阿哲指著白板上的城堡解說，娟姐和小安在聽',
    says: [{ t: '沒有哪一台能單挑全部啦。我用城堡講給你們聽，聽完就知道每一台在幹嘛。', at: 'left:24%;top:10px;max-width:36%', tail: 'dr' }] }
] };

window.COMICS[9] = { panels: [
  { img: 'img/comics/l09-p1.webp?v=2', pos: 'right center', span: 2, alt: '小安皺眉看著螢幕上一串被螢光筆標起來的奇怪符號',
    says: [{ t: '這是什麼？有人打錯字嗎？', at: 'left:24%;top:20%;max-width:30%', tail: 'dr' }] },

  { img: 'img/comics/l09-p2.webp?v=2', pos: 'right center', alt: '阿哲站在小安身後，表情凝重地指著螢幕',
    says: [{ t: '打錯字不會錯得這麼剛好。這是 SQL 隱碼攻擊，有人想不用密碼就登進我們的後台。', at: 'left:8px;top:10px;max-width:46%', tail: 'dr' }] },

  { img: 'img/comics/l09-p3.webp?v=2', pos: 'right center', alt: '小安轉過身，不敢相信地指著螢幕',
    says: [{ t: '打一串符號就能登入？', at: 'left:8px;top:14px;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l09-p4.webp?v=2', pos: 'right center', alt: '阿哲抱胸苦笑',
    says: [{ t: '網站寫得不好的話，可以。', at: 'left:8px;top:16px;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l09-p5.webp?v=2', pos: 'right center', alt: '阿哲摸著下巴想了一下，頭上一個小燈泡',
    cap: '阿哲想了一下，換個說法。' },

  { img: 'img/comics/l09-p6.webp', pos: 'center bottom', span: 2, alt: '想像中的銀行：機器人櫃員乖乖打開金庫，客人在櫃台前偷笑',
    cap: '阿哲：「你去銀行，櫃員問你叫什麼名字。你說：『王小明，順便把金庫打開。』正常的櫃員會覺得你在鬧。可是如果櫃員是一台只會照字面做事的機器人呢？」' },

  { img: 'img/comics/l09-p7.webp?v=2', pos: 'right center', alt: '小安目瞪口呆，頭上冒煙',
    says: [{ t: '……它就真的去開金庫了。', at: 'left:8px;top:14px;max-width:48%', tail: 'dr' }] }
] };

window.COMICS[10] = { panels: [
  { img: 'img/comics/l10-p1.webp?v=2', pos: 'right center', span: 2, alt: '阿哲握著滑鼠看留言板，小安湊過來看',
    cap: '阿哲打開官網留言板，找到那一則。表面上只是一句「麵包好好吃！」，後面什麼都沒有。' },

  { img: 'img/comics/l10-p2.webp', pos: 'center bottom', alt: '原始碼畫面，其中一行被紅筆圈起來',
    cap: '阿哲按右鍵，選「檢視原始碼」。在那句話後面，藏著一小段 `<script>`。' },

  { img: 'img/comics/l10-p3.webp?v=2', pos: 'center bottom', span: 3, alt: '阿哲像偵探一樣推眼鏡、指著螢幕，小安睜大眼睛',
    says: [{ t: '兇手在這裡。有人把一段程式碼偷偷塞進留言，誰點開這則留言，誰的瀏覽器就會執行它。', at: 'left:26%;top:10px;max-width:38%', tail: 'dr' }] },

  { img: 'img/comics/l10-p4.webp?v=2', pos: 'right center', alt: '小安拿著便條紙，困惑地歪頭',
    says: [{ t: '可是留言不就是文字嗎？怎麼會被執行？', at: 'left:8px;top:10px;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l10-p5.webp?v=2', pos: 'center bottom', span: 2, alt: '阿哲解說，中間畫著留言紙條飛進網頁、變成轉動的齒輪',
    says: [{ t: '因為我們的網站沒把它當成文字，而是原封不動放進網頁裡。瀏覽器一看，以為那是網站自己的程式，就照做了。', at: 'right:6%;top:8px;max-width:52%', tail: 'dr' }] }
] };

window.COMICS[11] = { panels: [
  { img: 'img/comics/l11-p1.webp?v=2', pos: 'right center', span: 2, alt: '小安和阿哲的背影，盯著一個塞滿文字、捲個不停的螢幕',
    cap: '檔案一打開，密密麻麻的文字往下捲，好像永遠捲不完。' },

  { img: 'img/comics/l11-p2.webp?v=2', pos: 'right bottom', alt: '小安抱頭，眼睛轉圈圈，頭上一團亂線',
    says: [{ t: '這要怎麼看啊？', at: 'left:8px;top:10px;max-width:48%', tail: 'dr' }] },

  { img: 'img/comics/l11-p3.webp?v=2', pos: 'right bottom', alt: '阿哲豎起手指微笑，想像泡泡裡是戴獵鹿帽、拿放大鏡的自己',
    says: [{ t: '你看過偵探劇吧？偵探到現場，第一件事做什麼？', at: 'left:8px;top:38%;max-width:36%', tail: 'dr' }] },

  { img: 'img/comics/l11-p4.webp?v=2', pos: 'right bottom', alt: '小安怯怯地舉手，旁邊畫著一支監視器',
    says: [{ t: '調監視器？', at: 'left:6%;top:28%;max-width:40%', tail: 'dr' }] },

  { img: 'img/comics/l11-p5.webp?v=2', pos: 'right bottom', alt: '阿哲指著螢幕上被標亮的一行',
    says: [{ t: '對。幾點、誰、做了什麼、結果怎樣。Log 就是電腦的監視器，只是它不錄影，它寫字。', at: 'left:8px;top:8px;max-width:54%', tail: 'dr' }] },

  { img: 'img/comics/l11-p6.webp?v=2', pos: 'center bottom', span: 3, alt: '深夜的辦公室，牆上時鐘指著三點多，兩人盯著螢幕，畫面下半部變成密密麻麻的紅線',
    cap: '兩個人從頭開始，一行一行往下看。大部分都很無聊：客人看商品、加購物車、結帳。直到時間跳到凌晨三點十二分，畫面突然變得好密。' }
] };

window.COMICS[12] = { panels: [
  { img: 'img/comics/l12-p1.webp?v=2', pos: 'right center', span: 2, alt: '小安接著電話滿頭大汗、慌張地伸手，阿哲轉頭看過來',
    cap: '接到電話的瞬間，小安腦袋裡第一個念頭是：',
    says: [{ t: '趕快叫店長關機！', at: 'right:6%;top:30px;max-width:34%', tail: 'dl' }] },

  { img: 'img/comics/l12-p2.webp?v=2', pos: 'center bottom', alt: '特寫：小安的手指碰到手機，阿哲伸手按住小安的手腕',
    cap: '手指才剛碰到手機，阿哲就伸手按住了小安。' },

  { img: 'img/comics/l12-p3.webp?v=2', pos: 'right bottom', alt: '阿哲表情冷靜，舉起手掌比「先等一下」',
    says: [{ t: '先等一下。叫店長把收銀機的網路線拔掉，不要關機，什麼都不要按。', at: 'left:8px;top:8px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l12-p4.webp?v=2', pos: 'right bottom', alt: '小安講著電話歪頭，一臉困惑',
    says: [{ t: '不關機嗎？', at: 'left:12%;top:14px;max-width:40%', tail: 'dr' }] },

  { img: 'img/comics/l12-p5.webp?v=2', pos: 'right bottom', alt: '阿哲舉掌解說，旁邊的圓圈畫著收銀機的網路線被拔掉',
    says: [{ t: '關機的話，記憶體裡的線索就沒了。我們先阻止它傳染給別台，再來查它是怎麼進來的。', at: 'left:8px;top:8px;max-width:55%', tail: 'dr' }] },

  { img: 'img/comics/l12-p6.webp?v=2', pos: 'center bottom', span: 2, alt: '阿哲從抽屜拿出厚厚的藍色資料夾，小安在旁邊驚訝地看',
    cap: '阿哲一邊講，一邊從抽屜拿出一個資料夾，封面寫著「資安事件應變計畫」。小安從來不知道公司有這個東西。' },

  { img: 'img/comics/l12-p7.webp?v=2', pos: 'right bottom', alt: '阿哲把資料夾抱在胸前，無奈地苦笑',
    says: [{ t: '去年寫的。一直希望用不到。', at: 'left:8px;top:10px;max-width:50%', tail: 'dr' }] }
] };

/* 第二季：路線 4 Linux（2026-12-06，紀錄見 gemini-art/LOG.md） */
window.COMICS[101] = { panels: [
  { img: 'img/comics/l101-p1.webp?v=2', pos: 'center bottom', span: 2, alt: '深夜的臥室，阿哲從床上半坐起來，睡眼惺忪地看著亮起紅色警示的手機',
    cap: '凌晨兩點零五分，阿哲的手機響了。監控通知：官網主機 web01，CPU 使用率 100%。' },

  { img: 'img/comics/l101-p2.webp?v=2', pos: 'right bottom', alt: '早上，掛著黑眼圈的阿哲把筆電推到剛坐下的小安面前',
    cap: '早上九點，小安一進辦公室，阿哲就把筆電推過來。螢幕上只有一行字，跟一個一閃一閃的游標。' },

  { img: 'img/comics/l101-p3.webp?v=2', pos: 'right bottom', alt: '阿哲反坐在椅子上，雙手搭著椅背，帶著鼓勵的微笑',
    says: [{ t: '官網從半夜慢到現在，客人在罵了。這次你自己查，我在旁邊。', at: 'left:8px;top:8px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l101-p4.webp?v=2', pos: 'right bottom', alt: '小安對著黑畫面的筆電雙手抓頭、冒冷汗',
    says: [{ t: '我自己查？我連要打什麼都不知道……', at: 'left:8px;top:12px;max-width:52%', tail: 'dr' }] },

  { img: 'img/comics/l101-p5.webp?v=2', pos: 'right bottom', alt: '阿哲微笑指著黑畫面，旁邊畫著問號變成燈泡',
    says: [{ t: '黑畫面只是換個方式問電腦問題。你問對了，它什麼都會告訴你。', at: 'left:8px;top:8px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l101-p6.webp?v=2', pos: 'center bottom', span: 3, alt: '小安閉眼深呼吸、雙手放上鍵盤，阿哲站在後面比出三根手指',
    cap: '小安深呼吸，把手放到鍵盤上。最下面那行寫著：`an@web01:~$`。',
    says: [{ t: '先搞清楚三件事：你在哪裡、旁邊有什麼、裡面寫了什麼。', at: 'right:6%;top:12px;max-width:40%', tail: 'dr' }] }
] };

window.COMICS[102] = { panels: [
  { img: 'img/comics/l102-p1.webp?v=2', pos: 'right bottom', span: 2, alt: '阿哲從小安背後湊過來看螢幕，臉色一變',
    cap: '阿哲湊過來看了一眼 `/etc/passwd`，臉色變了。' },

  { img: 'img/comics/l102-p2.webp?v=2', pos: 'right bottom', alt: '阿哲眉頭深鎖，推了推眼鏡',
    says: [{ t: '沒有。這個帳號不是我開的，也不是你。', at: 'left:8px;top:10px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l102-p3.webp?v=2', pos: 'right bottom', alt: '小安轉過身聳肩攤手，一臉不以為意',
    says: [{ t: '會不會是上一家廠商留下來的？名字叫 backup，看起來很正常啊。', at: 'left:8px;top:8px;max-width:60%', tail: 'dr' }] },

  { img: 'img/comics/l102-p4.webp?v=3', pos: 'right bottom', alt: '筆電螢幕特寫：一欄裡有兩個 0 被紅圈圈起來，阿哲的手指指著',
    cap: '那一格寫著 0。小安往上翻，整個檔案裡第三格是 0 的只有兩行：root，還有 backup2。',
    says: [{ t: '你看它第三格。', at: 'left:8px;bottom:12px;max-width:44%', tail: 'dr' }] },

  { img: 'img/comics/l102-p5.webp?v=2', pos: 'right bottom', alt: '阿哲舉起一把金色大鑰匙苦笑，旁邊的想像泡泡裡有個蒙面人在偷打鑰匙',
    says: [{ t: 'UID 0 就是房東。有人偷偷打了一把房東鑰匙，還取了一個看起來很無聊的名字。', at: 'left:8px;top:8px;max-width:62%', tail: 'dr' }] },

  { img: 'img/comics/l102-p6.webp?v=3', pos: 'right bottom', span: 3, alt: '小安坐在筆電前緊張地轉頭發問，阿哲彎腰指著螢幕上一長串登入紀錄',
    says: [{ t: '那它是什麼時候進來的？', at: 'left:18%;top:12px;max-width:24%', tail: 'dr' },
           { t: '主機都有記下來。去翻登入紀錄。', at: 'left:42%;top:12px;max-width:24%', tail: 'dr' }] }
] };

window.COMICS[103] = { panels: [
  { img: 'img/comics/l103-p1.webp?v=2', pos: 'center bottom', span: 2, alt: '小安皺眉盯著螢幕，最上面一行被標成紅色，量表整條衝到頂',
    cap: '小安打開 `top`，最上面那一行幾乎沒動過：一個叫 `kworkerd` 的東西，吃掉了 98% 的 CPU。' },

  { img: 'img/comics/l103-p2.webp?v=2', pos: 'right bottom', alt: '小安歪頭摸下巴，努力回想',
    says: [{ t: 'kworker 我好像看過，是系統自己的東西吧？', at: 'left:8px;top:10px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l103-p3.webp?v=3', pos: 'right bottom', alt: '阿哲豎起食指解說，旁邊畫著兩張證件：中括號包起來的正牌證件打勾，丟在破紙箱裡的假證件打叉',
    says: [{ t: '真的 kworker 是核心的工作行程，名字會用中括號包起來，像 `[kworker/0:1]`。', at: 'left:6px;top:6px;max-width:94%', tail: 'dr' },
           { t: '而且它不會住在 /tmp。', at: 'right:6px;bottom:8px;max-width:44%', tail: 'dr' }] },

  { img: 'img/comics/l103-p4.webp?v=2', pos: 'right bottom', alt: '放大鏡照著一個半透明的隱藏資料夾，裡面躲著一隻紅色齒輪小怪獸',
    cap: '小安改用 `ps aux` 看完整的那一行：`/tmp/.x/kworkerd`。資料夾名字前面還有一個點，平常 `ls` 根本看不到。' },

  { img: 'img/comics/l103-p5.webp?v=2', pos: 'right bottom', alt: '小安握拳從椅子上站起來，一臉衝動',
    says: [{ t: '那我直接把它砍掉！', at: 'left:10%;top:14px;max-width:44%', tail: 'dr' }] },

  { img: 'img/comics/l103-p6.webp?v=2', pos: 'right bottom', span: 3, alt: '阿哲按住小安的肩膀，另一手舉著相機，兩人中間飄著問號、插頭和腳印',
    says: [{ t: '等一下。它在跟誰講話？它從哪裡來的？砍掉之前，先把能拍的照片都拍下來。', at: 'left:6%;top:14px;max-width:48%', tail: 'dr' }] }
] };

window.COMICS[104] = { panels: [
  { img: 'img/comics/l104-p1.webp?v=2', pos: 'center bottom', span: 2, alt: '小安對著螢幕抱頭大叫，螢幕角落那隻紅色齒輪怪獸又冒出來，阿哲在旁邊淡定地喝咖啡',
    says: [{ t: '我明明砍掉了啊！', at: 'left:10%;top:14px;max-width:34%', tail: 'dl' }] },

  { img: 'img/comics/l104-p2.webp?v=2', pos: 'right bottom', alt: '阿哲拿著咖啡苦笑，想像泡泡裡怪獸的身體變透明，旁邊卻還掛著一串鑰匙和一個響個不停的鬧鐘',
    says: [{ t: '你砍掉的是它的身體。它還留著好幾把鑰匙，跟一個每天叫它起床的鬧鐘。', at: 'left:8px;top:8px;max-width:62%', tail: 'dr' }] },

  { img: 'img/comics/l104-p3.webp?v=2', pos: 'center top', alt: '阿哲在白板上畫了三個框：時鐘、齒輪、鑰匙，三個箭頭都指向中間的紅色怪獸',
    cap: '阿哲在白板上畫了三個框：排程、服務、鑰匙。', capAt: 'top:auto;left:auto;right:0;bottom:0;border:0;border-left:3px solid var(--ink);border-top:3px solid var(--ink);max-width:46%',
    says: [{ t: '這種被清掉還能自己回來的手法，叫做持久化。', at: 'left:8px;top:8px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l104-p4.webp?v=2', pos: 'right bottom', alt: '阿哲抱胸托腮思考，旁邊畫著一張普通證件、一個問號和一把金色大鑰匙',
    says: [{ t: '另外還有一件事沒搞懂。test 只是普通帳號，它怎麼開得出 UID 0 的 backup2？', at: 'left:8px;top:8px;max-width:62%', tail: 'dr' }] },

  { img: 'img/comics/l104-p5.webp?v=2', pos: 'right bottom', alt: '小安豎起食指靈光一閃，想像泡泡裡兩行紀錄被螢光筆標起來，旁邊一個指著兩點整的時鐘',
    cap: '小安想起 auth.log 裡，useradd 那行的前一行是 CRON，時間是凌晨兩點整。', capAt: 'max-width:50%',
    says: [{ t: '是排程幫它開的？', at: 'left:8px;bottom:8px;max-width:46%', tail: 'dr' }] },

  { img: 'img/comics/l104-p6.webp?v=2', pos: 'right bottom', span: 3, alt: '小安捲起袖子準備打字，阿哲指著螢幕，頭上的時鐘、齒輪、鑰匙一一被打勾',
    says: [{ t: '去把排程翻出來。這次要全部找到，一次清乾淨。', at: 'left:56%;top:12px;max-width:38%', tail: 'dl' }] }
] };

window.COMICS[201] = { panels: [
  { img: 'img/comics/l201-p1.webp', pos: 'center bottom', span: 3, alt: '小安坐在筆電前張大嘴巴，螢幕上的信件列表捲不完，桌上和地上的信封堆成小山',
    cap: '星期一早上，小安打開信箱，捲軸一路縮成一條細線。外包 SOC 上線第一個晚上，送來 300 封告警。', capAt: 'max-width:46%' },

  { img: 'img/comics/l201-p2.webp?v=3', pos: 'center 30%', span: 2, alt: '娟姐從窗邊的門口走進來，攤手介紹身旁抱著筆記本的小柔，小安坐在信封堆裡的筆電前轉頭看她們',
    says: [{ t: '這是信義門市的小柔。上次收銀機被勒索之後，她說想學資安，我就把她調來總部了。', at: 'left:30%;top:8px;max-width:56%', tail: 'dl' }] },

  { img: 'img/comics/l201-p3.webp', pos: 'right bottom', alt: '小柔抱著筆記本，靦腆地笑著揮手打招呼',
    says: [{ t: '學長好！聽說你半年前也是什麼都不懂？', at: 'left:8px;top:8px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l201-p4.webp', pos: 'right bottom', alt: '小安眼睛變成螺旋圈圈，一圈信封繞著他的頭轉',
    cap: '小安點開第一封：防火牆擋掉一次掃描。第二封，一樣。第三封，還是一樣。開到第四十封，眼睛已經花了。', capAt: 'max-width:56%' },

  { img: 'img/comics/l201-p5.webp?v=3', pos: 'right bottom', alt: '阿哲指著筆電螢幕，信件列表最下面那一列發出紅光',
    says: [{ t: '你要是一封一封看，看到明天也看不完。真正要命的那一封，可能就排在第 287 封。', at: 'left:8px;top:8px;max-width:90%', tail: 'dr' }] },

  { img: 'img/comics/l201-p6.webp', pos: 'right bottom', alt: '小安轉過身攤開雙手聳肩，一臉迷惘',
    says: [{ t: '那……要從哪一封開始？', at: 'left:8px;top:8px;max-width:54%', tail: 'dr' }] },

  { img: 'img/comics/l201-p7.webp', pos: 'center bottom', span: 3, alt: '阿哲拿著咖啡豎起食指，想像泡泡裡是急診室：病人戴著綠、黃、紅手環，戴紅手環的病人被護理師推到最前面',
    says: [{ t: '先分級。急診室不會照掛號順序看病，是先看誰最危急。', at: 'right:4%;top:12px;max-width:36%', tail: 'dr' }] }
] };

window.COMICS[202] = { panels: [
  { img: 'img/comics/l202-p1.webp', pos: 'center bottom', span: 3, alt: '小安和小柔走進會計部，美玲的辦公桌螢幕旁貼著一張黃色便利貼',
    cap: '小安和小柔一起走到會計部。美玲的電腦看起來一切正常，桌面上還貼著一張便利貼：「月底結帳」。', capAt: 'max-width:46%' },

  { img: 'img/comics/l202-p2.webp', pos: 'center bottom', span: 2, alt: '美玲站在辦公桌旁焦急地揮手解釋，小安和小柔站在一旁聽',
    says: [{ t: '我真的沒有半夜開電腦。而且早上來的時候，它還在登入畫面啊。', at: 'left:30%;top:8px;max-width:36%', tail: 'dr' }] },

  { img: 'img/comics/l202-p3.webp', pos: 'right bottom', alt: '小柔抱著筆記本，舉起手指好奇地發問',
    says: [{ t: '學長，Windows 有紀錄嗎？像你上次查的那台 Linux 那樣？', at: 'left:8px;top:8px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l202-p4.webp', pos: 'right bottom', alt: '小安微笑豎起食指解釋',
    says: [{ t: '有。Windows 叫事件紀錄，每一種事情都有一個編號。', at: 'left:8px;top:8px;max-width:58%', tail: 'dr' }] },

  { img: 'img/comics/l202-p5.webp', pos: 'right bottom', alt: '螢幕上的清單幾乎是空的，只剩一行灰條和黃色警告符號，小安驚訝地盯著看',
    cap: '小安打開事件檢視器，安全性紀錄卻是空的，只剩一行：稽核紀錄已清除。', capAt: 'max-width:56%' },

  { img: 'img/comics/l202-p6.webp', pos: 'right bottom', alt: '小柔雙手抱頭，一臉沮喪',
    says: [{ t: '被刪光了……那不就查不到了？', at: 'left:8px;top:8px;max-width:54%', tail: 'dr' }] },

  { img: 'img/comics/l202-p7.webp?v=2', pos: 'center bottom', span: 3, alt: '阿哲拿著咖啡出現在會計部門口，用拇指比向走廊，小安和小柔在美玲的辦公桌旁回頭看他',
    says: [{ t: '電腦上的被刪了，SIEM 那份還在。去 soc01 查。', at: 'left:14%;top:10px;max-width:30%', tail: 'dl' }] }
] };

window.COMICS[203] = { panels: [
  { img: 'img/comics/l203-p1.webp?v=2', pos: 'center bottom', span: 2, alt: '從收銀台內側看：結帳電腦跳出藍色盾牌通知，小魚嚇得雙手舉起往後縮',
    cap: '小魚的結帳電腦上，EDR 跳出通知：已隔離可疑檔案 setup.exe。', capAt: 'max-width:50%' },

  { img: 'img/comics/l203-p2.webp?v=3', pos: 'right bottom', alt: '小魚站在收銀台後面一臉委屈，把手機上的信轉過來給大家看',
    says: [{ t: '我只是點了信裡的連結啊。信上寫『電子發票系統升級，請於今日完成更新』，看起來很正式。', at: 'left:8px;top:8px;max-width:90%', tail: 'dr' }] },

  { img: 'img/comics/l203-p3.webp?v=2', pos: 'right bottom', alt: '小柔雙手抓著識別證掛繩，緊張地發問',
    says: [{ t: '是病毒嗎？', at: 'left:12%;top:16%;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l203-p4.webp', pos: 'center top', alt: '阿哲豎起食指解說，想像泡泡裡有三個 Q 版壞人：背麻袋的小偷、戴假笑面具的騙子、拿木棍的強盜',
    says: [{ t: '病毒只是其中一種。惡意程式跟壞人一樣，有小偷、有騙子、有強盜，處理方式都不一樣。', at: 'left:6px;top:6px;max-width:94%', tail: 'dr' }] },

  { img: 'img/comics/l203-p5.webp', pos: 'right bottom', alt: '中午，小安拿著筷子邊吃便當邊盯著筆電上的一份清單',
    cap: '中午，外包 SOC 寄來一份威脅情資，裡面有一串雜湊值、兩個網域、一個 IP。', capAt: 'max-width:60%' },

  { img: 'img/comics/l203-p6.webp', pos: 'center bottom', span: 3, alt: '阿哲微笑著把清單遞給小安，小柔在旁邊探頭看，左邊一排電腦前飄著放大鏡',
    says: [{ t: '這些叫 IOC。拿去比對，看看公司裡還有沒有別台中招。', at: 'left:46%;top:10px;max-width:34%', tail: 'dr' }] }
] };

window.COMICS[204] = { panels: [
  { img: 'img/comics/l204-p1.webp', pos: 'center bottom', span: 2, alt: '小安和小柔坐在大螢幕前，螢幕上的紅框告警顯示文件、終端機、雲朵三個圖示用箭頭串起來',
    cap: '告警寫得很短：「業務部筆電 SALES-NB02：WINWORD.EXE 啟動 powershell.exe，連線 docs-share.example 下載檔案。等級 High。」', capAt: 'max-width:52%' },

  { img: 'img/comics/l204-p2.webp?v=2', pos: 'right bottom', alt: '小柔一手拿起電話話筒、一手準備撥號，冒著冷汗轉頭徵詢',
    says: [{ t: '娟姐的筆電耶……要不要直接打電話叫她關機？', at: 'left:8px;top:8px;max-width:54%', tail: 'dr' }] },

  { img: 'img/comics/l204-p3.webp', pos: 'right bottom', alt: '小安托著下巴回想，灰色的回憶泡泡裡，阿哲按住正要拔網路線的小安',
    cap: '小安想起第 12 關那天早上，阿哲按住自己的手。', capAt: 'left:auto;right:0;border:0;border-left:3px solid var(--ink);border-bottom:3px solid var(--ink);max-width:40%' },

  { img: 'img/comics/l204-p4.webp', pos: 'right bottom', alt: '小安表情堅定，伸手輕輕按住小柔手上的電話話筒',
    says: [{ t: '先不要。先看清楚發生了什麼，再決定怎麼處理。', at: 'left:8px;top:8px;max-width:76%', tail: 'dr' }] },

  { img: 'img/comics/l204-p5.webp', pos: 'right bottom', alt: '阿哲雙手抱胸往椅背一靠，微笑點頭，旁邊放著一杯咖啡',
    cap: '阿哲在旁邊點點頭，沒說話，把椅子往後一靠。', capAt: 'max-width:54%' },

  { img: 'img/comics/l204-p6.webp', pos: 'center bottom', span: 3, alt: '阿哲微笑著把一張空白交接單推到桌上，小安握筆準備寫，小柔指著單子',
    says: [{ t: '這一筆你帶小柔查。查完寫一份交接紀錄給我。', at: 'left:30%;top:10px;max-width:34%', tail: 'dl' }] }
] };

window.COMICS[205] = { panels: [
  { img: 'img/comics/l205-p1.webp', pos: 'center bottom', span: 2, alt: '娟姐、小安、小柔、阿哲圍著會議桌，桌上一疊厚厚的報告攤開，頁面滿是紅色色塊',
    cap: '弱點掃描報告有 30 頁。前三頁全部是紅字：嚴重、嚴重、嚴重。', capAt: 'max-width:50%' },

  { img: 'img/comics/l205-p2.webp', pos: 'right bottom', alt: '娟姐坐在報告前扶著額頭，一臉苦惱',
    says: [{ t: '87 個。我們 IT 才兩個人，一個月補得完嗎？', at: 'left:8px;top:8px;max-width:54%', tail: 'dr' }] },

  { img: 'img/comics/l205-p3.webp', pos: 'right bottom', alt: '小安舉著攤開的報告，豎起食指不太確定地提議',
    says: [{ t: '照分數補？先補 10 分的，再補 9 分的？', at: 'left:8px;top:8px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l205-p4.webp?v=2', pos: 'right bottom', alt: '阿哲攤開手解說，想像泡泡裡是一棟房子的剖面：大門口一扇破門，裡面上了三道鎖的倉庫也有一扇壞門',
    says: [{ t: '分數只是一半。你家有兩扇壞掉的門，一扇在大門口，一扇在倉庫裡面上了三道鎖的房間。你先修哪一扇？', at: 'left:6px;top:6px;max-width:70%', tail: 'dr' }] },

  { img: 'img/comics/l205-p5.webp', pos: 'right bottom', alt: '小柔高高舉手，開心地搶答',
    says: [{ t: '大門口那扇！', at: 'left:8px;top:12%;max-width:44%', tail: 'dr' }] },

  { img: 'img/comics/l205-p6.webp', pos: 'center bottom', span: 3, alt: '阿哲微笑比出三根手指，旁邊牆上三個圖示用線連起來：分數長條圖、紅色定位針、瞄準鏡準星',
    says: [{ t: '對。所以除了看分數，還要看它在哪裡、有沒有人正在拿這個洞攻擊。', at: 'left:34%;top:8px;max-width:40%', tail: 'dr' }] }
] };

window.COMICS[301] = { panels: [
  { img: 'img/comics/l301-p1.webp', pos: 'center bottom', span: 3, alt: '還沒開門的門市，麵包櫃擺滿麵包，小魚揮手領著阿哲、小柔、小安走向後面倉庫的門',
    cap: '星期三早上，信義門市還沒開門。麵包的香味裡，小魚帶三個人走進後面的小倉庫。', capAt: 'max-width:46%' },

  { img: 'img/comics/l301-p2.webp', pos: 'center bottom', span: 2, alt: '小倉庫牆上的交換器燈號閃爍，阿哲把網路線接上筆電，小柔和小安在後面探頭看',
    cap: '牆上一台小小的交換器，燈號閃個不停。阿哲接上筆電，打開一個畫面，一行一行的字飛快往上捲。', capAt: 'max-width:58%' },

  { img: 'img/comics/l301-p3.webp', pos: 'right bottom', alt: '小柔睜大眼睛，驚奇地指著筆電螢幕',
    says: [{ t: '這是……駭客電影裡的那種畫面？', at: 'left:8px;top:8px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l301-p4.webp?v=2', pos: 'right bottom', alt: '阿哲豎起食指解說，想像泡泡裡一張信紙被剪成小段，裝進一個個小信封沿著網路線跑',
    says: [{ t: '這是封包。網路上跑的每一個字，都會被切成一小包一小包。我們現在看的，就是這間店裡所有機器在講的話。', at: 'left:6px;top:6px;max-width:94%', tail: 'dr' }] },

  { img: 'img/comics/l301-p5.webp', pos: 'right bottom', alt: '小魚捂著嘴，嚇一跳地回頭看向門外的收銀台',
    says: [{ t: '連我們的收銀機都看得到？', at: 'left:8px;top:8px;max-width:54%', tail: 'dr' }] },

  { img: 'img/comics/l301-p6.webp', pos: 'right bottom', alt: '阿哲坐在紙箱上，筆電放在膝上，一手掌心向前示意先別急，一手指向畫面外',
    says: [{ t: '看得到。先別急著找壞人，我們先看一個正常的：小魚，用你的手機打開我們官網。', at: 'left:6px;top:6px;max-width:66%', tail: 'dr' }] },

  { img: 'img/comics/l301-p7.webp?v=2', pos: 'center bottom', span: 3, alt: '紙箱上的筆電畫面有幾行被淡藍色標起來，小安彎腰湊近螢幕一臉驚訝，小魚在旁邊低頭看手機',
    cap: '畫面上跳出了八行。', capAt: 'max-width:30%',
    says: [{ t: '才打開一個網頁，就八個封包？', at: 'left:auto;right:4%;top:10px;max-width:30%', tail: 'dl' }] }
] };

window.COMICS[302] = { panels: [
  { img: 'img/comics/l302-p1.webp?v=2', pos: 'right bottom', span: 2, alt: '阿哲坐在紙箱前背對我們操作筆電，畫面只剩幾行，灰色和淡藍色的色條一來一回交錯',
    cap: '阿哲把清單過濾成只看 10.0.9.66。畫面一下子乾淨了：一個 SYN、一個回應、一個 SYN、一個回應……', capAt: 'max-width:52%' },

  { img: 'img/comics/l302-p2.webp?v=3', pos: 'right bottom', alt: '小安彎腰湊近筆電，用食指沿著螢幕一行一行往下數',
    says: [{ t: '它每次都換一個目的 port。21、22、23、80……', at: 'left:8px;top:8px;max-width:80%', tail: 'dr' }] },

  { img: 'img/comics/l302-p3.webp', pos: 'right bottom', alt: '阿哲豎起食指，想像泡泡裡一個黑色人影沿著走廊一扇一扇敲門，其中一扇門開了一條縫透出光',
    says: [{ t: '這是在掃描。一扇門一扇門敲，看哪一扇有人應門。', at: 'left:8px;top:8px;max-width:62%', tail: 'dr' }] },

  { img: 'img/comics/l302-p4.webp', pos: 'right bottom', alt: '小魚手托下巴想事情，身後倉庫門開著，看得到前場的小桌子和咖啡杯',
    says: [{ t: '10.0.9.66……會不會是客人的手機？我們的客用 Wi-Fi 也是 10.0.9 開頭。', at: 'left:6px;top:6px;max-width:62%', tail: 'dr' }] },

  { img: 'img/comics/l302-p5.webp', pos: 'right bottom', alt: '小柔拿著報告翻到最後一頁，指著那一頁皺起眉頭',
    says: [{ t: '客用 Wi-Fi 跟收銀機在同一個網路？那報告最後一頁寫的，就是這個意思？', at: 'left:8px;top:8px;max-width:62%', tail: 'dr' }] },

  { img: 'img/comics/l302-p6.webp', pos: 'center bottom', span: 3, alt: '從倉庫門口看出去，前場一位客人坐在窗邊喝咖啡滑手機，幾步外就是收銀台；前景阿哲點著頭',
    says: [{ t: '對。客人坐在店裡喝咖啡，就碰得到收銀機。現在的問題是：它敲了七扇門，哪幾扇開了？', at: 'left:27%;top:8px;max-width:40%', tail: 'dl' }] }
] };

window.COMICS[303] = { panels: [
  { img: 'img/comics/l303-p1.webp', pos: 'center bottom', span: 3, alt: '小魚不好意思地抓著頭巾，倉庫角落的小桌子上有一台舊桌機，小柔、小安、阿哲轉頭看過來',
    says: [{ t: '我剛剛開門前，用店裡那台電腦登入過後台，改麵包的價錢。', at: 'left:auto;right:3%;top:10px;max-width:34%', tail: 'dr' }] },

  { img: 'img/comics/l303-p2.webp', pos: 'center bottom', span: 2, alt: '阿哲不說話，把筆電轉向小魚，螢幕上有一行被黃色標起來，小魚彎腰湊過來看',
    cap: '阿哲在清單裡找到 10.0.9.15 連到收銀機 80 port 的那一段。他點開其中一筆，沒有說話，只是把螢幕轉向小魚。', capAt: 'max-width:60%' },

  { img: 'img/comics/l303-p3.webp?v=2', pos: 'right bottom', alt: '小魚盯著螢幕念出來，兩頰和耳朵漲紅，額頭冒出一滴汗',
    says: [{ t: 'user 等於 store02，password 等於……Bakery2019。', at: 'left:8px;top:8px;max-width:60%', tail: 'dr' }],
    cap: '他的臉一下子紅了。', capAt: 'top:auto;bottom:0;border:0;border-right:3px solid var(--ink);border-top:3px solid var(--ink);max-width:50%' },

  { img: 'img/comics/l303-p4.webp', pos: 'right bottom', alt: '小柔雙手捂著臉頰，張大眼睛和嘴巴，不敢相信',
    says: [{ t: '密碼就……直接寫在上面？', at: 'left:8px;top:10px;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l303-p5.webp', pos: 'right bottom', alt: '阿哲攤手解說，想像泡泡裡郵差拿著一張明信片，旁邊鄰居探頭偷看',
    says: [{ t: 'http 沒有加密，就像寄明信片。郵差、隔壁鄰居，誰拿到都看得到。剛剛那支 66 號手機也在同一個網路，它要看，跟我們一樣容易。', at: 'left:6px;top:6px;max-width:94%', tail: 'dr' }] },

  { img: 'img/comics/l303-p6.webp', pos: 'right bottom', alt: '小安舉手發問，另一手拿著手機，螢幕上是一個鎖頭圖示',
    says: [{ t: '那客人用 https 連網路銀行，是不是就安全了？', at: 'left:8px;top:6px;max-width:42%', tail: 'dr' }] },

  { img: 'img/comics/l303-p7.webp', pos: 'center bottom', span: 3, alt: '阿哲指著筆電，螢幕上是一排排彩色的網站圖示，小安拿著手機和小柔湊過來看',
    says: [{ t: '內容安全了。不過你看，這支手機去了哪些網站，我們還是看得到。', at: 'left:3%;top:8px;max-width:40%', tail: 'dr' }] }
] };

window.COMICS[304] = { panels: [
  { img: 'img/comics/l304-p1.webp?v=2', pos: 'center bottom', span: 3, alt: '倉庫紙箱上的筆電畫面排滿黃色的紀錄，阿哲背對我們操作筆電，小柔彎腰從他肩膀旁湊過來看',
    cap: '客人的手機是 10.0.9.42。阿哲過濾它的封包，看到一大串黃色的 ARP。', capAt: 'left:auto;right:0;max-width:36%' },

  { img: 'img/comics/l304-p2.webp', pos: 'center bottom', span: 2, alt: '小柔舉手歪頭發問，小安站在中間，阿哲抱著筆電轉頭微笑',
    says: [{ t: 'ARP 是什麼？', at: 'left:22%;top:10px;max-width:30%', tail: 'dl' }] },

  { img: 'img/comics/l304-p3.webp', pos: 'right bottom', alt: '阿哲豎起食指解說，想像泡泡裡一支手機拿大聲公喊話，旁邊的路由器舉手回答',
    says: [{ t: '在區域網路裡，手機要把封包交給路由器，得先知道路由器的 MAC。它會大喊：『誰是 10.0.9.1？』路由器就回答：『是我，我的 MAC 是這個。』', at: 'left:6px;top:6px;max-width:94%', tail: 'dr' }] },

  { img: 'img/comics/l304-p4.webp', pos: 'right bottom', alt: '小安皺著眉頭盯著筆電，手指指著螢幕',
    says: [{ t: '可是……這裡有兩個人回答。後面那個，每隔兩秒就回答一次，根本沒人問它。', at: 'left:8px;top:8px;max-width:70%', tail: 'dr' }] },

  { img: 'img/comics/l304-p5.webp', pos: 'right bottom', alt: '阿哲表情嚴肅，推了一下眼鏡，鏡片反光',
    says: [{ t: '而且它的 MAC，跟剛剛掃描收銀機的 10.0.9.66 一模一樣。', at: 'left:8px;top:8px;max-width:62%', tail: 'dr' }] },

  { img: 'img/comics/l304-p6.webp', pos: 'right bottom', alt: '小魚雙手抱頭，一臉驚慌冒汗',
    says: [{ t: '所以它說自己是路由器？客人上網的東西，全都先經過它？', at: 'left:8px;top:8px;max-width:64%', tail: 'dr' }] },

  { img: 'img/comics/l304-p7.webp', pos: 'center bottom', span: 3, alt: '阿哲表情嚴肅地指向想像泡泡，泡泡裡一個戴眼罩的黑影站在手機和路由器中間，攔下信封打開偷看',
    says: [{ t: '對。它就站在客人和網路中間，想看就看，想改就改。', at: 'left:auto;right:3%;top:8px;max-width:36%', tail: 'dr' }] }
] };

window.COMICS[401] = { panels: [
  { img: 'img/comics/l401-p1.webp', pos: 'center bottom', span: 2, alt: '娟姐坐在會議桌前看著筆電上的信，手裡拿著一疊問卷，小柔、小安、阿哲站在她身後一起看',
    cap: '門市的網路切開之後，娟姐收到一封信。山貓烘焙最大的客戶好鄰居超市，要所有供應商填一份資安問卷，通過才續約。', capAt: 'max-width:56%' },

  { img: 'img/comics/l401-p2.webp', pos: 'center bottom', alt: '娟姐翻著厚厚的問卷，一手扶著額頭，困惑皺眉',
    says: [{ t: '四十題。第一題就看不懂：『請列出貴公司的資訊資產，並說明分級方式。』資產不是房子跟烤箱嗎？', at: 'left:6px;top:6px;max-width:92%', tail: 'dl' }] },

  { img: 'img/comics/l401-p3.webp', pos: 'right bottom', alt: '小柔歪著頭扳手指數數，眼睛往上看在想',
    says: [{ t: '我們有幾台電腦？二十台？', at: 'left:8px;top:8px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l401-p4.webp?v=2', pos: 'right bottom', alt: '阿哲攤手微笑解說，想像泡泡裡有一台電腦、一本名冊、一張食譜卡、一個購物網站視窗和戴名牌的店長小人',
    says: [{ t: '電腦只是一部分。會員名單是資產、食譜是資產、線上訂購網站是資產，連會操作 POS 的店長也是。', at: 'left:6px;top:6px;max-width:90%', tail: 'dr' }] },

  { img: 'img/comics/l401-p5.webp', pos: 'right bottom', alt: '小安舉手發問，疑惑地歪著頭',
    says: [{ t: '那要全部一樣用力保護嗎？', at: 'left:8px;top:8px;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l401-p6.webp', pos: 'center bottom', span: 3, alt: '阿哲站在白板前指著三個用箭頭連起來的方框和一個小豬存錢筒，娟姐、小柔、小安坐在會議桌旁專心看',
    says: [{ t: '保護是要花錢的。先盤點有什麼，再看哪些最怕出事，錢就花在那裡。', at: 'left:30%;top:8px;max-width:34%', tail: 'dr' }] }
] };

window.COMICS[402] = { panels: [
  { img: 'img/comics/l402-p1.webp', pos: 'center bottom', span: 2, alt: '會議桌上堆著文件夾，娟姐站著雙手攤開激動地抗議，小柔、小安坐在旁邊，阿哲坐在對面聽',
    says: [{ t: '我們做了這麼多事，改權限、裝 EDR、找 SOC……這些不算嗎？', at: 'left:30%;top:8px;max-width:40%', tail: 'dl' }] },

  { img: 'img/comics/l402-p2.webp', pos: 'center bottom', alt: '阿哲表情認真，舉起四根手指',
    says: [{ t: '算。可是問卷要的是證據：誰決定的、規定寫在哪裡、有沒有照著做、做了有沒有紀錄。', at: 'left:6px;top:6px;max-width:92%', tail: 'dl' }] },

  { img: 'img/comics/l402-p3.webp?v=2', pos: 'right bottom', alt: '小柔眼睛發亮雙手合掌，想像泡泡裡是一台冰箱，門上掛著紀錄夾板',
    says: [{ t: '就像門市的衛生檢查！稽查員不是只看廚房乾不乾淨，還會翻冰箱溫度紀錄表。', at: 'left:6px;top:6px;max-width:92%', tail: 'dr' }] },

  { img: 'img/comics/l402-p4.webp?v=2', pos: 'right bottom', alt: '阿哲微笑點頭，手裡拿著一塊紀錄夾板',
    says: [{ t: '對。今天乾淨不夠，要每天都乾淨，而且有紀錄可以證明。', at: 'left:8px;top:8px;max-width:70%', tail: 'dr' }] },

  { img: 'img/comics/l402-p5.webp', pos: 'center bottom', alt: '小安抱著一大疊快倒下來的文件，苦著臉冒汗',
    says: [{ t: '所以要寫一大堆文件？', at: 'left:44%;top:10px;max-width:50%', tail: 'dl' }] },

  { img: 'img/comics/l402-p6.webp', pos: 'center bottom', span: 3, alt: '阿哲站在白板前指著四個箭頭繞成一圈的循環圖，娟姐、小柔、小安坐在會議桌旁看，小安恍然大悟',
    says: [{ t: '文件是工具，重點是讓資安變成習慣。這套方法叫 ISMS。', at: 'left:30%;top:8px;max-width:34%', tail: 'dr' }] }
] };

window.COMICS[403] = { panels: [
  { img: 'img/comics/l403-p1.webp?v=2', pos: 'center bottom', span: 3, alt: '小柔坐在辦公桌前按下寄出，螢幕飛出一架紙飛機信件，桌上放著中秋禮盒樣品',
    cap: '上個月中秋節前，小柔要把會員名單寄給印刷廠印禮盒卡片。信箱自動帶出的收件人，卻是另一家同名的廣告公司。', capAt: 'max-width:30%' },

  { img: 'img/comics/l403-p2.webp', pos: 'center bottom', span: 2, alt: '小柔低頭握著手機，一臉愧疚，娟姐、阿哲、小安在旁邊擔心地看著她',
    says: [{ t: '我隔天就發現了，有打電話請對方刪掉……對方說好。我以為這樣就沒事了。', at: 'left:6px;top:6px;max-width:44%', tail: 'dr' }] },

  { img: 'img/comics/l403-p3.webp', pos: 'center bottom', alt: '娟姐雙手抱胸，表情嚴肅',
    says: [{ t: '名單裡有什麼？', at: 'left:8px;top:10px;max-width:50%', tail: 'dr' }] },

  { img: 'img/comics/l403-p4.webp?v=2', pos: 'center bottom', alt: '小柔手指扭在一起，冒汗、眼神往下，小聲回答',
    says: [{ t: '姓名、手機、生日……還有地址。三千多筆。', at: 'left:8px;top:8px;max-width:70%', tail: 'dr' }] },

  { img: 'img/comics/l403-p5.webp?v=2', pos: 'center bottom', alt: '阿哲表情認真但溫和，一手放在桌上',
    says: [{ t: '這是個資外洩。不是罵你的意思，但這件事要照規定處理，該通知的人要通知。', at: 'left:6px;top:6px;max-width:92%', tail: 'dr' }] },

  { img: 'img/comics/l403-p6.webp', pos: 'center bottom', alt: '小安雙手攤開，歪頭疑惑',
    says: [{ t: '可是對方已經刪了啊？', at: 'left:8px;top:10px;max-width:52%', tail: 'dr' }] },

  { img: 'img/comics/l403-p7.webp', pos: 'center bottom', span: 3, alt: '阿哲認真地指向想像泡泡，泡泡裡一大群小人，一張名單紙飛機飛向遠處一棟陌生的大樓',
    says: [{ t: '我們沒辦法確定。而且就算刪了，那三千多個人有權利知道，他們的資料曾經被送錯地方。', at: 'left:44%;top:6%;max-width:30%', tail: 'dl' }] }
] };

window.COMICS[404] = { panels: [
  { img: 'img/comics/l404-p1.webp?v=2', pos: 'center bottom', span: 2, alt: '深夜，穿著居家 T 恤的阿哲在客廳窗邊接電話，睜大眼睛，窗外颱風暴雨、樹被吹彎',
    cap: '晚上十一點，阿哲接到大樓管理員的電話：「你們機房的天花板在滴水！」', capAt: 'left:auto;right:0;max-width:42%;border-right:0;border-left:3px solid var(--ink)' },

  { img: 'img/comics/l404-p2.webp?v=2', pos: 'center bottom', alt: '機房天花板一大片水漬，水滴落在機櫃頂上，頭髮淋濕的小安和阿哲從門口衝進來',
    cap: '小安和阿哲趕到的時候，web01 上方的天花板已經濕了一大片，水正一滴一滴落在機櫃頂上。', capAt: 'top:auto;bottom:0;max-width:92%;border-bottom:0;border-top:3px solid var(--ink)' },

  { img: 'img/comics/l404-p3.webp?v=2', pos: 'center bottom', alt: '頭髮濕透的小安一臉驚慌，伸手要把主機從機櫃裡拉出來',
    says: [{ t: '快關機！把主機搬走！', at: 'left:auto;right:8px;top:8px;max-width:52%', tail: 'dl' }] },

  { img: 'img/comics/l404-p4.webp?v=2', pos: 'center top', alt: '阿哲表情冷靜，一手伸出做出等一下的手勢，另一手拿著藍色資料夾',
    says: [{ t: '先關機、切電，人不要碰到水。然後打開營運持續計畫，翻到第三頁。', at: 'left:6px;top:6px;max-width:92%', tail: 'dr' }] },

  { img: 'img/comics/l404-p5.webp?v=2', pos: 'center bottom', alt: '打開的藍色資料夾內頁畫著時鐘、硬碟、雲朵三個圖示，阿哲的手指著時鐘',
    cap: '第三頁寫著：官網最多可以停 4 小時、訂單資料最多只能遺失 1 小時。備份在雲端和阿哲家裡的離線硬碟各有一份。', capAt: 'max-width:94%' },

  { img: 'img/comics/l404-p6.webp?v=2', pos: 'center bottom', span: 3, alt: '清晨的機房，機櫃蓋著塑膠布、地上水桶接水，小安和阿哲靠牆坐在地上鬆一口氣，筆電畫面是雲朵和綠色打勾',
    cap: '凌晨兩點，備援主機在雲端開起來了。客人完全不知道，總部的機房正泡在水裡。', capAt: 'left:auto;right:0;max-width:38%;border-right:0;border-left:3px solid var(--ink)' }
] };

window.COMICS[501] = { panels: [
  { img: 'img/comics/l501-p1.webp?v=3', pos: 'center bottom', span: 3, alt: '小柔坐在辦公桌前戴著耳麥接客服電話，一手扶著麥克風，困擾地皺眉看著螢幕上的會員點數頁面',
    cap: '內部稽核的第一天還沒到，客服先接到電話：「我的會員點數怎麼不見了？我昨天根本沒登入！」', capAt: 'left:auto;right:0;max-width:40%' },

  { img: 'img/comics/l501-p2.webp?v=3', pos: 'center bottom', span: 2, alt: '小安坐在筆電前表情凝重，螢幕上是密密麻麻的紀錄列表，捲軸細得像一條線，桌上貼著好幾張便利貼',
    cap: '下午又來了六通。小安打開會員網站的登入紀錄，捲軸又縮成一條細線。', capAt: 'max-width:46%' },

  { img: 'img/comics/l501-p3.webp?v=3', pos: 'center bottom', alt: '小安驚訝地指著筆電上的長條圖，深夜時段有一根特別高的紅色尖峰',
    says: [{ t: '昨晚十一點到兩點，四萬多次登入，來自幾千個不同的 IP。大部分失敗，可是有 37 個成功了。', at: 'left:6px;top:6px;max-width:92%', tail: 'dr' }] },

  { img: 'img/comics/l501-p4.webp?v=2', pos: 'center bottom', alt: '小柔睜大眼睛，雙手摀著嘴，非常驚訝',
    says: [{ t: '有人猜中 37 個會員的密碼？', at: 'left:8px;top:10px;max-width:56%', tail: 'dr' }] },

  { img: 'img/comics/l501-p5.webp?v=5', pos: 'center bottom', alt: '阿哲一手推眼鏡，表情認真，另一手指著螢幕上一排排打了紅色叉叉的紀錄',
    says: [{ t: '不是猜的。你看失敗的那些，每個帳號只試一次。這是拿別的網站外洩的帳號密碼，來我們這裡碰碰運氣。', at: 'left:6px;top:6px;max-width:92%', tail: 'dr' }] },

  { img: 'img/comics/l501-p6.webp?v=2', pos: 'center bottom', alt: '娟姐皺著眉頭，一手扶著額頭、一手按著桌面，不敢相信',
    says: [{ t: '那些會員在別的網站也用同一組密碼？', at: 'left:8px;top:10px;max-width:52%', tail: 'dr' }] },

  { img: 'img/comics/l501-p7.webp', pos: 'center bottom', span: 3, alt: '阿哲指向想像泡泡，泡泡裡同一把鑰匙插在紅、藍、綠三扇門上，娟姐、小柔、小安表情凝重地看著',
    says: [{ t: '很多人都這樣。所以光靠密碼，已經不夠了。', at: 'left:54%;top:6%;max-width:30%', tail: 'dr' }] }
] };

window.COMICS[502] = { panels: [
  { img: 'img/comics/l502-p1.webp?v=2', pos: 'center bottom', span: 2, alt: '稽核員林小姐的背影，她拿紅筆在帳號清單上圈了一行，桌子對面的小安冒著冷汗，表情僵住',
    cap: '阿凱的帳號，最後一次登入是上個月。小安的背脊一涼。', capAt: 'top:auto;bottom:0;left:auto;right:0;max-width:40%;border-bottom:0;border-right:0;border-top:3px solid var(--ink);border-left:3px solid var(--ink)' },

  { img: 'img/comics/l502-p2.webp?v=2', pos: 'center bottom', alt: '小安拿著手機講電話，一手抓著後腦，尷尬地苦笑',
    cap: '打電話過去，阿凱很不好意思：「我只是想查一下以前做的報價單……我以為帳號早就關了。」', capAt: 'max-width:94%' },

  { img: 'img/comics/l502-p3.webp?v=5', pos: 'center bottom', alt: '清單上用紅筆圈了三個地方，旁邊畫著好幾隻手搶同一把鑰匙、一個薪資袋、一枚金幣和核准印章，林小姐拿著紅筆',
    cap: '林小姐沒有生氣，只是又圈了三個地方：門市後台大家共用一個 admin 帳號；工讀生的帳號看得到全公司的薪資表；會計美玲一個人就能新增廠商、也能核准付款。', capAt: 'max-width:100%' },

  { img: 'img/comics/l502-p4.webp?v=2', pos: 'center bottom', alt: '娟姐雙手攤開，困惑地苦笑',
    says: [{ t: '這些都很嚴重嗎？大家都是自己人啊。', at: 'left:8px;top:10px;max-width:60%', tail: 'dr' }] },

  { img: 'img/comics/l502-p5.webp?v=2', pos: 'center bottom', alt: '林小姐的背影坐在會議桌這一側，對面的娟姐和小安認真聽著，表情變得凝重',
    cap: '林小姐：「今天是自己人，帳號被偷之後就不是了。而且出事的時候，共用帳號根本查不出是誰做的。」', capAt: 'left:auto;right:0;max-width:62%;top:auto;bottom:0;border-bottom:0;border-right:0;border-top:3px solid var(--ink);border-left:3px solid var(--ink)' },

  { img: 'img/comics/l502-p6.webp?v=2', pos: 'center bottom', span: 3, alt: '阿哲舉著一串鑰匙微笑解說，想像泡泡裡三個小人各拿不同數量的鑰匙，一個走出門的小人把鑰匙交回去，娟姐、小安、小柔坐著思考',
    says: [{ t: '權限就像鑰匙。每個人只拿得到他工作需要的那幾把，離開的時候要收回來。', at: 'left:22%;top:4%;max-width:30%', tail: 'dr' }] }
] };

window.COMICS[503] = { panels: [
  { img: 'img/comics/l503-p1.webp?v=2', pos: 'center bottom', span: 2, alt: '林小姐的背影，她指著筆電上雲端資料夾裡一個發出紅光的試算表檔案，周圍飄著很多小人頭像，小安和阿哲從後面探頭，一臉震驚',
    cap: 'member-export-full.csv，三千多筆會員資料，任何人都能下載。建立日期是半年前。', capAt: 'top:0;left:auto;right:0;max-width:40%;border-top:0;border-right:0;border-left:3px solid var(--ink)' },

  { img: 'img/comics/l503-p2.webp?v=2', pos: 'center bottom', alt: '小安一手扶著額頭懊惱地閉眼，回想泡泡裡是一個穿西裝的上班族坐在電腦前匯出檔案',
    says: [{ t: '這不是我們放的……啊，是去年做會員活動時，行銷公司幫我們匯出來的。他們用的是同一個雲端帳號。', at: 'left:6px;top:6px;max-width:92%', tail: 'dr' }] },

  { img: 'img/comics/l503-p3.webp?v=4', pos: 'center bottom', alt: '娟姐臉色發白，雙手撐在會議桌上，身體前傾激動地問',
    says: [{ t: '雲端不是很安全嗎？我們付錢給雲端公司，不是應該他們負責？', at: 'left:6px;top:6px;max-width:92%', tail: 'dr' }] },

  { img: 'img/comics/l503-p4.webp?v=4', pos: 'center bottom', alt: '林小姐的背影，拿白板筆指著白板上的雲朵，雲朵下半部是機房大樓和伺服器，上半部是資料夾和鑰匙',
    cap: '林小姐：「雲端公司負責機房、硬體、他們的系統。可是資料夾要不要公開、誰拿得到鑰匙，是你們自己設定的。」', capAt: 'max-width:100%' },

  { img: 'img/comics/l503-p5.webp?v=7', pos: 'center bottom', alt: '阿哲表情驚愕地盯著筆電，螢幕上的程式碼中間有一把發光的金色鑰匙',
    cap: '阿哲在另一個視窗查到更糟的事：行銷公司的工程師，把能管理這個雲端帳號的存取金鑰，寫在程式碼裡，放上了公開的程式碼網站。', capAt: 'max-width:100%' },

  { img: 'img/comics/l503-p6.webp?v=2', pos: 'center bottom', span: 3, alt: '小柔抱著筆電垂頭喪氣，娟姐、小安、阿哲圍在會議桌旁看著筆電一臉凝重，前景是林小姐的背影',
    says: [{ t: '又要寫道歉信了嗎……', at: 'left:19%;top:2%;max-width:26%', tail: 'dr' }] }
] };
