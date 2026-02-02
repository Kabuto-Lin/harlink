//using System;
//using System.Collections;
//using System.Collections.Generic;
//using System.Data;
//using HarLink.App_Libs;
//using HarLink.Services;
//using KSIKernel_Core;
//using KSIKernel_Core.Database;
//using Microsoft.AspNetCore.Http;
//using Microsoft.AspNetCore.Mvc;

//namespace HarLink.Controllers.yma
//{
//    /// <summary>
//    /// 程式名稱: 感測資料SPC戰情室
//    /// 系統代號: YMA002Q
//    /// 作    者:
//    /// 異動記錄:
//    /// Date         PG          Memo
//    /// ----------   ----------  -------------------------
//    /// 2025-XX-XX              初版建立
//    /// </summary>
//    [Route("api/[controller]")]
//    [ApiController]
//    public class YMA002Controller : ControllerBase
//    {
//        private readonly IHttpContextAccessor _httpContextAccessor;
//        private readonly DBController _dbc;

//        public YMA002Controller(IHttpContextAccessor httpContextAccessor)
//        {
//            _httpContextAccessor = httpContextAccessor;
//            _dbc = new DBController();
//        }

//        #region 1. 初始化下拉選單資料  ---------------------------------

//        /// <summary>
//        /// 初始化下拉選單資料
//        /// GET: /api/YMA002/OpData
//        /// </summary>
//        [HttpGet]
//        [Route("OpData")]
//        public IActionResult GetOpData([FromQuery] string userId, [FromQuery] string CMP)
//        {
//            try
//            {
//                // 取得使用者公司別
//                UserInfoData user = UserInfo.getUserInfo(
//                    _httpContextAccessor.HttpContext.Request.Headers.Authorization);

//                if (string.IsNullOrEmpty(CMP))
//                    CMP = user.CMP;

//                var result = new Dictionary<string, object>();

//                // 1. 農場下拉
//                result["yma_farm"] = GetDropdownData(
//                    @"SELECT BF_FARMID AS [KEY],
//                     BF_FARMNAME AS [DESC]
//              FROM AGBFARM
//              WHERE BF_CMP = @CMP
//              ORDER BY BF_FARMID",
//                    new Hashtable
//                    {
//                { "@CMP", new StructureSQLParameter(CMP, SqlDbType.NVarChar) }
//                    });

//                // 2. 作物下拉
//                result["yma_crop"] = GetDropdownData(
//                    @"SELECT DISTINCT 
//                     BC_CROPID   AS [KEY],
//                     BC_CROPNAME AS [DESC]
//              FROM AGBCROP
//              WHERE BC_CMP = @CMP
//              ORDER BY BC_CROPID",
//                    new Hashtable
//                    {
//                { "@CMP", new StructureSQLParameter(CMP, SqlDbType.NVarChar) }
//                    });

//                // 3. 月份下拉
//                result["yma_month"] = GetDropdownData(
//                @"SELECT CODE_NO AS [KEY], 
//                CODE_TXT AS [DESC] 
//                FROM SYSCOMMI 
//                    WHERE COMM_NO='MONTH'",
//                new Hashtable() 
//                );

//                // 4. 感測器類別下拉（依 SPC 設定）
//                result["yma_sensorkind"] = GetDropdownData(
//                    @"SELECT DISTINCT SSSD_SENSORKIND AS [KEY],
//                    SSSD_SENSORKIND AS [DESC]
//              FROM YMASENSORSPCSETD
//              WHERE SSSD_SENSORKIND IS NOT NULL
//              ORDER BY SSSD_SENSORKIND",
//                    new Hashtable());

//                // 5. 檢視模式 (固定值)
//                result["yma_viewtype"] = new List<object>
//        {
//            new { KEY = "farm",       DESC = "農場檢視" },
//            new { KEY = "greenhouse", DESC = "溫室檢視" },
//        };

//                // 6. 溫室下拉
//                result["yma_greenhouse"] = GetDropdownData(
//                    @"SELECT DISTINCT
//                     GSS_LANDID AS [KEY],
//                     ISNULL(LTRIM(RTRIM(GSS_DTSNO)),
//                            '溫室-' + CAST(GSS_LANDID AS VARCHAR(10))) AS [DESC]
//              FROM AGSGRHLANDSET
//              WHERE GSS_CMP = @CMP
//              ORDER BY [KEY]",
//                    new Hashtable
//                    {
//                { "@CMP", new StructureSQLParameter(CMP, SqlDbType.NVarChar) }
//                    });

//                return Ok(result);
//            }
//            catch (Exception ex)
//            {
//                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
//            }
//        }

//        #endregion

