# 資安新手村 SecNovice

專為零基礎與 IT 初學者設計的資安學習網站：每一關先看漫畫、再互動上課、最後測驗過關。
跟著山貓烘焙的新人小安，從「網址輸入後發生了什麼事」一路學到 SOC、封包分析、管理法規與身分存取。

- 8 條路線、32 關，附名詞辭典、模擬考（含 iPAS 初級風格練習題，非官方試題）與靶場導引
- 純前端（HTML／CSS／JavaScript），不需要建置工具；學習進度只存在瀏覽器的 localStorage

## 在本機執行

需要透過網址開啟（不支援直接雙擊 `index.html`）：

```bash
python -m http.server 8000
```

然後打開 <http://localhost:8000/>。

## 文件

- `PRODUCT.md`：產品定位、內容範圍
- `DESIGN.md`：設計系統（顏色、字體、元件、規則）；`.impeccable/design.json` 是同一份設計系統的資料檔
- `EXTENDING.md`：新增關卡、題型、頁面的寫法

故事中的公司、人物與網域皆為虛構。
