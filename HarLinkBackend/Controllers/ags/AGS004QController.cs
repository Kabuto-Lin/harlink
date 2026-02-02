using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using System.Collections;
using System.Data;
using static iTextSharp.text.pdf.AcroFields;

namespace HarLink.Controllers.ags
{
    /// <summary>
    /// 程式名稱: 溫室資訊
    /// 系統代號: AGS004Q
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGS004QController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGS004QController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGS004QController")
        {
            _httpContextAccessor = httpContextAccessor;
        }

        [HttpGet]
        [Route("LAND")]
        public IActionResult LAND()
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT gss_cmp
                    ,gss_farmid
                    ,B.bf_farmname AS gss_farmname
                    ,gss_landid
                    ,C.flm_landname AS gss_landname
                    ,gss_dtsno
                    ,A.gss_dtsno AS [KEY]
                    ,CONCAT(B.bf_farmname, '-', C.flm_landname) AS [DESC]
                FROM agsgrhlandset A
                JOIN agbfarm B ON A.gss_cmp = B.bf_cmp AND A.gss_farmid = B.bf_farmid
                JOIN agbfarmlandm C ON A.gss_cmp = C.flm_cmp AND A.gss_farmid = C.flm_farmid AND A.gss_landid = C.flm_landid
                WHERE gss_cmp = @cmp
                ORDER BY gss_farmid, gss_landid";