//        #region 2. 查詢 SPC 圖表資料  -----------------------------------

//        /// <summary>
//        /// 查詢 SPC 圖表資料
//        /// POST: /api/YMA002/SearchSpcData
//        /// </summary>
//        [HttpPost]
//        [Route("SearchSpcData")]
//        public IActionResult SearchSpcData([FromBody] SpcSearchModel vm)
//        {
//            try
//            {
//                // 檢視模式: farm / greenhouse
//                var viewModel = (vm.view_model ?? "farm").Trim().ToLower();

//                // 取得使用者資訊
//                UserInfoData user = UserInfo.getUserInfo(
//                    _httpContextAccessor.HttpContext.Request.Headers.Authorization);

//                string cmp = string.IsNullOrEmpty(vm.CMP) ? user.CMP : vm.CMP;
//                string farmId = string.IsNullOrEmpty(vm.SSS_FARMID) ? "341" : vm.SSS_FARMID;
//                string month = string.IsNullOrEmpty(vm.SSS_MONTH)
//                                ? DateTime.Now.Month.ToString("D2")
//                                : vm.SSS_MONTH.PadLeft(2, '0');

//                // ✅ 邏輯一致性修正：加入 SSS_YEAR 判斷
//                // 如果前端沒傳年份，才用系統當下年份
//                int year = string.IsNullOrEmpty(vm.SSS_YEAR) ? DateTime.Now.Year : int.Parse(vm.SSS_YEAR);
//                int monthNum = int.Parse(month);

//                DateTime startDate = new DateTime(year, monthNum, 1);
//                DateTime endDate = startDate.AddMonths(1)
//                                              .AddDays(-1)
//                                              .AddHours(23)
//                                              .AddMinutes(59)
//                                              .AddSeconds(59);

//                Hashtable ht = new Hashtable
//                {
//                    { "@gss_cmp",       new StructureSQLParameter(cmp, SqlDbType.NVarChar) },
//                    { "@gss_farmid",    new StructureSQLParameter(farmId, SqlDbType.NVarChar) },
//                    { "@selected_month",new StructureSQLParameter(month, SqlDbType.NVarChar) },
//                    { "@start_date",    new StructureSQLParameter(startDate, SqlDbType.DateTime) },
//                    { "@end_date",      new StructureSQLParameter(endDate, SqlDbType.DateTime) }
//                };

//                string sql;

//                // ===== 溫室檢視 =====
//                if (viewModel == "greenhouse")
//                {
//                    ht.Add("@gss_landid", new StructureSQLParameter(vm.landid ?? "", SqlDbType.NVarChar));

