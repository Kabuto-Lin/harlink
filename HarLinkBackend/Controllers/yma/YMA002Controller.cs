using System;
using System.Collections;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using HarLink.App_Libs;
using HarLink.Services;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace HarLink.Controllers.yma
{
    /// <summary>
    /// 程式名稱: 感測資料SPC戰情室
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class YMA002Controller : ControllerBase
    {
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly DBController _dbc;

        public YMA002Controller(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
            _dbc = new DBController();
        }

        #region 1. 初始化下拉選單資料

        [HttpGet]
        [Route("OpData")]
        public IActionResult GetOpData([FromQuery] string CMP)
        {
            try
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                string targetCmp = string.IsNullOrEmpty(CMP) ? user.CMP : CMP;

                string farmId = "341"; // 目前開發階段先寫死

                var result = new Dictionary<string, object>();

                // 1. 農場 
                result["yma_farm"] = GetDropdownData(
                    @"SELECT 
                    BF_FARMID AS [KEY], 
                    BF_FARMNAME AS [DESC]
                    FROM AGBFARM 
                    WHERE BF_CMP = @CMP 
                    ORDER BY BF_FARMID",
                    new Hashtable { { "@CMP", new StructureSQLParameter(targetCmp, SqlDbType.NVarChar) } });
                // 2. 作物
                result["yma_crop"] = GetDropdownData(
                    @"SELECT DISTINCT BC_CROPID AS [KEY], BC_CROPNAME AS [DESC] 
                      FROM AGBCROP WHERE BC_CMP=@CMP ORDER BY BC_CROPID",
                    new Hashtable { { "@CMP", new StructureSQLParameter(targetCmp, SqlDbType.NVarChar) } });

                // 3. 月份
                result["yma_month"] = GetDropdownData(
                    @"SELECT CODE_NO AS [KEY], CODE_TXT AS [DESC] FROM SYSCOMMI WHERE COMM_NO='MONTH' ORDER BY CODE_NO",
                    new Hashtable());

                // 4. 感測器類型
                result["yma_sensorkind"] = GetDropdownData(
    @"SELECT DISTINCT 
    A.SSSD_SENSORKIND AS [KEY],
    B.KS_KSISENSORNAME AS [DESC],
    B.KS_KSISENSORNO  -- ★★★ 關鍵修正：把排序用的欄位加到這裡 ★★★
    FROM YMASENSORSPCSETD A
    JOIN AGSGRHLANDSET C ON A.SSSD_CMP=C.GSS_CMP AND C.GSS_FARMID='341'
    JOIN AGSGRHSENSORSET D ON D.SG_DTSNO=C.GSS_DTSNO
    JOIN AGSKSISENSOR B ON A.SSSD_SENSORKIND=B.KS_SENSORKIND AND D.SG_SENSORNO=B.KS_KSISENSORNO
    WHERE A.SSSD_SENSORKIND IS NOT NULL
    ORDER BY B.KS_KSISENSORNO", 
    new Hashtable()
);

                // 5. 檢視模式
                result["yma_viewtype"] = new List<object>
                {
                    new { KEY = "farm", DESC = "農場檢視" },
                    new { KEY = "greenhouse", DESC = "溫室檢視" }
                };

                // 6. 溫室 
                // ★關鍵修正：KEY 改用 GSS_LANDID (1572)，因為規格書 SQL 是用這個欄位查詢
                // DESC 顯示 DTSNO (A1-2) 供使用者辨識
                result["yma_greenhouse"] = GetDropdownData(
                    @"SELECT DISTINCT 
                        GSS_LANDID AS [KEY], 
                        ISNULL(LTRIM(RTRIM(GSS_DTSNO)), '溫室-'+CAST(GSS_LANDID AS VARCHAR(10))) AS [DESC]
                      FROM AGSGRHLANDSET WHERE GSS_CMP=@CMP ORDER BY [DESC]",
                    new Hashtable { { "@CMP", new StructureSQLParameter(targetCmp, SqlDbType.NVarChar) } });

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
        #endregion

        #region 2. 查詢 SPC 資料

        [HttpPost]
        [Route("SearchSpcData")]
        public IActionResult SearchSpcData([FromBody] SpcSearchModel vm)
        {
            try
            {
                // 1. 參數準備 (保持不變)
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                string cmp = string.IsNullOrEmpty(vm.CMP) ? user.CMP : vm.CMP;
                string farmId = string.IsNullOrEmpty(vm.SSS_FARMID) ? "341" : vm.SSS_FARMID;
                string viewType = (vm.view_model ?? "farm").Trim().ToLower();

                int year = string.IsNullOrEmpty(vm.SSS_YEAR) ? DateTime.Now.Year : int.Parse(vm.SSS_YEAR);
                string monthStr = string.IsNullOrEmpty(vm.SSS_MONTH) ? DateTime.Now.Month.ToString("D2") : vm.SSS_MONTH.PadLeft(2, '0');
                DateTime startDate = new DateTime(year, int.Parse(monthStr), 1);
                DateTime endDate = startDate.AddMonths(1).AddSeconds(-1);
                string targetSensor = (viewType == "farm" && !string.IsNullOrEmpty(vm.sensorkind))
                      ? vm.sensorkind
                      : "";
                Hashtable ht = new Hashtable
        {
            { "@gss_cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar) },
            { "@gss_farmid", new StructureSQLParameter(farmId, SqlDbType.NVarChar) },
            { "@selected_month", new StructureSQLParameter(monthStr, SqlDbType.NVarChar) },
            { "@start_date", new StructureSQLParameter(startDate, SqlDbType.DateTime) },
            { "@end_date", new StructureSQLParameter(endDate, SqlDbType.DateTime) },
            { "@sensorkind", new StructureSQLParameter(targetSensor, SqlDbType.NVarChar) }
        };

                string sql = "";

                // 2. SQL 組合 (保持不變)
                if (viewType == "greenhouse")
                {
                    ht.Add("@gss_landid", new StructureSQLParameter(vm.landid ?? "", SqlDbType.NVarChar));
                    // ... (原本的溫室 SQL) ...
                    sql = @"
                WITH SPC_All AS (
                SELECT DISTINCT sss.sss_farmid, sssd.sssd_sensorkind, sssd.sssd_hour, sssd.sssd_hourlow, sssd.sssd_hourhigh
                FROM ymasensorspcsetm sss
                INNER JOIN ymasensorspcsetd sssd ON sss.sss_spcno = sssd.sssd_spcno AND sss.sss_cmp = sssd.sssd_cmp
                 AND (@sensorkind IS NULL OR @sensorkind='' OR sssd.sssd_sensorkind=@sensorkind)
                WHERE sss.sss_cmp = @gss_cmp AND sss.sss_farmid = @gss_farmid AND sss.sss_month = @selected_month
                ),
                Sensor_1Hour AS (
                    SELECT
                        gss.gss_landid AS greenhouse_id,
                        ISNULL(LTRIM(RTRIM(gss.gss_dtsno)), '溫室-' + CAST(gss.gss_landid AS VARCHAR(20))) AS greenhouse_name,
                        ks.ks_sensorkind AS type, ks.ks_ksiunit AS unit,
                        DATEADD(HOUR, DATEDIFF(HOUR, 0, sd.sd_datadate), 0) AS hour_slot,
                        AVG(sd.sd_sensordata) AS sensor_value,
                        MAX(sd.sd_sensordata) AS high, MIN(sd.sd_sensordata) AS low, AVG(sd.sd_sensordata) AS avg,
                        MAX(CASE WHEN spc.sssd_hourhigh IS NOT NULL AND (sd.sd_sensordata > spc.sssd_hourhigh OR sd.sd_sensordata < spc.sssd_hourlow) THEN 1 ELSE 0 END) AS is_anomaly
                    FROM agssensordata sd WITH (NOLOCK)
                    INNER JOIN agsgrhlandset gss WITH (NOLOCK) ON sd.sd_dtsno = gss.gss_dtsno
                    INNER JOIN agsksisensor ks WITH (NOLOCK) ON sd.sd_sensorno = ks.ks_ksisensorno AND ks.ks_sensorkind IS NOT NULL AND ks.ks_ksiunit != ''
                    LEFT JOIN SPC_All spc ON ks.ks_sensorkind = spc.sssd_sensorkind AND DATEPART(HOUR, sd.sd_datadate) = spc.sssd_hour
                    WHERE gss.gss_cmp = @gss_cmp 
                      AND gss.gss_farmid = @gss_farmid
                      AND gss.gss_landid = @gss_landid 
                      AND sd.sd_datadate >= @start_date AND sd.sd_datadate <= @end_date
                    GROUP BY gss.gss_landid, gss.gss_dtsno, ks.ks_sensorkind, ks.ks_ksiunit, DATEADD(HOUR, DATEDIFF(HOUR, 0, sd.sd_datadate), 0)
                ),
                Summary_Metrics AS (
                    SELECT greenhouse_id, greenhouse_name, type, unit, MAX(high) AS high, MIN(low) AS low, AVG(avg) AS avg, SUM(is_anomaly) AS isanomaly
                    FROM Sensor_1Hour GROUP BY greenhouse_id, greenhouse_name, type, unit
                ),
                Hourly_Detail AS (
                    SELECT s.greenhouse_id, s.greenhouse_name, s.type, s.unit, s.hour_slot, s.sensor_value, ISNULL(spc.sssd_hourhigh, 999) AS spc_high, ISNULL(spc.sssd_hourlow, -999) AS spc_low
                    FROM Sensor_1Hour s LEFT JOIN SPC_All spc ON s.type = spc.sssd_sensorkind AND DATEPART(HOUR, s.hour_slot) = spc.sssd_hour
                ),
                Greenhouse_List AS ( SELECT DISTINCT greenhouse_id, greenhouse_name FROM Summary_Metrics )
                SELECT @selected_month AS month, '1 hr' AS interval, (
                    SELECT gl.greenhouse_name, gl.greenhouse_id, (
                        SELECT sm.type, sm.unit, ROUND(sm.high, 2) AS high, ROUND(sm.low, 2) AS low, ROUND(sm.avg, 3) AS avg, sm.isanomaly, (
                            SELECT FORMAT(h.hour_slot, 'yyyy/MM/dd HH:mm') AS time, ROUND(h.sensor_value, 1) AS sensor_value, h.spc_high AS spc_high, h.spc_low AS spc_low
                            FROM Hourly_Detail h WHERE h.greenhouse_id = sm.greenhouse_id AND h.greenhouse_name = sm.greenhouse_name AND h.type = sm.type ORDER BY h.hour_slot FOR JSON PATH
                        ) AS spc
                        FROM Summary_Metrics sm WHERE sm.greenhouse_id = gl.greenhouse_id AND sm.greenhouse_name = gl.greenhouse_name ORDER BY sm.type FOR JSON PATH
                    ) AS metrics FROM Greenhouse_List gl ORDER BY gl.greenhouse_id, gl.greenhouse_name FOR JSON PATH
                ) AS environments FOR JSON PATH, WITHOUT_ARRAY_WRAPPER OPTION (MAXDOP 4, RECOMPILE);";
                }
                else
                {
                    //string sensorKind = string.IsNullOrEmpty(vm.sensorkind) ? "TEMP" : vm.sensorkind;
                    //ht.Add("@sensorkind", new StructureSQLParameter(sensorKind, SqlDbType.NVarChar));
                    // ... (原本的農場 SQL) ...
                    sql = @"
                WITH SPC_All AS (
                    SELECT DISTINCT sss.sss_farmid, sssd.sssd_sensorkind, sssd.sssd_hour, sssd.sssd_hourlow, sssd.sssd_hourhigh
                    FROM ymasensorspcsetm sss
                    INNER JOIN ymasensorspcsetd sssd ON sss.sss_spcno = sssd.sssd_spcno AND sss.sss_cmp = sssd.sssd_cmp
                    WHERE sss.sss_cmp = @gss_cmp AND sss.sss_farmid = @gss_farmid AND sss.sss_month = @selected_month AND sssd.sssd_sensorkind = @sensorkind
                ),
                Sensor_1Hour AS (
                    SELECT
                        gss.gss_landid AS greenhouse_id,
                        ISNULL(LTRIM(RTRIM(gss.gss_dtsno)), '溫室-' + CAST(gss.gss_landid AS VARCHAR(20))) AS greenhouse_name,
                        ks.ks_sensorkind AS type, ks.ks_ksiunit AS unit,
                        DATEADD(HOUR, DATEDIFF(HOUR, 0, sd.sd_datadate), 0) AS hour_slot,
                        AVG(sd.sd_sensordata) AS sensor_value,
                        MAX(sd.sd_sensordata) AS high, MIN(sd.sd_sensordata) AS low, AVG(sd.sd_sensordata) AS avg,
                        MAX(CASE WHEN spc.sssd_hourhigh IS NOT NULL AND (sd.sd_sensordata > spc.sssd_hourhigh OR sd.sd_sensordata < spc.sssd_hourlow) THEN 1 ELSE 0 END) AS is_anomaly
                    FROM agssensordata sd WITH (NOLOCK)
                    INNER JOIN agsgrhlandset gss WITH (NOLOCK) ON sd.sd_dtsno = gss.gss_dtsno
                    INNER JOIN agsksisensor ks WITH (NOLOCK) ON sd.sd_sensorno = ks.ks_ksisensorno AND ks.ks_sensorkind = @sensorkind AND ks.ks_ksiunit != ''
                    LEFT JOIN SPC_All spc ON ks.ks_sensorkind = spc.sssd_sensorkind AND DATEPART(HOUR, sd.sd_datadate) = spc.sssd_hour
                    WHERE gss.gss_cmp = @gss_cmp AND gss.gss_farmid = @gss_farmid AND sd.sd_datadate >= @start_date AND sd.sd_datadate <= @end_date
                    GROUP BY gss.gss_landid, gss.gss_dtsno, ks.ks_sensorkind, ks.ks_ksiunit, DATEADD(HOUR, DATEDIFF(HOUR, 0, sd.sd_datadate), 0)
                ),
                Summary_Metrics AS (
                    SELECT greenhouse_id, greenhouse_name, type, unit, MAX(high) AS high, MIN(low) AS low, AVG(avg) AS avg, SUM(is_anomaly) AS isanomaly
                    FROM Sensor_1Hour GROUP BY greenhouse_id, greenhouse_name, type, unit
                ),
                Hourly_Detail AS (
                    SELECT s.greenhouse_id, s.greenhouse_name, s.type, s.unit, s.hour_slot, s.sensor_value, ISNULL(spc.sssd_hourhigh, 999) AS spc_high, ISNULL(spc.sssd_hourlow, -999) AS spc_low
                    FROM Sensor_1Hour s LEFT JOIN SPC_All spc ON s.type = spc.sssd_sensorkind AND DATEPART(HOUR, s.hour_slot) = spc.sssd_hour
                ),
                Greenhouse_List AS ( SELECT DISTINCT greenhouse_id, greenhouse_name FROM Summary_Metrics )
                SELECT @selected_month AS month, '1 hr' AS interval, (
                    SELECT gl.greenhouse_name, gl.greenhouse_id, (
                        SELECT sm.type, sm.unit, ROUND(sm.high, 2) AS high, ROUND(sm.low, 2) AS low, ROUND(sm.avg, 3) AS avg, sm.isanomaly, (
                            SELECT FORMAT(h.hour_slot, 'yyyy/MM/dd HH:mm') AS time, ROUND(h.sensor_value, 1) AS sensor_value, h.spc_high AS spc_high, h.spc_low AS spc_low
                            FROM Hourly_Detail h WHERE h.greenhouse_id = sm.greenhouse_id AND h.greenhouse_name = sm.greenhouse_name AND h.type = sm.type ORDER BY h.hour_slot FOR JSON PATH
                        ) AS spc
                        FROM Summary_Metrics sm WHERE sm.greenhouse_id = gl.greenhouse_id AND sm.greenhouse_name = gl.greenhouse_name ORDER BY sm.type FOR JSON PATH
                    ) AS metrics FROM Greenhouse_List gl ORDER BY gl.greenhouse_id, gl.greenhouse_name FOR JSON PATH
                ) AS environments FOR JSON PATH, WITHOUT_ARRAY_WRAPPER OPTION (MAXDOP 4, RECOMPILE);";
                }



                System.Text.StringBuilder sb = new System.Text.StringBuilder();

                // 使用 FillDataTable 抓取所有被切斷的 JSON 片段
                DataTable dt = _dbc.FillDataTable(sql, ht);

                if (dt != null && dt.Rows.Count > 0)
                {
                    foreach (DataRow row in dt.Rows)
                    {
                        // 把每一列 (Row) 的 JSON 片段接起來
                        sb.Append(row[0].ToString());
                    }
                }

                string jsonResult = sb.ToString();

                if (string.IsNullOrEmpty(jsonResult)) jsonResult = "[]";
                return Content(jsonResult, "application/json");
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
        #endregion

        #region 3. 查詢異常明細 (單一溫室)

        [HttpPost]
        [Route("SearchGreenHouseAbnormalData")]
        public IActionResult SearchGreenHouseAbnormalData([FromBody] GreenhouseAbnormalSearchModel vm)
        {
            try
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                string cmp = string.IsNullOrEmpty(vm.CMP) ? user.CMP : vm.CMP;
                string farmId = string.IsNullOrEmpty(vm.SSS_FARMID) ? "341" : vm.SSS_FARMID;
                string month = string.IsNullOrEmpty(vm.SSS_MONTH) ? DateTime.Now.Month.ToString("D2") : vm.SSS_MONTH.PadLeft(2, '0');
                // ★修正：這裡接收的是 landid (e.g. 1572)
                string greenhouseId = vm.greenhouse_id ?? "";

                int year = string.IsNullOrEmpty(vm.SSS_YEAR) ? DateTime.Now.Year : int.Parse(vm.SSS_YEAR);
                DateTime startDate = new DateTime(year, int.Parse(month), 1);
                DateTime endDate = startDate.AddMonths(1).AddSeconds(-1);

                Hashtable ht = new Hashtable
                {
                    { "@gss_cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar) },
                    { "@gss_farmid", new StructureSQLParameter(farmId, SqlDbType.NVarChar) },
                    { "@selected_month", new StructureSQLParameter(month, SqlDbType.NVarChar) },
                    { "@start_date", new StructureSQLParameter(startDate, SqlDbType.DateTime) },
                    { "@end_date", new StructureSQLParameter(endDate, SqlDbType.DateTime) },
                    { "@greenhouse_id", new StructureSQLParameter(greenhouseId, SqlDbType.NVarChar) },
                    { "@sensorkind", new StructureSQLParameter("", SqlDbType.NVarChar) }
                };

                // ★關鍵：SQL WHERE 條件使用 gss.gss_landid = @greenhouse_id
                string sql = @"
                    WITH SPC_All AS (
    SELECT DISTINCT sss.sss_farmid, sssd.sssd_sensorkind, sssd.sssd_hour, sssd.sssd_hourlow, sssd.sssd_hourhigh
    FROM ymasensorspcsetm sss
    INNER JOIN ymasensorspcsetd sssd ON sss.sss_spcno = sssd.sssd_spcno AND sss.sss_cmp = sssd.sssd_cmp

    AND (@sensorkind IS NULL OR @sensorkind='' OR sssd.sssd_sensorkind=@sensorkind)
    WHERE sss.sss_cmp = @gss_cmp AND sss.sss_farmid = @gss_farmid AND sss.sss_month = @selected_month
),
                    RawData AS (
                        SELECT gss.gss_landid greenhouse_id, sd.sd_dtsno greenhouse_name,
                        ks.ks_sensorkind type, ks.ks_ksiunit unit,
                        sd.sd_datadate, sd.sd_sensordata value, spc.sssd_hourhigh, spc.sssd_hourlow
                        FROM agssensordata sd WITH(NOLOCK)
                        INNER JOIN agsgrhlandset gss WITH(NOLOCK) ON sd.sd_dtsno=gss.gss_dtsno
                        INNER JOIN agsksisensor ks WITH(NOLOCK) ON sd.sd_sensorno=ks.ks_ksisensorno AND ks.ks_sensorkind IS NOT NULL AND ks.ks_ksiunit!=''
                        LEFT JOIN SPC_All spc ON ks.ks_sensorkind=spc.sssd_sensorkind AND DATEPART(HOUR, sd.sd_datadate)=spc.sssd_hour
                        WHERE gss.gss_cmp=@gss_cmp AND gss.gss_farmid=@gss_farmid 
                        AND gss.gss_landid = @greenhouse_id  -- ★使用 LANDID
                        AND sd.sd_datadate>=@start_date AND sd.sd_datadate<=@end_date
                    ),
                    AbnormalItems AS (
                        SELECT greenhouse_id, greenhouse_name, type, unit, sd_datadate, value,
                        CASE WHEN value>sssd_hourhigh THEN sssd_hourhigh WHEN value<sssd_hourlow THEN sssd_hourlow END limit_val,
                        CASE WHEN value>sssd_hourhigh THEN '超過上限('+CAST(sssd_hourhigh AS VARCHAR(10))+')'
                        WHEN value<sssd_hourlow THEN '超過下限('+CAST(sssd_hourlow AS VARCHAR(10))+')' END memo
                        FROM RawData WHERE sssd_hourhigh IS NOT NULL AND (value>sssd_hourhigh OR value<sssd_hourlow)
                    ),
                    DailySummary AS (
                        SELECT greenhouse_id, greenhouse_name, type, CONVERT(VARCHAR(10), sd_datadate, 120) date, COUNT(*) abnormal
                        FROM AbnormalItems GROUP BY greenhouse_id, greenhouse_name, type, CONVERT(VARCHAR(10), sd_datadate, 120)
                    ),
                    SensorTypeStats AS (
                        SELECT greenhouse_id, greenhouse_name, type, unit, COUNT(*) total_count
                        FROM AbnormalItems GROUP BY greenhouse_id, greenhouse_name, type, unit
                    )
                    SELECT g.greenhouse_name, g.greenhouse_id,
                    (SELECT st.type, st.unit, st.total_count count,
                    (SELECT ds.date, ds.abnormal,
                    (SELECT CONVERT(VARCHAR(19), ai.sd_datadate, 120) time, ROUND(ai.value, 1) value,
                    ai.limit_val limit, ai.memo
                    FROM AbnormalItems ai
                    WHERE ai.greenhouse_id=ds.greenhouse_id AND ai.greenhouse_name=ds.greenhouse_name
                    AND ai.type=ds.type AND CONVERT(VARCHAR(10), ai.sd_datadate, 120)=ds.date
                    ORDER BY ai.sd_datadate FOR JSON PATH) items
                    FROM DailySummary ds
                    WHERE ds.greenhouse_id=g.greenhouse_id AND ds.greenhouse_name=g.greenhouse_name
                    AND ds.type=st.type ORDER BY ds.date FOR JSON PATH) dates
                    FROM SensorTypeStats st
                    WHERE st.greenhouse_id=g.greenhouse_id AND st.greenhouse_name=g.greenhouse_name
                    ORDER BY st.type FOR JSON PATH) sensor_types
                    FROM (SELECT DISTINCT greenhouse_id, greenhouse_name FROM AbnormalItems) g
                    ORDER BY g.greenhouse_id FOR JSON PATH;";

                System.Text.StringBuilder sb = new System.Text.StringBuilder();
                DataTable dt = _dbc.FillDataTable(sql, ht);

                if (dt != null && dt.Rows.Count > 0)
                {
                    foreach (DataRow row in dt.Rows)
                    {
                        sb.Append(row[0].ToString());
                    }
                }

                string jsonResult = sb.ToString();

                if (string.IsNullOrEmpty(jsonResult)) jsonResult = "[]";
                return Content(jsonResult, "application/json");
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
        #endregion

        #region 4. 查詢異常明細 (農場檢視 - 多溫室)

        [HttpPost]
        [Route("SearchAbnormalData")]
        public IActionResult SearchAbnormalData([FromBody] AbnormalSearchModel vm)
        {
            try
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                string cmp = string.IsNullOrEmpty(vm.CMP) ? user.CMP : vm.CMP;
                string farmId = string.IsNullOrEmpty(vm.SSS_FARMID) ? "341" : vm.SSS_FARMID;
                string month = string.IsNullOrEmpty(vm.SSS_MONTH) ? DateTime.Now.Month.ToString("D2") : vm.SSS_MONTH.PadLeft(2, '0');
                int year = string.IsNullOrEmpty(vm.SSS_YEAR) ? DateTime.Now.Year : int.Parse(vm.SSS_YEAR);
                DateTime startDate = new DateTime(year, int.Parse(month), 1);
                DateTime endDate = startDate.AddMonths(1).AddSeconds(-1);

                // ★處理溫室ID列表 (這些 ID 應該是 1572, 1632 等)
                string greenhouseIdList = "''";
                if (vm.greenhouse_ids != null && vm.greenhouse_ids.Count > 0)
                {
                    greenhouseIdList = string.Join(",", vm.greenhouse_ids.Select(id => $"'{id}'"));
                }

                Hashtable ht = new Hashtable
                {
                    { "@gss_cmp", new StructureSQLParameter(cmp, SqlDbType.NVarChar) },
                    { "@gss_farmid", new StructureSQLParameter(farmId, SqlDbType.NVarChar) },
                    { "@selected_month", new StructureSQLParameter(month, SqlDbType.NVarChar) },
                    { "@start_date", new StructureSQLParameter(startDate, SqlDbType.DateTime) },
                    { "@end_date", new StructureSQLParameter(endDate, SqlDbType.DateTime) },
                    { "@sensorkind", new StructureSQLParameter("", SqlDbType.NVarChar) }
                };

                string sql = $@"
                   WITH SPC_All AS (
    SELECT DISTINCT sss.sss_farmid, sssd.sssd_sensorkind, sssd.sssd_hour, sssd.sssd_hourlow, sssd.sssd_hourhigh
    FROM ymasensorspcsetm sss
    INNER JOIN ymasensorspcsetd sssd ON sss.sss_spcno = sssd.sssd_spcno AND sss.sss_cmp = sssd.sssd_cmp

    AND (@sensorkind IS NULL OR @sensorkind='' OR sssd.sssd_sensorkind=@sensorkind)
    WHERE sss.sss_cmp = @gss_cmp AND sss.sss_farmid = @gss_farmid AND sss.sss_month = @selected_month
),
                    RawData AS (
                        SELECT gss.gss_landid greenhouse_id, sd.sd_dtsno greenhouse_name,
                        ks.ks_sensorkind type, ks.ks_ksiunit unit,
                        sd.sd_datadate, sd.sd_sensordata value, spc.sssd_hourhigh, spc.sssd_hourlow
                        FROM agssensordata sd WITH(NOLOCK)
                        INNER JOIN agsgrhlandset gss WITH(NOLOCK) ON sd.sd_dtsno=gss.gss_dtsno
                        INNER JOIN agsksisensor ks WITH(NOLOCK) ON sd.sd_sensorno=ks.ks_ksisensorno AND ks.ks_sensorkind IS NOT NULL AND ks.ks_ksiunit!=''
                        LEFT JOIN SPC_All spc ON ks.ks_sensorkind=spc.sssd_sensorkind AND DATEPART(HOUR, sd.sd_datadate)=spc.sssd_hour
                        WHERE gss.gss_cmp=@gss_cmp AND gss.gss_farmid=@gss_farmid 
                        AND gss.gss_landid IN ({greenhouseIdList}) -- ★使用 LANDID IN (...)
                        AND sd.sd_datadate>=@start_date AND sd.sd_datadate<=@end_date
                    ),
                    AbnormalItems AS (
                        SELECT greenhouse_id, greenhouse_name, type, unit, sd_datadate, value,
                        CASE WHEN value>sssd_hourhigh THEN sssd_hourhigh WHEN value<sssd_hourlow THEN sssd_hourlow END limit_val,
                        CASE WHEN value>sssd_hourhigh THEN '超過上限('+CAST(sssd_hourhigh AS VARCHAR(10))+')'
                        WHEN value<sssd_hourlow THEN '超過下限('+CAST(sssd_hourlow AS VARCHAR(10))+')' END memo
                        FROM RawData WHERE sssd_hourhigh IS NOT NULL AND (value>sssd_hourhigh OR value<sssd_hourlow)
                    ),
                    DailySummary AS (
                        SELECT type, greenhouse_id, greenhouse_name, CONVERT(VARCHAR(10), sd_datadate, 120) date, COUNT(*) abnormal
                        FROM AbnormalItems GROUP BY type, greenhouse_id, greenhouse_name, CONVERT(VARCHAR(10), sd_datadate, 120)
                    ),
                    GreenhouseStats AS (
                        SELECT type, greenhouse_id, greenhouse_name, unit, COUNT(*) total_count
                        FROM AbnormalItems GROUP BY type, greenhouse_id, greenhouse_name, unit
                    )
                    SELECT t.type, t.unit,
                    (SELECT g.greenhouse_id, g.greenhouse_name, g.total_count err_count,
                    (SELECT ds.date, ds.abnormal,
                    (SELECT CONVERT(VARCHAR(19), ai.sd_datadate, 120) time, ROUND(ai.value, 1) value,
                    ai.limit_val limit, ai.memo
                    FROM AbnormalItems ai
                    WHERE ai.type=ds.type AND ai.greenhouse_id=ds.greenhouse_id
                    AND ai.greenhouse_name=ds.greenhouse_name AND CONVERT(VARCHAR(10), ai.sd_datadate, 120)=ds.date
                    ORDER BY ai.sd_datadate FOR JSON PATH) items
                    FROM DailySummary ds
                    WHERE ds.type=t.type AND ds.greenhouse_id=g.greenhouse_id AND ds.greenhouse_name=g.greenhouse_name
                    ORDER BY ds.date FOR JSON PATH) dates
                    FROM GreenhouseStats g WHERE g.type=t.type ORDER BY g.greenhouse_id FOR JSON PATH) greenhouses
                    FROM (SELECT DISTINCT type, unit FROM AbnormalItems) t
                    ORDER BY t.type FOR JSON PATH;";

                System.Text.StringBuilder sb = new System.Text.StringBuilder();
                DataTable dt = _dbc.FillDataTable(sql, ht);

                if (dt != null && dt.Rows.Count > 0)
                {
                    foreach (DataRow row in dt.Rows)
                    {
                        sb.Append(row[0].ToString());
                    }
                }

                string jsonResult = sb.ToString();

                if (string.IsNullOrEmpty(jsonResult)) jsonResult = "[]";
                return Content(jsonResult, "application/json");
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }
        #endregion

        #region 5. 工具與 Models

        private List<Dictionary<string, object>> GetDropdownData(string sql, Hashtable parameters)
        {
            var result = new List<Dictionary<string, object>>();
            DataTable dt = _dbc.FillDataTable(sql, parameters);
            foreach (DataRow row in dt.Rows)
            {
                var dict = new Dictionary<string, object>();
                foreach (DataColumn col in dt.Columns) dict[col.ColumnName] = row[col];
                result.Add(dict);
            }
            return result;
        }

        public class SpcSearchModel
        {
            public string userId { get; set; }
            public string CMP { get; set; }
            public string view_model { get; set; }
            public string SSS_FARMID { get; set; }
            public string SSS_CROPID { get; set; }
            public string SSS_YEAR { get; set; }
            public string SSS_MONTH { get; set; }
            public string sensorkind { get; set; }
            public string landid { get; set; }
        }

        public class AbnormalSearchModel
        {
            public string userId { get; set; }
            public string CMP { get; set; }
            public string SSS_FARMID { get; set; }
            public string SSS_YEAR { get; set; }
            public string SSS_MONTH { get; set; }
            public List<string> greenhouse_ids { get; set; }
        }

        public class GreenhouseAbnormalSearchModel
        {
            public string userId { get; set; }
            public string CMP { get; set; }
            public string SSS_FARMID { get; set; }
            public string SSS_YEAR { get; set; }
            public string SSS_MONTH { get; set; }
            public string greenhouse_id { get; set; }
        }

        #endregion
    }
}