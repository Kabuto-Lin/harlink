using HarLink.App_Libs;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Collections;
using System.Data;

namespace HarLink.Controllers.agv
{
    /// <summary>
    /// 程式名稱: 動態農聯
    /// 系統代號: AGV002Q
    /// 作    者: 陳思妤
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGV002QController : MasterApiController, IApiController.T
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGV002QController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGV002QController")
        {
            _httpContextAccessor = httpContextAccessor;
        }

        #region init
        [HttpGet]
        [Route("Init")]
        public IActionResult Init()
        {
            //遮罩程式須加
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            return this.doInitResult();
        }
        void l_Master_Initialing(object sender, EventArgs e)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            this.addOpData("farm_QL", "SELECT bf_farmid AS [KEY] , bf_farmname AS [DESC] FROM agvlandareaset lds join agbfarm bf on lds_cmp= bf_cmp WHERE lds_cmp='yumei' and lds_farmid =1");
            this.addOpData("land_QL", "SELECT flm_landid AS [KEY] , flm_landname AS [DESC] FROM agvlandareaset lds join agbfarmlandm flm on lds_cmp= flm_cmp WHERE lds_cmp='yumei' and lds_farmid =1 and flm_landid ='156'");
        }

        [HttpGet]
        [Route("DL")]
        public IActionResult DL()
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGV002Q", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
            
        }
        #endregion

        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //回傳Master Object 
            return new MasterClass()
            {
                searchData = new SearchClass() { },//查詢條件預設值
            };
        }

        #region 查詢
        //定義查詢欄位內容（欄位請一律用大寫）
        public class SearchClass : ISearchClass
        {
            ////農場ID
            //public int? LDS_FARMID { get; set; }
            ////溫室ID
            //public int? LDS_LANDID { get; set; }
        }

        /// <summary>
        /// ----查詢doSearch ----------------------------------------------
        /// Post: /api/api程式名稱/Search
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpPost]
        [Route("Search")]
        public IActionResult Search([FromBody] SearchClass a_Search)
        {
            this.Searching += l_Master_Searching; //加入查詢條件
            return this.doSearchResult(a_Search);
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            string l_SQL = "";
            ////農場ID
            //if (!string.IsNullOrEmpty(l_Search.LDS_FARMID.ToString()))
            //{
            //    l_SQL = l_SQL + " AND m.LDS_FARMID = @LDS_FARMID ";
            //    e.ht.Add("@LDS_FARMID", new StructureSQLParameter(l_Search.LDS_FARMID, SqlDbType.Int));
            //}
            ////溫室ID
            //if (!string.IsNullOrEmpty(l_Search.LDS_LANDID.ToString()))
            //{
            //    l_SQL = l_SQL + " AND m.LDS_LANDID = @LDS_LANDID ";
            //    e.ht.Add("@LDS_LANDID", new StructureSQLParameter(l_Search.LDS_LANDID, SqlDbType.Int));
            //}
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }
        #endregion

        #region 其他api
        /// <summary>
        /// ----溫室地圖區域 ----------------------------------------------
        /// Post: /api/api程式名稱/AREA
        /// </summary>
        /// <returns>return application/json</returns>
        [HttpPost]
        [Route("AREA")]
        public IActionResult AREA([FromBody] AreaInfo data)
        {
            DataTable dt = new DataTable();
            DBController dbc = new DBController();
            Hashtable ht = new Hashtable();

            try
            {
                string sql = @" SELECT lds_cmp,lds_farmid,lds_landid,lds_lengthgrid,lds_widthgrid,abs_areaid,abs_areaname
                            FROM agvlandareaset lds
                            join agvareabeaconset abs on lds_cmp=abs_cmp and lds_farmid=abs_farmid and
                            lds_landid=abs_landid
                            where lds_cmp=@cmp
                            and lds_farmid=@farmid
                            and lds_landid=@landid
                            ORDER BY
                            abs_cmp,
                            abs_farmid,
                            abs_landid,
                            -- 以「-」左、右兩段做數值排序：1-1、1-2、1-10…
                            TRY_CONVERT(int,
                            LEFT(abs_areaid,
                            CASE WHEN CHARINDEX('-', abs_areaid) > 0
                            THEN CHARINDEX('-', abs_areaid) - 1
                            ELSE LEN(abs_areaid)
                            END)
                            ),
                            TRY_CONVERT(int,
                            CASE WHEN CHARINDEX('-', abs_areaid) > 0
                            THEN SUBSTRING(abs_areaid, CHARINDEX('-', abs_areaid) + 1, 100)
                            ELSE NULL
                            END
                            );";
                ht.Add("@cmp", new StructureSQLParameter(data.LDS_CMP, SqlDbType.NVarChar));
                ht.Add("@farmid", new StructureSQLParameter(data.LDS_FARMID, SqlDbType.Int));
                ht.Add("@landid", new StructureSQLParameter(data.LDS_LANDID, SqlDbType.Int));

                dt = dbc.FillDataTable(sql, ht);

                // 建立回傳物件
                var result = new
                {
                    res_code = 200,
                    res_msg = "查詢資料成功",
                    data = dt
                };

                return Content(JsonConvert.SerializeObject(result), "application/json");
            }
            catch (Exception ex)
            {
                // 錯誤處理 (例如 SQL 例外或轉換錯誤)
                var errorResult = new
                {
                    res_code = 500,
                    res_msg = "伺服器發生錯誤: " + ex.Message,
                    data = new object[] { }
                };

                return Content(JsonConvert.SerializeObject(errorResult), "application/json");
            }
        }

        /// <summary>
        /// ----溫室地圖區域內容 ----------------------------------------------
        /// Post: /api/api程式名稱/AREA-DETAIL
        /// </summary>
        /// <returns>return application/json</returns>
        [HttpPost]
        [Route("AREA-DETAIL")]
        public IActionResult AREA_DETAIL([FromBody] AreaInfo data)
        {
            DataTable dt = new DataTable();
            DBController dbc = new DBController();
            Hashtable ht = new Hashtable();

            try
            {
                string sql = @"WITH latest_ripeness AS (
    -- 取每個 beacon 最新的 ird_ripenessid
    SELECT *
    FROM (
        SELECT *, convert(date, SUBSTRING(ird_ripenessid, 0, 9), 111) AS imgdate,
               ROW_NUMBER() OVER(PARTITION BY ird_beaconid 
                                 ORDER BY crt_date DESC, ird_secondtime DESC) AS rn
        FROM agvimagerowdata
    ) t
    WHERE rn = 1
),
sec_range AS (
    -- 用最新的 ripeness 計算秒範圍
    SELECT
        v.ird_beaconid,
        
        MIN(v.ird_secondtime) AS sec_min,
        MAX(v.ird_secondtime) AS sec_max
    FROM latest_ripeness v
    GROUP BY v.ird_beaconid
),
img_range AS (
    SELECT
        b.abs_cmp,
        b.abs_farmid,
        b.abs_landid,
        b.abs_areaid,
        b.abs_areaname,
        b.abs_beaconid,
        c.imgdate,
        (s.sec_min - 1) * 30 AS img_start,      -- 0-based：秒1→0..29
        (s.sec_max * 30) - 1 AS img_end         -- 秒2→30..59
    FROM sec_range s
	join latest_ripeness c on s.ird_beaconid=c.ird_beaconid
    JOIN agvareabeaconset b
        ON b.abs_beaconid = s.ird_beaconid
       AND b.abs_cmp = @cmp
       AND b.abs_farmid = @farmid
       AND b.abs_landid = @landid
)
SELECT
    r.abs_cmp,
    r.abs_farmid,
    r.abs_landid,
    r.abs_areaid,
    r.abs_areaname,
    r.imgdate,
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_1 ELSE 0 END) AS '綠色',
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_2 ELSE 0 END) AS '綠轉橘',
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_3 ELSE 0 END) AS '橘轉紅',
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_4 ELSE 0 END) AS '紅色',
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_5 ELSE 0 END) AS '廢果'
FROM img_range r
LEFT JOIN agvripenessrowdata v
       ON v.image BETWEEN r.img_start AND r.img_end