//                    sql = @"
//WITH SPC_All AS (
//    SELECT DISTINCT
//        SSS.SSS_FARMID,
//        SSD.SSSD_SENSORKIND,
//        SSD.SSSD_HOUR,
//        SSD.SSSD_HOURLOW,
//        SSD.SSSD_HOURHIGH
//    FROM YMASENSORSPCSETM SSS
//    INNER JOIN YMASENSORSPCSETD SSD
//        ON SSS.SSS_SPCNO = SSD.SSSD_SPCNO
//       AND SSS.SSS_CMP   = SSD.SSSD_CMP
//    WHERE SSS.SSS_CMP   = @gss_cmp
//      AND SSS.SSS_FARMID = @gss_farmid
//      AND SSS.SSS_MONTH  = @selected_month
//),
//Sensor_1Hour AS (
//    SELECT
//        GSS.GSS_LANDID AS greenhouse_id,
//        ISNULL(LTRIM(RTRIM(GSS.GSS_DTSNO)),
//               '溫室-' + CAST(GSS.GSS_LANDID AS VARCHAR(10))) AS greenhouse_name,
//        KS.KS_SENSORKIND AS type,
//        KS.KS_KSIUNIT    AS unit,
//        DATEADD(HOUR, DATEDIFF(HOUR, 0, SD.SD_DATADATE), 0) AS hour_slot,
//        AVG(SD.SD_SENSORDATA) AS sensor_value,
//        MAX(SD.SD_SENSORDATA) AS high,
//        MIN(SD.SD_SENSORDATA) AS low,
//        AVG(SD.SD_SENSORDATA) AS avg,
//        MAX(CASE
//                WHEN SPC.SSSD_HOURHIGH IS NOT NULL
//                     AND (SD.SD_SENSORDATA > SPC.SSSD_HOURHIGH
//                          OR SD.SD_SENSORDATA < SPC.SSSD_HOURLOW)
//                THEN 1 ELSE 0
//            END) AS is_anomaly
//    FROM AGSSENSORDATA SD WITH (NOLOCK)
//    INNER JOIN AGSGRHLANDSET GSS WITH (NOLOCK)
//        ON SD.SD_DTSNO = GSS.GSS_DTSNO
//    INNER JOIN AGSKSISENSOR KS WITH (NOLOCK)
//        ON SD.SD_SENSORNO = KS.KS_KSISENSORNO
//       AND KS.KS_SENSORKIND IS NOT NULL
//       AND KS.KS_KSIUNIT <> ''
//    LEFT JOIN SPC_All SPC
//        ON KS.KS_SENSORKIND = SPC.SSSD_SENSORKIND
//       AND DATEPART(HOUR, SD.SD_DATADATE) = SPC.SSSD_HOUR
//    WHERE GSS.GSS_CMP    = @gss_cmp
//      AND GSS.GSS_FARMID = @gss_farmid
//      AND GSS.GSS_LANDID = @gss_landid
//      AND SD.SD_DATADATE >= @start_date
//      AND SD.SD_DATADATE <= @end_date
//    GROUP BY
//        GSS.GSS_LANDID,
//        GSS.GSS_DTSNO,
//        KS.KS_SENSORKIND,
//        KS.KS_KSIUNIT,
//        DATEADD(HOUR, DATEDIFF(HOUR, 0, SD.SD_DATADATE), 0)
//),
//Summary_Metrics AS (
//    SELECT
//        greenhouse_id,
//        greenhouse_name,
//        type,
//        unit,
//        MAX(high) AS high,
//        MIN(low)  AS low,
//        AVG(avg)  AS avg,
//        SUM(is_anomaly) AS isanomaly
//    FROM Sensor_1Hour
//    GROUP BY greenhouse_id, greenhouse_name, type, unit
//),
//Hourly_Detail AS (
//    SELECT
//        S.greenhouse_id,
//        S.greenhouse_name,
//        S.type,
//        S.unit,
//        S.hour_slot,
//        S.sensor_value,
//        ISNULL(SPC.SSSD_HOURHIGH, 999)  AS spc_high,
//        ISNULL(SPC.SSSD_HOURLOW,  -999) AS spc_low
//    FROM Sensor_1Hour S
//    LEFT JOIN SPC_All SPC
//        ON S.type = SPC.SSSD_SENSORKIND
//       AND DATEPART(HOUR, S.hour_slot) = SPC.SSSD_HOUR
//),
//Greenhouse_List AS (
//    SELECT DISTINCT greenhouse_id, greenhouse_name
//    FROM Summary_Metrics
//)
//SELECT
//    @selected_month AS month,
//    '1 hr'          AS interval,
//    (
//        SELECT
//            GL.greenhouse_name,
//            GL.greenhouse_id,
//            (
//                SELECT
//                    SM.type,
//                    SM.unit,
//                    ROUND(SM.high, 2) AS high,
//                    ROUND(SM.low,  2) AS low,
//                    ROUND(SM.avg,  3) AS avg,
//                    SM.isanomaly,
//                    (
//                        SELECT
//                            FORMAT(H.hour_slot, 'yyyy/MM/dd HH:mm') AS time,
//                            ROUND(H.sensor_value, 1) AS sensor_value,
//                            H.spc_high,
//                            H.spc_low
//                        FROM Hourly_Detail H
//                        WHERE H.greenhouse_id   = SM.greenhouse_id
//                          AND H.greenhouse_name = SM.greenhouse_name
//                          AND H.type            = SM.type
//                        ORDER BY H.hour_slot
//                        FOR JSON PATH
//                    ) AS spc
//                FROM Summary_Metrics SM
//                WHERE SM.greenhouse_id   = GL.greenhouse_id
//                  AND SM.greenhouse_name = GL.greenhouse_name
//                ORDER BY SM.type
//                FOR JSON PATH
//            ) AS metrics
//        FROM Greenhouse_List GL
//        ORDER BY GL.greenhouse_id, GL.greenhouse_name
//        FOR JSON PATH
//    ) AS environments
//FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
//OPTION (MAXDOP 4, RECOMPILE)";
//                }
//                // ===== 農場檢視 =====
//                else
//                {
//                    ht.Add("@sensorkind", new StructureSQLParameter(vm.sensorkind ?? "", SqlDbType.NVarChar));

