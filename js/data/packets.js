/* 封包檢視器用的封包資料（給 js/ext/packet.js，路線 6 用）
 *
 * window.CAPTURES[名稱] = [封包, ...]；每個封包：
 *   { t 時間, src, dst, proto 協定, info 摘要, layers: [[層名稱, [[欄位名稱, 值, 欄位鍵], ...]], ...], tone 顏色（選填） }
 * 用下面的 P.* 小工具產生，就不用每一層手寫。欄位鍵（例如 'tcp.dport'）是給「點出某個欄位」的任務比對用的。
 *
 * 位址：門市網段 10.0.9.0/24，路由器 10.0.9.1；MAC 用 02: 開頭（本地管理位址，不屬於任何真的廠商）；
 * 外部 IP 用文件專用範圍，網域用 .example。
 *
 * 故事（路線 6：封包河流）：信義門市的客用 Wi-Fi 和 POS 在同一個網段（10.0.9.0/24）。
 *   有人連上客用 Wi-Fi（10.0.9.66），掃描 POS、偷看明文的 POS 後台登入，最後用 ARP 欺騙把自己變成「路由器」，在客人的網頁裡塞廣告。
 */
window.CAPTURES = window.CAPTURES || {};

(function () {
  const MAC = { router: '02:00:5e:10:00:01', pos: '02:00:5e:10:00:20', phone: '02:00:5e:10:00:42', attacker: '02:00:5e:10:00:66', pc: '02:00:5e:10:00:15' };
  const macOf = (ip) => ({ '10.0.9.1': MAC.router, '10.0.9.20': MAC.pos, '10.0.9.42': MAC.phone, '10.0.9.66': MAC.attacker, '10.0.9.15': MAC.pc })[ip] || MAC.router;
  const eth = (src, dst, type) => ['乙太網路（連結層）', [['來源 MAC', macOf(src), 'eth.src'], ['目的 MAC', macOf(dst), 'eth.dst'], ['類型', type || 'IPv4', 'eth.type']]];
  const ip = (src, dst, proto, ttl) => ['IP（網路層）', [['來源 IP', src, 'ip.src'], ['目的 IP', dst, 'ip.dst'], ['TTL（還能經過幾個路由器）', String(ttl || 64), 'ip.ttl'], ['上層協定', proto, 'ip.proto']]];
  const P = {
    /* TCP 封包；flags 例如 'SYN'、'SYN, ACK'；app 是應用層 [名稱, 欄位陣列]；body 是內容 */
    tcp(t, src, sp, dst, dp, flags, o = {}) {
      const layers = [eth(src, dst), ip(src, dst, 'TCP', o.ttl), ['TCP（傳輸層）', [['來源 Port', String(sp), 'tcp.sport'], ['目的 Port', String(dp), 'tcp.dport'], ['旗標', flags, 'tcp.flags'], ['序號', String(o.seq ?? 0), 'tcp.seq']]]];
      if (o.app) layers.push(o.app);
      return { t, src, dst, proto: o.proto || 'TCP', info: o.info || `${sp} → ${dp} [${flags}]`, layers, tone: o.tone || (/RST/.test(flags) ? 'rst' : /SYN/.test(flags) && !/ACK/.test(flags) ? 'syn' : 'tcp') };
    },
    udp(t, src, sp, dst, dp, o = {}) {
      const layers = [eth(src, dst), ip(src, dst, 'UDP', o.ttl), ['UDP（傳輸層）', [['來源 Port', String(sp), 'udp.sport'], ['目的 Port', String(dp), 'udp.dport']]]];
      if (o.app) layers.push(o.app);
      return { t, src, dst, proto: o.proto || 'UDP', info: o.info || `${sp} → ${dp}`, layers, tone: o.tone || 'udp' };
    },
    dnsQ(t, src, name, id) {
      return P.udp(t, src, 53000 + id, '10.0.9.1', 53, { proto: 'DNS', tone: 'dns', info: `查詢 ${name} 的 IP`, app: ['DNS（應用層）', [['類型', '查詢（Query）', 'dns.type'], ['要查的名稱', name, 'dns.qname']]] });
    },
    dnsA(t, dst, name, addr, id) {
      return P.udp(t, '10.0.9.1', 53, dst, 53000 + id, { proto: 'DNS', tone: 'dns', info: `${name} 在 ${addr}`, app: ['DNS（應用層）', [['類型', '回應（Response）', 'dns.type'], ['名稱', name, 'dns.qname'], ['答案（IP）', addr, 'dns.answer']]] });
    },
    arp(t, srcIp, op, o = {}) {
      const who = o.mac || macOf(srcIp);
      const layers = [['乙太網路（連結層）', [['來源 MAC', who, 'eth.src'], ['目的 MAC', o.to || 'ff:ff:ff:ff:ff:ff（廣播，給所有人）', 'eth.dst'], ['類型', 'ARP', 'eth.type']]],
        ['ARP', op === 'who' ? [['動作', '詢問（Request）', 'arp.op'], ['想找的 IP', o.target, 'arp.tip'], ['發問者 IP', srcIp, 'arp.sip'], ['發問者 MAC', who, 'arp.smac']]
          : [['動作', '回答（Reply）', 'arp.op'], ['IP', srcIp, 'arp.sip'], ['這個 IP 的 MAC 是', who, 'arp.smac'], ['回答給', o.toIp || '所有人', 'arp.tip']]]];
      return { t, src: who, dst: o.to || '廣播', proto: 'ARP', info: op === 'who' ? `誰是 ${o.target}？請告訴 ${srcIp}` : `${srcIp} 的 MAC 是 ${who}`, layers, tone: o.tone || 'arp' };
    }
  };
  window.PKT = P;

  /* ---------- 301：客人的手機打開官網（DNS → 三次握手 → TLS → 資料）---------- */
  window.CAPTURES.browse = [
    P.dnsQ('0.000', '10.0.9.42', 'shop.example', 1),
    P.dnsA('0.018', '10.0.9.42', 'shop.example', '203.0.113.80', 1),
    P.tcp('0.021', '10.0.9.42', 51544, '203.0.113.80', 443, 'SYN', { seq: 0 }),
    P.tcp('0.035', '203.0.113.80', 443, '10.0.9.42', 51544, 'SYN, ACK', { seq: 0, ttl: 52 }),
    P.tcp('0.036', '10.0.9.42', 51544, '203.0.113.80', 443, 'ACK', { seq: 1 }),
    P.tcp('0.037', '10.0.9.42', 51544, '203.0.113.80', 443, 'PSH, ACK', { seq: 1, proto: 'TLS', tone: 'tls', info: 'Client Hello（要連 shop.example）',
      app: ['TLS（應用層）', [['訊息', 'Client Hello：打招呼、提出加密方式', 'tls.type'], ['要連的網站（SNI）', 'shop.example', 'tls.sni']]] }),
    P.tcp('0.052', '203.0.113.80', 443, '10.0.9.42', 51544, 'PSH, ACK', { seq: 1, ttl: 52, proto: 'TLS', tone: 'tls', info: 'Server Hello、憑證',
      app: ['TLS（應用層）', [['訊息', 'Server Hello＋憑證：決定加密方式、證明身分', 'tls.type']]] }),
    P.tcp('0.090', '10.0.9.42', 51544, '203.0.113.80', 443, 'PSH, ACK', { seq: 518, proto: 'TLS', tone: 'tls', info: '加密的資料（Application Data）',
      app: ['TLS（應用層）', [['訊息', 'Application Data', 'tls.type'], ['內容', '（已加密，看不到內容）', 'tls.data']]] })
  ];

  /* ---------- 302：有人在掃描 POS ---------- */
  const scan = [];
  [[21, 'RST, ACK'], [22, 'RST, ACK'], [23, 'RST, ACK'], [80, 'SYN, ACK'], [443, 'RST, ACK'], [3389, 'RST, ACK'], [5900, 'SYN, ACK']].forEach(([port, reply], k) => {
    const t0 = (2.100 + k * 0.004).toFixed(3), t1 = (2.101 + k * 0.004).toFixed(3);
    scan.push(P.tcp(t0, '10.0.9.66', 40000 + k, '10.0.9.20', port, 'SYN', { seq: 0 }));
    scan.push(P.tcp(t1, '10.0.9.20', port, '10.0.9.66', 40000 + k, reply, { seq: 0 }));
  });
  window.CAPTURES.scan = [
    P.tcp('0.000', '10.0.9.15', 50210, '10.0.9.20', 443, 'SYN', { seq: 0 }),
    P.tcp('0.001', '10.0.9.20', 443, '10.0.9.15', 50210, 'SYN, ACK', { seq: 0 }),
    P.tcp('0.002', '10.0.9.15', 50210, '10.0.9.20', 443, 'ACK', { seq: 1 }),
    ...scan
  ];

  /* ---------- 303：明文的 POS 後台登入、DNS 透露去了哪裡 ---------- */
  window.CAPTURES.plain = [
    P.dnsQ('0.000', '10.0.9.15', 'pos-admin.local.example', 2),
    P.dnsA('0.010', '10.0.9.15', 'pos-admin.local.example', '10.0.9.20', 2),
    P.tcp('0.012', '10.0.9.15', 50311, '10.0.9.20', 80, 'SYN'),
    P.tcp('0.013', '10.0.9.20', 80, '10.0.9.15', 50311, 'SYN, ACK'),
    P.tcp('0.013', '10.0.9.15', 50311, '10.0.9.20', 80, 'ACK', { seq: 1 }),
    P.tcp('0.015', '10.0.9.15', 50311, '10.0.9.20', 80, 'PSH, ACK', { seq: 1, proto: 'HTTP', tone: 'http', info: 'POST /admin/login',
      app: ['HTTP（應用層）', [['方法與路徑', 'POST /admin/login HTTP/1.1', 'http.req'], ['Host', 'pos-admin.local.example', 'http.host'], ['內容（Body）', 'user=store02&password=Bakery2019', 'http.body']]] }),
    P.tcp('0.030', '10.0.9.20', 80, '10.0.9.15', 50311, 'PSH, ACK', { seq: 1, proto: 'HTTP', tone: 'http', info: 'HTTP/1.1 302 Found（登入成功，轉到後台）',
      app: ['HTTP（應用層）', [['狀態', 'HTTP/1.1 302 Found', 'http.status'], ['Set-Cookie', 'session=7f3a9c21e0b4', 'http.cookie']]] }),
    P.dnsQ('5.402', '10.0.9.42', 'bank.example', 3),
    P.dnsA('5.420', '10.0.9.42', 'bank.example', '198.51.100.30', 3),
    P.dnsQ('9.011', '10.0.9.42', 'clinic-booking.example', 4),
    P.dnsA('9.030', '10.0.9.42', 'clinic-booking.example', '198.51.100.45', 4),
    P.tcp('9.032', '10.0.9.42', 51602, '198.51.100.45', 443, 'PSH, ACK', { proto: 'TLS', tone: 'tls', info: 'Client Hello（要連 clinic-booking.example）',
      app: ['TLS（應用層）', [['訊息', 'Client Hello', 'tls.type'], ['要連的網站（SNI）', 'clinic-booking.example', 'tls.sni']]] }),
    P.tcp('9.120', '10.0.9.42', 51602, '198.51.100.45', 443, 'PSH, ACK', { seq: 517, proto: 'TLS', tone: 'tls', info: '加密的資料（Application Data）',
      app: ['TLS（應用層）', [['訊息', 'Application Data', 'tls.type'], ['內容', '（已加密，看不到內容）', 'tls.data']]] })
  ];

  /* ---------- 304：ARP 欺騙＋在網頁裡塞廣告 ---------- */
  const fake = { mac: MAC.attacker, tone: 'bad' };
  window.CAPTURES.arp = [
    P.arp('0.000', '10.0.9.42', 'who', { target: '10.0.9.1' }),
    P.arp('0.002', '10.0.9.1', 'is', { to: MAC.phone, toIp: '10.0.9.42' }),
    P.arp('3.000', '10.0.9.1', 'is', Object.assign({ to: MAC.phone, toIp: '10.0.9.42' }, fake)),
    P.arp('3.001', '10.0.9.42', 'is', Object.assign({ to: MAC.router, toIp: '10.0.9.1' }, fake)),
    P.arp('5.000', '10.0.9.1', 'is', Object.assign({ to: MAC.phone, toIp: '10.0.9.42' }, fake)),
    P.arp('5.001', '10.0.9.42', 'is', Object.assign({ to: MAC.router, toIp: '10.0.9.1' }, fake)),
    Object.assign(P.tcp('6.210', '10.0.9.42', 51720, '203.0.113.150', 80, 'PSH, ACK', { proto: 'HTTP', tone: 'http', info: 'GET /（老舊的 http 新聞網站）',
      app: ['HTTP（應用層）', [['方法與路徑', 'GET / HTTP/1.1', 'http.req'], ['Host', 'old-news.example', 'http.host']]] }), {}),
    P.tcp('6.260', '203.0.113.150', 80, '10.0.9.42', 51720, 'PSH, ACK', { ttl: 64, proto: 'HTTP', tone: 'bad', info: 'HTTP/1.1 200 OK（網頁內容被加了一段程式）',
      app: ['HTTP（應用層）', [['狀態', 'HTTP/1.1 200 OK', 'http.status'], ['內容（Body）', '<html>…新聞內容…<script src="http://ads-pop.example/x.js"></script></html>', 'http.body']]] })
  ];
  /* 被欺騙之後，手機送往路由器的封包，目的 MAC 其實是攻擊者 */
  window.CAPTURES.arp[6].layers[0][1][1][1] = MAC.attacker;
  window.CAPTURES.arp[7].layers[0][1][0][1] = MAC.attacker;
})();