            l_ht.Clear();
            l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "LAND";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }

        [HttpGet]
        [Route("SENSORSET")]
        public IActionResult SENSORSET(string DTSNO)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT sg_dtsno
                    ,sg_sensorno AS [KEY]
                    ,sg_dtsname
                    ,sg_sensornickname AS [DESC]
                FROM agsgrhsensorset A 
                JOIN agsgrhlandset B ON A.sg_dtsno = B.gss_dtsno
                WHERE sg_dtsno = @DTSNO";

            l_ht.Clear();
            l_ht.Add("@DTSNO", new StructureSQLParameter(DTSNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "SENSORSET";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }


        [HttpGet]
        [Route("SENSORDATA")]
        public IActionResult SENSORDATA(string DTSNO)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                WITH land AS (
                    SELECT gss_dtsno
                    FROM dbo.agsgrhlandset
                    WHERE gss_dtsno = @DTSNO
                ),
                sensors AS (
                    SELECT s.sg_sensorno, s.sg_dtsno, s.sg_dtsname, s.sg_sensornickname
                    FROM dbo.agsgrhsensorset s
                    JOIN land l ON l.gss_dtsno = s.sg_dtsno
                ),
                ranked AS (
                    SELECT d.*,
                           ROW_NUMBER() OVER(
                             PARTITION BY d.sd_sensorno
                             ORDER BY d.sd_datadate DESC, d.sd_dtsno DESC, d.crt_date DESC
                           ) AS rn
                    FROM dbo.agssensordata d
                    JOIN sensors s
                      ON s.sg_sensorno = d.sd_sensorno
                     AND s.sg_dtsno    = d.sd_dtsno
                )
                SELECT s.sg_sensorno          AS sensorno,
                       s.sg_dtsno             AS dtsno,
                       s.sg_dtsname           AS dtsname,
                       s.sg_sensornickname    AS sensornickname,
                       r.sd_datadate,
                       r.sd_sensordata
                FROM sensors s
                JOIN ranked r
                  ON r.sd_sensorno = s.sg_sensorno
                 AND r.rn = 1
                ORDER BY s.sg_sensorno;";

            l_ht.Clear();
            l_ht.Add("@DTSNO", new StructureSQLParameter(DTSNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "SENSORDATA";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }

        [HttpGet]
        [Route("SENSORDATALIST")]
        public IActionResult SENSORDATALIST(string DTSNO, string SENSORNO, int DAY)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                DECLARE @today date = CAST(SYSDATETIME() AS date);

                WITH land AS (
                    SELECT gss_dtsno
                    FROM dbo.agsgrhlandset
                    WHERE gss_dtsno = @DTSNO
                ),
                sensors AS (
                    SELECT s.sg_sensorno, s.sg_dtsno, s.sg_dtsname, s.sg_sensornickname
                    FROM dbo.agsgrhsensorset s
                    JOIN land l ON l.gss_dtsno = s.sg_dtsno
                    WHERE s.sg_sensorno = @SENSORNO
                )
                SELECT 
                    s.sg_sensorno       AS sensorno,
                    s.sg_dtsno          AS dtsno,
                    s.sg_dtsname        AS dtsname,
                    s.sg_sensornickname AS sensornickname,
                    d.sd_datadate,
                    d.sd_sensordata
                FROM sensors s
                JOIN dbo.agssensordata d
                  ON d.sd_sensorno = s.sg_sensorno
                 AND d.sd_dtsno    = s.sg_dtsno ";

            if (DAY == 1)
            {
                sql = sql + @" WHERE CAST(d.sd_datadate AS date) = @today";
            }
            else if (DAY == 3)
            {
                sql = sql + @" WHERE CAST(d.sd_datadate AS date)
                      BETWEEN DATEADD(day, -2, @today) AND @today";
            }
            else if (DAY == 7)
            {
                //sql = sql + @" WHERE CAST(d.sd_datadate AS date)
                //      BETWEEN DATEADD(day, -10, @today) AND @today";
                sql = sql + @" WHERE CAST(d.sd_datadate AS date)
                      BETWEEN DATEADD(day, -14, @today) AND @today";
            }
            sql = sql + " ORDER BY sd_datadate; ";


            l_ht.Clear();
            l_ht.Add("@DTSNO", new StructureSQLParameter(DTSNO, SqlDbType.NVarChar));
            l_ht.Add("@SENSORNO", new StructureSQLParameter(SENSORNO, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "SENSORDATALIST";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }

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

            this.masterClass.opData.Tables.Add(agbModel.GET_FARM_DL("FARM_DL", user.CMP, "Y"));
            this.masterClass.opData.Tables.Add(agbModel.GET_DTS_DL("DTS_DL", "Y"));

            if (!this.masterClass.opData.Tables.Contains("FARMLAND_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, "", "Y"));
            }
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            if (!string.IsNullOrEmpty(FARM_ID))
            {
                if (!this.masterClass.opData.Tables.Contains("FARMLAND_DL"))
                {
                    if (agbModel.IsAdmin(user) || agbModel.IsFarmermanager(user, FARM_ID))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, FARM_ID, "Y"));
                    }
                    else
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, FARM_ID, user.FARMERNO, "Y"));
                    }
                }
            }
            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGS004Q", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct m.*, bf.BF_FARMNAME as GSS_FARMNAME, flm.FLM_LANDNAME as GSS_LANDNAME, sg.SG_DTSNAME as GSS_DTSNAME
                    from AGSGRHLANDSET m
                    left join AGBFARM bf on bf.BF_FARMID = m.GSS_FARMID 
                    left join AGBFARMLANDM flm on flm.FLM_LANDID = m.GSS_LANDID 
                    left join AGSGRHSENSORSET sg on sg.SG_DTSNO = m.GSS_DTSNO 
                    where 1=1 
                    order by m.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGSGRHLANDSET",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "GSS_CMP", "GSS_FARMID", "GSS_LANDID", "GSS_DTSNO" },
                notNullField = new string[] { "GSS_CMP", "GSS_FARMID", "GSS_LANDID", "GSS_DTSNO" },//不可空白欄位
                noEditButInsertField = new string[] { "GSS_CMP", "GSS_FARMID", "GSS_LANDID", "GSS_DTSNO" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "廠商感測設備表",
                OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                encryptKeyName = "AES256key"
            };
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

        /// <summary>
        /// ----新增Insert ----------------------------------------------
        /// Post: /api/api程式名稱/Insert
        /// </summary>
        /// <returns>return TransDataClass</returns>
        [HttpPost]
        [Route("Insert")]
        public IActionResult Insert([FromBody] DeltaMD a_dr)
        {
            this.Posting += l_Master_Posting;
            return this.doPostResult(enStatus.Insert, a_dr);
        }
        void l_Master_Posting(object sender, CancelMsgEventArgs e)
        {
            if (e.status == enStatus.Insert)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["GSS_CMP"] = user.CMP;
                e.newRow["GSS_SENSORNO"] = "0";
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["GSS_CMP"] = user.CMP;
                e.newRow["GSS_SENSORNO"] = "0";
            }
            if (e.status == enStatus.Delete)
            {
            }
        }
        /// <summary>
        /// ----修改Edit ----------------------------------------------
        /// Post: /api/api程式名稱/Edit
        /// </summary>
        /// <returns>return TransDataClass</returns>
        [HttpPost]
        [Route("Edit")]
        public IActionResult Edit([FromBody] DeltaMD a_dr)
        {
            this.Posting += l_Master_Posting;
            return this.doPostResult(enStatus.Edit, a_dr);
        }

        /// <summary>
        /// ----刪除 Delete ----------------------------------------------
        /// Post: /api/api程式名稱/Delete
        /// </summary>
        /// <returns>return TransDataClass</returns>
        [HttpPost]
        [Route("Delete")]
        public IActionResult Delete([FromBody] DeltaMD a_dr)
        {
            return this.doPostResult(enStatus.Delete, a_dr);
        }

        /// <summary>
        /// ----明細 Detail ----------------------------------------------
        /// Post: /api/api程式名稱/Detail
        /// </summary>
        /// <returns>return DataSet</returns>
        [HttpPost]
        [Route("Detail")]
        public IActionResult Detail([FromBody] DeltaMD a_dr)
        {
            return this.doGetDetailResult(a_dr);
        }

        //定義查詢欄位內容（欄位請一律用大寫）
        public class SearchClass : ISearchClass
        {
            //公司代碼
            public string GSS_CMP { get; set; }
            //農場名稱
            public string GSS_FARMID { get; set; }
            //農地名稱
            public string GSS_LANDID { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.GSS_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.GSS_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(m.GSS_CMP,'') = @GSS_CMP)";
                e.ht.Add("@GSS_CMP", new StructureSQLParameter(l_Search.GSS_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.GSS_FARMID))
            {
                int.TryParse(l_Search.GSS_FARMID, out int GSS_FARMID);
                l_SQL = l_SQL + " AND m.GSS_FARMID = @GSS_FARMID ";
                e.ht.Add("@GSS_FARMID", new StructureSQLParameter(GSS_FARMID, SqlDbType.Int));
            }
            //農地名稱
            if (!string.IsNullOrEmpty(l_Search.GSS_LANDID))
            {
                int.TryParse(l_Search.GSS_LANDID, out int GSS_LANDID);
                l_SQL = l_SQL + " AND m.GSS_LANDID = @GSS_LANDID ";
                e.ht.Add("@GSS_LANDID", new StructureSQLParameter(GSS_LANDID, SqlDbType.Int));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"";

            //回傳Detail Object
            return new DetailClass[]
            {};
        }
    }
}