//                    sql = @"
//WITH SPC_All AS (
//    SELECT DISTINCT
//        SSS.SSS_FARMID,
//        SSD.SSSD_SENSORKIND,
//        SSD.SSSD_HOUR,
//        SSD.SSSD_HOURLOW,
//        SSD.SSSD_HOURHIGH
//    FROM YMASENSORSPCSETM SSS
//    INNER JOIN YMASENSORSPCSETD SSD
//        ON SSS.SSS_SPCNO = SSD.SSSD_SPCNO
//       AND SSS.SSS_CMP   = SSD.SSSD_CMP
//    WHERE SSS.SSS_CMP    = @gss_cmp
//      AND SSS.SSS_FARMID = @gss_farmid
//      AND SSS.SSS_MONTH  = @selected_month
//      AND SSD.SSSD_SENSORKIND = @sensorkind
//),
//Sensor_1Hour AS (
//    SELECT
//        GSS.GSS_LANDID AS greenhouse_id,
//        ISNULL(LTRIM(RTRIM(GSS.GSS_DTSNO)),
//               '溫室-' + CAST(GSS.GSS_LANDID AS VARCHAR(10))) AS greenhouse_name,
//        KS.KS_SENSORKIND AS type,
//        KS.KS_KSIUNIT    AS unit,
//        DATEADD(HOUR, DATEDIFF(HOUR, 0, SD.SD_DATADATE), 0) AS hour_slot,
//        AVG(SD.SD_SENSORDATA) AS sensor_value,
//        MAX(SD.SD_SENSORDATA) AS high,
//        MIN(SD.SD_SENSORDATA) AS low,
//        AVG(SD.SD_SENSORDATA) AS avg,
//        MAX(CASE
//                WHEN SPC.SSSD_HOURHIGH IS NOT NULL
//                     AND (SD.SD_SENSORDATA > SPC.SSSD_HOURHIGH
//                          OR SD.SD_SENSORDATA < SPC.SSSD_HOURLOW)
//                THEN 1 ELSE 0
//            END) AS is_anomaly
//    FROM AGSSENSORDATA SD WITH (NOLOCK)
//    INNER JOIN AGSGRHLANDSET GSS WITH (NOLOCK)
//        ON SD.SD_DTSNO = GSS.GSS_DTSNO
//    INNER JOIN AGSKSISENSOR KS WITH (NOLOCK)
//        ON SD.SD_SENSORNO = KS.KS_KSISENSORNO
//       AND KS.KS_SENSORKIND = @sensorkind
//       AND KS.KS_KSIUNIT <> ''
//    LEFT JOIN SPC_All SPC
//        ON KS.KS_SENSORKIND = SPC.SSSD_SENSORKIND
//       AND DATEPART(HOUR, SD.SD_DATADATE) = SPC.SSSD_HOUR
//    WHERE GSS.GSS_CMP    = @gss_cmp
//      AND GSS.GSS_FARMID = @gss_farmid
//      AND SD.SD_DATADATE >= @start_date
//      AND SD.SD_DATADATE <= @end_date
//    GROUP BY
//        GSS.GSS_LANDID,
//        GSS.GSS_DTSNO,
//        KS.KS_SENSORKIND,
//        KS.KS_KSIUNIT,
//        DATEADD(HOUR, DATEDIFF(HOUR, 0, SD.SD_DATADATE), 0)
//),
//Summary_Metrics AS (
//    SELECT
//        greenhouse_id,
//        greenhouse_name,
//        type,
//        unit,
//        MAX(high) AS high,
//        MIN(low)  AS low,
//        AVG(avg)  AS avg,
//        SUM(is_anomaly) AS isanomaly
//    FROM Sensor_1Hour
//    GROUP BY greenhouse_id, greenhouse_name, type, unit
//),
//Hourly_Detail AS (
//    SELECT
//        S.greenhouse_id,
//        S.greenhouse_name,
//        S.type,
//        S.unit,
//        S.hour_slot,
//        S.sensor_value,
//        ISNULL(SPC.SSSD_HOURHIGH, 999)  AS spc_high,
//        ISNULL(SPC.SSSD_HOURLOW,  -999) AS spc_low
//    FROM Sensor_1Hour S
//    LEFT JOIN SPC_All SPC
//        ON S.type = SPC.SSSD_SENSORKIND
//       AND DATEPART(HOUR, S.hour_slot) = SPC.SSSD_HOUR
//),
//Greenhouse_List AS (
//    SELECT DISTINCT greenhouse_id, greenhouse_name
//    FROM Summary_Metrics
//)
//SELECT
//    @selected_month AS month,
//    '1 hr'          AS interval,
//    (
//        SELECT
//            GL.greenhouse_name,
//            GL.greenhouse_id,
//            (
//                SELECT
//                    SM.type,
//                    SM.unit,
//                    ROUND(SM.high, 2) AS high,
//                    ROUND(SM.low,  2) AS low,
//                    ROUND(SM.avg,  3) AS avg,
//                    SM.isanomaly,
//                    (
//                        SELECT
//                            FORMAT(H.hour_slot, 'yyyy/MM/dd HH:mm') AS time,
//                            ROUND(H.sensor_value, 1) AS sensor_value,
//                            H.spc_high,
//                            H.spc_low
//                        FROM Hourly_Detail H
//                        WHERE H.greenhouse_id   = SM.greenhouse_id
//                          AND H.greenhouse_name = SM.greenhouse_name
//                          AND H.type            = SM.type
//                        ORDER BY H.hour_slot
//                        FOR JSON PATH
//                    ) AS spc
//                FROM Summary_Metrics SM
//                WHERE SM.greenhouse_id   = GL.greenhouse_id
//                  AND SM.greenhouse_name = GL.greenhouse_name
//                ORDER BY SM.type
//                FOR JSON PATH
//            ) AS metrics
//        FROM Greenhouse_List GL
//        ORDER BY GL.greenhouse_id, GL.greenhouse_name
//        FOR JSON PATH
//    ) AS environments
//FOR JSON PATH, WITHOUT_ARRAY_WRAPPER
//OPTION (MAXDOP 4, RECOMPILE)";
//                }

