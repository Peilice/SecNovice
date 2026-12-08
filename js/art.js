/* 資安新手村：插畫工具
   - 角色表情：Gemini 生成的圖（img/faces/<角色>-<表情>.webp，透明背景，紀錄見 gemini-art/LOG.md），用 ART.bust(角色, 表情) 產生 <img>
   - logo 在 2026-12-08 改用 Gemini 生成的硬幣徽章山貓（img/logo/），不再需要 #lynx symbol
   舊的手繪 SVG 角色（半身像、手機、咖啡杯）在 2026-12-06 全部換成 Gemini 圖後移除 */
(function () {
  'use strict';
  /* 角色名 → 圖鍵 */
  const WHO = { 小安: 'an', 阿哲: 'zhe', 美玲: 'mei', 娟姐: 'juan', 小魚: 'yu', 業務: 'sales', 小柔: 'rou' };
  /* 每個角色都有 calm / wow / worry / happy 四種表情；舊的表情代號對應到最接近的一種 */
  const FACES = ['calm', 'wow', 'worry', 'happy'];
  const ALIAS = { smile: 'happy', relief: 'happy', hmm: 'worry', panic: 'worry' };
  const faceOf = (mood) => (FACES.includes(mood) ? mood : ALIAS[mood] || 'calm');
  window.ART = {
    WHO,
    src(who, mood = 'calm') { return `img/faces/${WHO[who] || who}-${faceOf(mood)}.webp`; },
    /* who 可以是角色名（小安）或圖鍵（an）；mood 也接受舊代號，例如 coach 用的 'zhe-smile' 直接傳 bust('zhe', 'smile') */
    bust(who, mood, cls = '') { return `<img class="bust ${cls}" src="${this.src(who, mood)}" alt="" width="320" height="320" decoding="async">`; },
    has(who) { return !!WHO[who]; }
  };
})();