GROUP BY
    r.abs_cmp, r.abs_farmid, r.abs_landid, r.abs_areaid, r.abs_areaname, r.imgdate
ORDER BY
    r.abs_cmp,
    r.abs_farmid,
    r.abs_landid,
    TRY_CONVERT(INT,
        LEFT(r.abs_areaid,
             CASE WHEN CHARINDEX('-', r.abs_areaid) > 0
                  THEN CHARINDEX('-', r.abs_areaid) - 1
                  ELSE LEN(r.abs_areaid)
             END)
    ),
    TRY_CONVERT(INT,
        CASE WHEN CHARINDEX('-', r.abs_areaid) > 0
             THEN SUBSTRING(r.abs_areaid, CHARINDEX('-', r.abs_areaid) + 1, 100)
             ELSE NULL
        END
    )
                            ";
                ht.Add("@cmp", new StructureSQLParameter(data.LDS_CMP, SqlDbType.NVarChar));
                ht.Add("@farmid", new StructureSQLParameter(data.LDS_FARMID, SqlDbType.Int));
                ht.Add("@landid", new StructureSQLParameter(data.LDS_LANDID, SqlDbType.Int));

                dt = dbc.FillDataTable(sql, ht);

                // 建立回傳物件
                var result = new
                {
                    res_code = 200,
                    res_msg = "查詢資料成功",
                    data = dt
                };

                return Content(JsonConvert.SerializeObject(result), "application/json");
            }
            catch (Exception ex)
            {
                // 錯誤處理 (例如 SQL 例外或轉換錯誤)
                var errorResult = new
                {
                    res_code = 500,
                    res_msg = "伺服器發生錯誤: " + ex.Message,
                    data = new object[] { }
                };

                return Content(JsonConvert.SerializeObject(errorResult), "application/json");
            }
        }

        /// <summary>
        /// ----成熟度分析 ----------------------------------------------
        /// Post: /api/api程式名稱/MATURITY
        /// </summary>
        /// <returns>return application/json</returns>
        [HttpPost]
        [Route("MATURITY")]
        public IActionResult MATURITY([FromBody] AreaInfo data)
        {
            DataTable dt = new DataTable();
            DBController dbc = new DBController();
            Hashtable ht = new Hashtable();

            try
            {
				//string sql = @" WITH sec_range AS (          -- 先求每個 beacon 的秒數區間
				//                SELECT
				//                    v.ird_beaconid,
				//                    MIN(v.ird_secondtime) AS sec_min,
				//                    MAX(v.ird_secondtime) AS sec_max
				//                FROM agvimagerowdata AS v
				//                GROUP BY v.ird_beaconid
				//            ),
				//            img_range AS (               -- 秒→幀（0-based：秒1→0..29）
				//                SELECT
				//                    b.abs_cmp,
				//                    b.abs_farmid,
				//                    b.abs_landid,
				//                    b.abs_areaid,
				//                    b.abs_areaname,
				//                    b.abs_beaconid,
				//                    (s.sec_min - 1) * 30 AS img_start,
				//                    (s.sec_max * 30) - 1 AS img_end
				//                FROM sec_range s
				//                JOIN agvareabeaconset b
				//                  ON b.abs_beaconid = s.ird_beaconid
				//            )
				//            SELECT
				//                r.abs_cmp,
				//                r.abs_farmid,
				//                r.abs_landid,
				//                SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_1 ELSE 0 END) AS '綠色',
				//                SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_2 ELSE 0 END) AS '綠轉橘',
				//                SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_3 ELSE 0 END) AS '橘轉紅',
				//                SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_4 ELSE 0 END) AS '紅色',
				//                SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_5 ELSE 0 END) AS '廢果'
				//            FROM img_range r
				//            LEFT JOIN agvripenessrowdata v
				//                   ON v.image BETWEEN r.img_start AND r.img_end
				//            GROUP BY
				//                r.abs_cmp, r.abs_farmid, r.abs_landid
				//            ORDER BY
				//                r.abs_cmp, r.abs_farmid, r.abs_landid;
				//            ";
				string sql = @" WITH latest_ripeness AS (
    -- 取每個 beacon 最新的 ird_ripenessid
    SELECT *
    FROM (
        SELECT *, convert(date, SUBSTRING(ird_ripenessid, 0, 9), 111) AS imgdate,
               ROW_NUMBER() OVER(PARTITION BY ird_beaconid 
                                 ORDER BY crt_date DESC, ird_secondtime DESC) AS rn
        FROM agvimagerowdata
    ) t
    WHERE rn = 1
),
sec_range AS (
    -- 用最新的 ripeness 計算秒範圍
    SELECT
        v.ird_beaconid,
        
        MIN(v.ird_secondtime) AS sec_min,
        MAX(v.ird_secondtime) AS sec_max
    FROM latest_ripeness v
    GROUP BY v.ird_beaconid
),
img_range AS (
    SELECT
        b.abs_cmp,
        b.abs_farmid,
        b.abs_landid,
        b.abs_areaid,
        b.abs_areaname,
        b.abs_beaconid,
        c.imgdate,
        (s.sec_min - 1) * 30 AS img_start,      -- 0-based：秒1→0..29
        (s.sec_max * 30) - 1 AS img_end         -- 秒2→30..59
    FROM sec_range s
	join latest_ripeness c on s.ird_beaconid=c.ird_beaconid
    JOIN agvareabeaconset b
        ON b.abs_beaconid = s.ird_beaconid
       AND b.abs_cmp = @cmp
       AND b.abs_farmid = @farmid
       AND b.abs_landid = @landid
)
SELECT
    r.abs_cmp,
    r.abs_farmid,
    r.abs_landid,
   
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_1 ELSE 0 END) AS '綠色',
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_2 ELSE 0 END) AS '綠轉橘',
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_3 ELSE 0 END) AS '橘轉紅',
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_4 ELSE 0 END) AS '紅色',
    SUM(CASE WHEN v.image BETWEEN r.img_start AND r.img_end THEN v.class_5 ELSE 0 END) AS '廢果'