//                string jsonResult = _dbc.DbExecuteScalar_Str(sql, ht);

//                if (string.IsNullOrEmpty(jsonResult))
//                    jsonResult = "{}";

//                return Content(jsonResult, "application/json");
//            }
//            catch (Exception ex)
//            {
//                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
//            }
//        }

//        #endregion

//        #region 3. 查詢異常明細 (依感測器類型分組) ------------------------

//        /// <summary>
//        /// 查詢異常明細 - 按感測器類型分組 (對應農場檢視)
//        /// POST: /api/YMA002/SearchAbnormalData
//        /// </summary>
//        [HttpPost]
//        [Route("SearchAbnormalData")]
//        public IActionResult SearchAbnormalData([FromBody] AbnormalSearchModel vm)
//        {
//            try
//            {
//                UserInfoData user = UserInfo.getUserInfo(
//                    _httpContextAccessor.HttpContext.Request.Headers.Authorization);

//                string cmp = string.IsNullOrEmpty(vm.CMP) ? user.CMP : vm.CMP;
//                string farmId = string.IsNullOrEmpty(vm.SSS_FARMID) ? "341" : vm.SSS_FARMID;
//                string month = string.IsNullOrEmpty(vm.SSS_MONTH) ? DateTime.Now.Month.ToString("D2") : vm.SSS_MONTH.PadLeft(2, '0');

//                // ✅ 日期邏輯修正：優先使用前端傳入的年份，否則使用系統年
//                int year = string.IsNullOrEmpty(vm.SSS_YEAR) ? DateTime.Now.Year : int.Parse(vm.SSS_YEAR);
//                int monthNum = int.Parse(month);

//                DateTime startDate = new DateTime(year, monthNum, 1);
//                DateTime endDate = startDate.AddMonths(1).AddDays(-1).AddHours(23).AddMinutes(59).AddSeconds(59);

//                // greenhouse_ids 可多選
//                string greenhouseFilter = "";
//                if (vm.greenhouse_ids != null && vm.greenhouse_ids.Count > 0)
//                {
//                    var ids = string.Join("','", vm.greenhouse_ids);
//                    greenhouseFilter = $" AND GSS.GSS_LANDID IN ('{ids}')";
//                }

//                Hashtable ht = new Hashtable
//                {
//                    { "@gss_cmp",        new StructureSQLParameter(cmp, SqlDbType.NVarChar) },
//                    { "@gss_farmid",     new StructureSQLParameter(farmId, SqlDbType.NVarChar) },
//                    { "@selected_month", new StructureSQLParameter(month, SqlDbType.NVarChar) },
//                    { "@start_date",     new StructureSQLParameter(startDate, SqlDbType.DateTime) },
//                    { "@end_date",       new StructureSQLParameter(endDate, SqlDbType.DateTime) }
//                };

