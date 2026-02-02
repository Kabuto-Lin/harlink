後端 API 規格書 (YMA002 - 感測資料 SPC 戰情室)
文件日期： 2025/12/12 對應控制器： YMA002Controller.cs API路徑前綴： /api/YMA002

1. 初始化下拉選單 (OpData)
取得畫面所需的搜尋條件下拉選單資料。

URL: /OpData

Method: GET

輸入參數 (Query String):

userId: 使用者ID (選填)

CMP: 公司別 (選填，若無則抓 Token 內公司)

回傳資料 (Dictionary):
Key,內容說明,資料來源 Table,備註
yma_farm,農場清單,AGBFARM,依 BF_CMP 篩選
yma_crop,作物清單,AGBCROP,依 BC_CMP 篩選 (Distinct)
yma_month,月份清單,SYSCOMMI,COMM_NO = 'MONTH' (已修正 SQL 空白問題)
yma_sensorkind,感測器類型,YMASENSORSPCSETD,從 SPC 設定檔抓取有設定的類型
yma_viewtype,檢視模式,(固定值),"farm (農場檢視), greenhouse (溫室檢視)"
yma_greenhouse,溫室清單,AGSGRHLANDSET,用於溫室檢視模式

2. 查詢 SPC 圖表資料 (SearchSpcData)
根據檢視模式，回傳對應的 SPC 統計圖表 JSON。

URL: /SearchSpcData

Method: POST

Request Model (SpcSearchModel):

欄位名稱,型態,必填,說明,前端注意事項 ⚠️
view_model,string,是,farm 或 greenhouse,決定後端跑哪一段 SQL
SSS_FARMID,string,是,農場代號,"預設 ""341"""
SSS_YEAR,string,是,"年份 (如 ""2025"")",若為空則預設抓系統年 (DateTime.Now)
SSS_MONTH,string,是,"月份 (如 ""09"")",需補零為兩位數
sensorkind,string,條件,"感測器代號 (如 ""HUMD"")",當 view_model='farm' 時必填
landid,string,條件,溫室代號,當 view_model='greenhouse' 時必填

邏輯重點 (Backend Logic):

日期範圍：依據 SSS_YEAR + SSS_MONTH 計算該月 1 號 00:00 到 月底 23:59:59。

模式 A (溫室檢視)：鎖定單一 landid，回傳該溫室內所有感測器的圖表數據。

模式 B (農場檢視)：鎖定單一 sensorkind，回傳該農場下所有溫室的該感測器數據。

回傳結構 (JSON):
{
  "month": "09",
  "interval": "1 hr",
  "environments": [
    {
      "greenhouse_name": "...",
      "greenhouse_id": "...",
      "metrics": [
        {
          "type": "TEMP", // 感測器類型
          "unit": "C",
          "spc": [ ... ]  // 圖表數據 (time, sensor_value, spc_high, spc_low)
        }
      ]
    }
  ]
}

3. 查詢異常明細 - 農場檢視 (SearchAbnormalData)
點擊圖表旁「異常」按鈕時呼叫，依 感測器類型 (Sensor Type) 分組顯示。

URL: /SearchAbnormalData

Method: POST

Request Model (AbnormalSearchModel):

欄位名稱,型態,說明
SSS_FARMID,string,農場代號
SSS_YEAR,string,年份 (重要！需與圖表查詢一致)
SSS_MONTH,string,月份
greenhouse_ids,List<string>,溫室 ID 列表 (可多選，通常傳入單個)

回傳結構 (JSON):

層級：Type -> Greenhouses -> Dates -> Items

關鍵欄位：err_count (該溫室該感測器的總異常數)
[
  {
    "type": "HUMD",
    "unit": "%",
    "greenhouses": [
      {
        "greenhouse_name": "...",
        "err_count": 5,  // <--- 前端氣泡顯示用
        "dates": [ ... ] // 詳細異常列表
      }
    ]
  }
]

4. 查詢異常明細 - 溫室檢視 (SearchGreenHouseAbnormalData)
點擊圖表旁「異常」按鈕時呼叫，依 溫室 (Greenhouse) 分組顯示。

URL: /SearchGreenHouseAbnormalData

Method: POST

Request Model (GreenhouseAbnormalSearchModel):

欄位名稱,型態,說明
SSS_FARMID,string,農場代號
SSS_YEAR,string,年份 (重要！)
SSS_MONTH,string,月份
greenhouse_id,string,單一溫室 ID

回傳結構 (JSON):

層級：Greenhouse -> Sensor Types -> Dates -> Items

關鍵欄位：count (該感測器在該溫室的總異常數)
[
  {
    "greenhouse_name": "...",
    "sensor_types": [
      {
        "type": "TEMP",
        "count": 2,      // <--- 前端氣泡顯示用
        "dates": [ ... ]
      }
    ]
  }
]