FROM img_range r
LEFT JOIN agvripenessrowdata v
       ON v.image BETWEEN r.img_start AND r.img_end
GROUP BY
    r.abs_cmp, r.abs_farmid, r.abs_landid
ORDER BY
    r.abs_cmp,
    r.abs_farmid,
    r.abs_landid
";
                ht.Add("@cmp", new StructureSQLParameter(data.LDS_CMP, SqlDbType.NVarChar));
                ht.Add("@farmid", new StructureSQLParameter(data.LDS_FARMID, SqlDbType.Int));
                ht.Add("@landid", new StructureSQLParameter(data.LDS_LANDID, SqlDbType.Int));

                dt = dbc.FillDataTable(sql, ht);

                // 建立回傳物件
                var result = new
                {
                    res_code = 200,
                    res_msg = "查詢資料成功",
                    data = dt
                };

                return Content(JsonConvert.SerializeObject(result), "application/json");
            }
            catch (Exception ex)
            {
                // 錯誤處理 (例如 SQL 例外或轉換錯誤)
                var errorResult = new
                {
                    res_code = 500,
                    res_msg = "伺服器發生錯誤: " + ex.Message,
                    data = new object[] { }
                };

                return Content(JsonConvert.SerializeObject(errorResult), "application/json");
            }
        }

        /// <summary>
        /// ----產量預估 ----------------------------------------------
        /// Post: /api/api程式名稱/YIELD
        /// </summary>
        /// <returns>return application/json</returns>
        [HttpPost]
        [Route("YIELD")]
        public IActionResult YIELD([FromBody] AreaInfo data)
        {
            DataTable dt = new DataTable();
            DBController dbc = new DBController();
            Hashtable ht = new Hashtable();

            try
            {
                string sql = @" SELECT [Predict_date]
                                ,Pred_Day1
                                FROM [HarLink].[dbo].[agvtomatoyieldpredict]
                                where Predict_date=CONVERT(varchar(10), GETDATE()+1,23)
                                ;";
                ht.Add("@cmp", new StructureSQLParameter(data.LDS_CMP, SqlDbType.NVarChar));
                ht.Add("@farmid", new StructureSQLParameter(data.LDS_FARMID, SqlDbType.Int));
                ht.Add("@landid", new StructureSQLParameter(data.LDS_LANDID, SqlDbType.Int));

                dt = dbc.FillDataTable(sql, ht);

                // 建立回傳物件
                var result = new
                {
                    res_code = 200,
                    res_msg = "查詢資料成功",
                    data = dt
                };

                return Content(JsonConvert.SerializeObject(result), "application/json");
            }
            catch (Exception ex)
            {
                // 錯誤處理 (例如 SQL 例外或轉換錯誤)
                var errorResult = new
                {
                    res_code = 500,
                    res_msg = "伺服器發生錯誤: " + ex.Message,
                    data = new object[] { }
                };

                return Content(JsonConvert.SerializeObject(errorResult), "application/json");
            }
        }

        /// <summary>
        /// ----IOT環境監測 ----------------------------------------------
        /// Post: /api/api程式名稱/SENSORDATA
        /// </summary>
        /// <returns>return application/json</returns>
        [HttpPost]
        [Route("SENSORDATA")]
        public IActionResult SENSORDATA([FromBody] AreaInfo data)
        {
            DataTable dt = new DataTable();
            DBController dbc = new DBController();
            Hashtable ht = new Hashtable();

            try
            {
                string sql = @" SELECT TOP 10 [gss_cmp]
                                  ,[gss_farmid]
                                  ,[gss_landid]
                                  ,[gss_dtsno]
	                               ,[sd_datadate]
                                  ,[sd_sensordata]
	                              ,sg_sensornickname
	                              ,ks_ksiunit
                              FROM [HarLink].[dbo].[agsgrhlandset] gss
                              join agssensordata sd on gss_dtsno=sd_dtsno
                              join agsgrhsensorset sg on sg_dtsno=sd_dtsno and sg_sensorno=sd_sensorno
                              join agsksisensor ks on ks_ksisensorno=sd_sensorno
                              where gss_cmp=@cmp
                              and gss_farmid=@farmid
                              and gss_landid=@landid
                              order by sd_datadate desc";
                ht.Add("@cmp", new StructureSQLParameter(data.LDS_CMP, SqlDbType.NVarChar));
                ht.Add("@farmid", new StructureSQLParameter(data.LDS_FARMID, SqlDbType.Int));
                ht.Add("@landid", new StructureSQLParameter(data.LDS_LANDID, SqlDbType.Int));

                dt = dbc.FillDataTable(sql, ht);

                // 建立回傳物件
                var result = new
                {
                    res_code = 200,
                    res_msg = "查詢資料成功",
                    data = dt
                };

                return Content(JsonConvert.SerializeObject(result), "application/json");
            }
            catch (Exception ex)
            {
                // 錯誤處理 (例如 SQL 例外或轉換錯誤)
                var errorResult = new
                {
                    res_code = 500,
                    res_msg = "伺服器發生錯誤: " + ex.Message,
                    data = new object[] { }
                };

                return Content(JsonConvert.SerializeObject(errorResult), "application/json");
            }
        }

        /// <summary>
        /// ----IOT環境監測 ----------------------------------------------
        /// Post: /api/api程式名稱/IOTSENSOR
        /// </summary>
        /// <returns>return application/json</returns>
        [HttpPost]
        [Route("IOTSENSOR")]
        public IActionResult IOTSENSOR([FromBody] AreaInfo data)
        {
            DataTable dt = new DataTable();
            DBController dbc = new DBController();
            Hashtable ht = new Hashtable();

            try
            {
                string sql = @" WITH x AS (
                                  SELECT
                                      sd_dtsno, sd_sensorno,ks_ksisensorname, sd_datadate, sd_sensordata,
                                      ROW_NUMBER() OVER (
                                        PARTITION BY sd_sensorno
                                        ORDER BY sd_datadate DESC
                                      ) AS rn
                                  FROM agsgrhlandset gss
                                  join agsgrhsensorset sg on gss_dtsno=sg_dtsno
                                  join agsksisensor ks on sg_sensorno=ks_ksisensorno 
                                  join agssensordata sd on sd_dtsno=sg_dtsno and sd_sensorno=sg_sensorno
                                  where gss_cmp=@cmp
                                  and gss_farmid=@farmid
                                  and gss_landid=@landid
  
                                )
                                SELECT sd_dtsno, sd_sensorno,ks_ksisensorname, sd_datadate, sd_sensordata
                                FROM x
                                WHERE rn = 1
                                ORDER BY sd_sensorno;
                                ";
                ht.Add("@cmp", new StructureSQLParameter(data.LDS_CMP, SqlDbType.NVarChar));
                ht.Add("@farmid", new StructureSQLParameter(data.LDS_FARMID, SqlDbType.Int));
                ht.Add("@landid", new StructureSQLParameter(data.LDS_LANDID, SqlDbType.Int));

                dt = dbc.FillDataTable(sql, ht);

                // 建立回傳物件
                var result = new
                {
                    res_code = 200,
                    res_msg = "查詢資料成功",
                    data = dt
                };

                return Content(JsonConvert.SerializeObject(result), "application/json");
            }
            catch (Exception ex)
            {
                // 錯誤處理 (例如 SQL 例外或轉換錯誤)
                var errorResult = new
                {
                    res_code = 500,
                    res_msg = "伺服器發生錯誤: " + ex.Message,
                    data = new object[] { }
                };

                return Content(JsonConvert.SerializeObject(errorResult), "application/json");
            }
        }
        #endregion

        public class AreaInfo
        {
            public string LDS_CMP { get; set; }
            public int LDS_FARMID { get; set; }
            public int LDS_LANDID { get; set; }
        }
    }
}