//                // ✅ 使用新版 SQL (含 GreenhouseStats 與 err_count)
//                string sql = $@"
//WITH SPC_All AS (
//    SELECT DISTINCT
//        sss.sss_farmid, sssd.sssd_sensorkind, sssd.sssd_hour, sssd.sssd_hourlow, sssd.sssd_hourhigh
//    FROM ymasensorspcsetm sss
//    INNER JOIN ymasensorspcsetd sssd ON sss.sss_spcno = sssd.sssd_spcno AND sss.sss_cmp = sssd.sssd_cmp
//    WHERE sss.sss_cmp = @gss_cmp AND sss.sss_farmid = @gss_farmid AND sss.sss_month = @selected_month
//),
//RawData AS (
//    SELECT
//        gss.gss_landid AS greenhouse_id, sd.sd_dtsno AS greenhouse_name,
//        ks.ks_sensorkind AS type, ks.ks_ksiunit AS unit,
//        sd.sd_datadate, sd.sd_sensordata AS value, spc.sssd_hourhigh, spc.sssd_hourlow
//    FROM agssensordata sd WITH(NOLOCK)
//    INNER JOIN agsgrhlandset gss WITH(NOLOCK) ON sd.sd_dtsno = gss.gss_dtsno
//    INNER JOIN agsksisensor ks WITH(NOLOCK) ON sd.sd_sensorno = ks.ks_ksisensorno
//        AND ks.ks_sensorkind IS NOT NULL AND ks.ks_ksiunit != ''
//    LEFT JOIN SPC_All spc ON ks.ks_sensorkind = spc.sssd_sensorkind AND DATEPART(HOUR, sd.sd_datadate) = spc.sssd_hour
//    WHERE gss.gss_cmp = @gss_cmp 
//      AND gss.gss_farmid = @gss_farmid
//      {greenhouseFilter}  -- 動態過濾溫室
//      AND sd.sd_datadate >= @start_date AND sd.sd_datadate <= @end_date
//),
//AbnormalItems AS (
//    SELECT
//        greenhouse_id, greenhouse_name, type, unit, sd_datadate, value,
//        CASE WHEN value > sssd_hourhigh THEN sssd_hourhigh WHEN value < sssd_hourlow THEN sssd_hourlow END AS limit_val,
//        CASE WHEN value > sssd_hourhigh THEN '超過上限(' + CAST(sssd_hourhigh AS VARCHAR(10)) + ')'
//             WHEN value < sssd_hourlow THEN '超過下限(' + CAST(sssd_hourlow AS VARCHAR(10)) + ')' END AS memo
//    FROM RawData
//    WHERE sssd_hourhigh IS NOT NULL AND (value > sssd_hourhigh OR value < sssd_hourlow)
//),
//DailySummary AS (
//    SELECT
//        type, greenhouse_id, greenhouse_name,
//        CONVERT(VARCHAR(10), sd_datadate, 120) AS date, COUNT(*) AS abnormal
//    FROM AbnormalItems
//    GROUP BY type, greenhouse_id, greenhouse_name, CONVERT(VARCHAR(10), sd_datadate, 120)
//),
//GreenhouseStats AS (  -- ✅ 新增：每個 TYPE+綠房 總異常筆數
//    SELECT type, greenhouse_id, greenhouse_name, unit, COUNT(*) AS total_count
//    FROM AbnormalItems
//    GROUP BY type, greenhouse_id, greenhouse_name, unit
//)
//-- ✅ JSON結構：TYPE -> greenhouses(name, id, count, dates)
//SELECT
//    t.type, t.unit,
//    (
//        SELECT
//            g.greenhouse_id, g.greenhouse_name, g.total_count AS err_count,  -- ✅ 新增 err_count
//            (
//                SELECT
//                    ds.date, ds.abnormal,
//                    (
//                        SELECT
//                            CONVERT(VARCHAR(19), ai.sd_datadate, 120) AS time,
//                            ROUND(ai.value, 1) AS value,
//                            ai.limit_val AS limit, ai.memo
//                        FROM AbnormalItems ai
//                        WHERE ai.type = ds.type AND ai.greenhouse_id = ds.greenhouse_id
//                          AND ai.greenhouse_name = ds.greenhouse_name
//                          AND CONVERT(VARCHAR(10), ai.sd_datadate, 120) = ds.date
//                        ORDER BY ai.sd_datadate FOR JSON PATH
//                    ) AS items
//                FROM DailySummary ds
//                WHERE ds.type = t.type AND ds.greenhouse_id = g.greenhouse_id
//                  AND ds.greenhouse_name = g.greenhouse_name
//                ORDER BY ds.date FOR JSON PATH
//            ) AS dates
//        FROM GreenhouseStats g
//        WHERE g.type = t.type
//        ORDER BY g.greenhouse_id FOR JSON PATH
//    ) AS greenhouses
//FROM (SELECT DISTINCT type, unit FROM AbnormalItems) t
//ORDER BY t.type FOR JSON PATH";

//                string jsonResult = _dbc.DbExecuteScalar_Str(sql, ht);

//                if (string.IsNullOrEmpty(jsonResult))
//                    jsonResult = "[]";

//                return Content(jsonResult, "application/json");
//            }
//            catch (Exception ex)
//            {
//                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
//            }
//        }

//        #endregion

//        #region 4. 查詢異常明細 (依單一溫室分組) ------------------------

//        /// <summary>
//        /// 查詢異常明細 - 按溫室分組
//        /// POST: /api/YMA002/SearchGreenHouseAbnormalData
//        /// </summary>
//        [HttpPost]
//        [Route("SearchGreenHouseAbnormalData")]
//        public IActionResult SearchGreenHouseAbnormalData([FromBody] GreenhouseAbnormalSearchModel vm)
//        {
//            try
//            {
//                UserInfoData user = UserInfo.getUserInfo(
//                    _httpContextAccessor.HttpContext.Request.Headers.Authorization);

//                string cmp = string.IsNullOrEmpty(vm.CMP) ? user.CMP : vm.CMP;
//                string farmId = string.IsNullOrEmpty(vm.SSS_FARMID) ? "341" : vm.SSS_FARMID;
//                string month = string.IsNullOrEmpty(vm.SSS_MONTH) ? DateTime.Now.Month.ToString("D2") : vm.SSS_MONTH.PadLeft(2, '0');
//                string greenhouseId = vm.greenhouse_id ?? "";

//                // ✅ 日期邏輯修正
//                int year = string.IsNullOrEmpty(vm.SSS_YEAR) ? DateTime.Now.Year : int.Parse(vm.SSS_YEAR);
//                int monthNum = int.Parse(month);

//                DateTime startDate = new DateTime(year, monthNum, 1);
//                DateTime endDate = startDate.AddMonths(1).AddDays(-1).AddHours(23).AddMinutes(59).AddSeconds(59);

//                Hashtable ht = new Hashtable
//                {
//                    { "@gss_cmp",        new StructureSQLParameter(cmp, SqlDbType.NVarChar) },
//                    { "@gss_farmid",     new StructureSQLParameter(farmId, SqlDbType.NVarChar) },
//                    { "@selected_month", new StructureSQLParameter(month, SqlDbType.NVarChar) },
//                    { "@start_date",     new StructureSQLParameter(startDate, SqlDbType.DateTime) },
//                    { "@end_date",       new StructureSQLParameter(endDate, SqlDbType.DateTime) },
//                    { "@greenhouse_id",  new StructureSQLParameter(greenhouseId, SqlDbType.NVarChar) }
//                };

//                // ✅ 使用新版 SQL (含 SensorTypeStats 與 total_count)
//                string sql = @"
//WITH SPC_All AS (
//    SELECT DISTINCT
//        sss.sss_farmid, sssd.sssd_sensorkind, sssd.sssd_hour, sssd.sssd_hourlow, sssd.sssd_hourhigh
//    FROM ymasensorspcsetm sss
//    INNER JOIN ymasensorspcsetd sssd ON sss.sss_spcno = sssd.sssd_spcno AND sss.sss_cmp = sssd.sssd_cmp
//    WHERE sss.sss_cmp = @gss_cmp AND sss.sss_farmid = @gss_farmid AND sss.sss_month = @selected_month
//),
//RawData AS (
//    SELECT
//        gss.gss_landid AS greenhouse_id, sd.sd_dtsno AS greenhouse_name,
//        ks.ks_sensorkind AS type, ks.ks_ksiunit AS unit,
//        sd.sd_datadate, sd.sd_sensordata AS value, spc.sssd_hourhigh, spc.sssd_hourlow
//    FROM agssensordata sd WITH(NOLOCK)
//    INNER JOIN agsgrhlandset gss WITH(NOLOCK) ON sd.sd_dtsno = gss.gss_dtsno
//    INNER JOIN agsksisensor ks WITH(NOLOCK) ON sd.sd_sensorno = ks.ks_ksisensorno
//        AND ks.ks_sensorkind IS NOT NULL AND ks.ks_ksiunit != ''
//    LEFT JOIN SPC_All spc ON ks.ks_sensorkind = spc.sssd_sensorkind AND DATEPART(HOUR, sd.sd_datadate) = spc.sssd_hour
//    WHERE gss.gss_cmp = @gss_cmp 
//      AND gss.gss_farmid = @gss_farmid
//      AND gss.gss_landid = @greenhouse_id
//      AND sd.sd_datadate >= @start_date AND sd.sd_datadate <= @end_date
//),
//AbnormalItems AS (
//    SELECT
//        greenhouse_id, greenhouse_name, type, unit, sd_datadate, value,
//        CASE WHEN value > sssd_hourhigh THEN sssd_hourhigh WHEN value < sssd_hourlow THEN sssd_hourlow END AS limit_val,
//        CASE WHEN value > sssd_hourhigh THEN '超過上限(' + CAST(sssd_hourhigh AS VARCHAR(10)) + ')'
//             WHEN value < sssd_hourlow THEN '超過下限(' + CAST(sssd_hourlow AS VARCHAR(10)) + ')' END AS memo
//    FROM RawData
//    WHERE sssd_hourhigh IS NOT NULL AND (value > sssd_hourhigh OR value < sssd_hourlow)
//),
//DailySummary AS (
//    SELECT
//        greenhouse_id, greenhouse_name, type,
//        CONVERT(VARCHAR(10), sd_datadate, 120) AS date, COUNT(*) AS abnormal
//    FROM AbnormalItems
//    GROUP BY greenhouse_id, greenhouse_name, type, CONVERT(VARCHAR(10), sd_datadate, 120)
//),
//SensorTypeStats AS (  -- ✅ 新增：每個 sensor type 總異常筆數
//    SELECT greenhouse_id, greenhouse_name, type, unit, COUNT(*) AS total_count
//    FROM AbnormalItems
//    GROUP BY greenhouse_id, greenhouse_name, type, unit
//)
//-- ✅ JSON結構：綠房 -> sensor_types(type, unit, count, dates)
//SELECT
//    g.greenhouse_name, g.greenhouse_id,
//    (
//        SELECT
//            st.type, st.unit, st.total_count AS count,  -- ✅ 新增 count
//            (
//                SELECT
//                    ds.date, ds.abnormal,
//                    (
//                        SELECT
//                            CONVERT(VARCHAR(19), ai.sd_datadate, 120) AS time,
//                            ROUND(ai.value, 1) AS value,
//                            ai.limit_val AS limit, ai.memo
//                        FROM AbnormalItems ai
//                        WHERE ai.greenhouse_id = ds.greenhouse_id AND ai.greenhouse_name = ds.greenhouse_name
//                          AND ai.type = ds.type AND CONVERT(VARCHAR(10), ai.sd_datadate, 120) = ds.date
//                        ORDER BY ai.sd_datadate FOR JSON PATH
//                    ) AS items
//                FROM DailySummary ds
//                WHERE ds.greenhouse_id = g.greenhouse_id AND ds.greenhouse_name = g.greenhouse_name
//                  AND ds.type = st.type
//                ORDER BY ds.date FOR JSON PATH
//            ) AS dates
//        FROM SensorTypeStats st
//        WHERE st.greenhouse_id = g.greenhouse_id AND st.greenhouse_name = g.greenhouse_name
//        ORDER BY st.type FOR JSON PATH
//    ) AS sensor_types
//FROM (SELECT DISTINCT greenhouse_id, greenhouse_name FROM AbnormalItems) g
//ORDER BY g.greenhouse_id FOR JSON PATH";

//                string jsonResult = _dbc.DbExecuteScalar_Str(sql, ht);

//                if (string.IsNullOrEmpty(jsonResult))
//                    jsonResult = "[]";

//                return Content(jsonResult, "application/json");
//            }
//            catch (Exception ex)
//            {
//                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
//            }
//        }

//        #endregion

//        #region 5. 共用工具 & Request Model ------------------------------

//        private List<Dictionary<string, object>> GetDropdownData(string sql, Hashtable parameters)
//        {
//            var result = new List<Dictionary<string, object>>();
//            DataTable dt = _dbc.FillDataTable(sql, parameters);

//            foreach (DataRow row in dt.Rows)
//            {
//                var dict = new Dictionary<string, object>();
//                foreach (DataColumn col in dt.Columns)
//                {
//                    dict[col.ColumnName] = row[col];
//                }
//                result.Add(dict);
//            }

//            return result;
//        }

//        public class SpcSearchModel
//        {
//            public string userId { get; set; }
//            public string CMP { get; set; }
//            public string view_model { get; set; } // farm / greenhouse
//            public string SSS_FARMID { get; set; }
//            public string SSS_CROPID { get; set; }
//            public string SSS_YEAR { get; set; }
//            public string SSS_MONTH { get; set; }
//            public string sensorkind { get; set; } // 農場檢視用
//            public string landid { get; set; } // 溫室檢視用(GSS_LANDID)
//        }

//        public class AbnormalSearchModel
//        {
//            public string userId { get; set; }
//            public string CMP { get; set; }
//            public string SSS_FARMID { get; set; }
//            public string SSS_YEAR { get; set; }
//            public string SSS_MONTH { get; set; }
//            public List<string> greenhouse_ids { get; set; }
//        }

//        public class GreenhouseAbnormalSearchModel
//        {
//            public string userId { get; set; }
//            public string CMP { get; set; }
//            public string SSS_FARMID { get; set; }
//            public string SSS_YEAR { get; set; }
//            public string SSS_MONTH { get; set; }
//            public string greenhouse_id { get; set; }
//        }

//        #endregion
//    }
//}
