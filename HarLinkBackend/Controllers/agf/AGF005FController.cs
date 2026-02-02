using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core.Database;
using KSIKernel_Core;
using Microsoft.AspNetCore.Mvc;
using System.Collections;
using System.Data;
using System.Text;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using Microsoft.OpenApi.Models;
using System.Xml.Linq;
using System.Data.SqlClient;
using static HarLink.Models.EaftModel;

namespace HarLink.Controllers.agf
{
    /// <summary>
    /// 程式名稱: 地籍圖資整合
    /// 系統代號: AGF005F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGF005FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGF005FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGF005FController")
        {
            _httpContextAccessor = httpContextAccessor;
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
            // user.PNO;
            if (agbModel.IsAdmin(user))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_DL("FARMID_DL", user.CMP, "Y"));
            }
            else
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_DL("FARMID_DL", user.CMP, user.FARMERNO, "Y"));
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

            return this.doInitResult();
        }
        [HttpGet]
        [Route("ReadThopperAlert")]
        public IActionResult ReadThopperAlert([FromQuery] string LAND_ID, [FromQuery] string NOTICE_ID)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                UPDATE agibrownplanthopperalertm
                   SET bpam_readyn = @bpam_readyn
                      ,upd_no = @upd_no
                      ,upd_date = @upd_date
                      ,upd_ip = @upd_ip
                 WHERE bpam_cmp = @bpam_cmp
                    AND bpam_landid = @bpam_landid
                    AND bpam_noticeid = @bpam_noticeid";
            l_ht.Clear();
            l_ht.Add("@bpam_readyn", new StructureSQLParameter("y", SqlDbType.NVarChar));
            l_ht.Add("@bpam_cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            int.TryParse(LAND_ID, out int _LAND_ID);
            l_ht.Add("@bpam_landid", new StructureSQLParameter(_LAND_ID, SqlDbType.Int));
            l_ht.Add("@bpam_noticeid", new StructureSQLParameter(NOTICE_ID, SqlDbType.NVarChar));
            l_ht.Add("@upd_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
            l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
            var ipAddress = GetHttpContextIP();
            l_ht.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
            int effent1 = l_dbc.DbExecuteNonQuery(sql, l_ht);

            return this.doInitResult();
        }
        [HttpGet]
        [Route("ReadBlastAlert")]
        public IActionResult ReadBlastAlert([FromQuery] string BLAST_ID)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                UPDATE agiriceblastalert
                   SET rba_readyn = @rba_readyn
                      ,upd_no = @upd_no
                      ,upd_date = @upd_date
                      ,upd_ip = @upd_ip
                 WHERE rba_blastid = @rba_blastid";
            l_ht.Clear();
            l_ht.Add("@rba_readyn", new StructureSQLParameter("y", SqlDbType.NVarChar));
            int.TryParse(BLAST_ID, out int _BLAST_ID);
            l_ht.Add("@rba_blastid", new StructureSQLParameter(_BLAST_ID, SqlDbType.Int));
            l_ht.Add("@upd_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
            l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
            var ipAddress = GetHttpContextIP();
            l_ht.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
            int effent1 = l_dbc.DbExecuteNonQuery(sql, l_ht);

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGF005F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select fld.*, bf.BF_FARMNAME as FLM_FARMNAME 
                    from AGBFARMLANDD fld 
                    left outer join AGBFARMLANDM flm on fld.FLD_LANDID=flm.FLM_LANDID AND fld.FLD_CMP=flm.FLM_CMP 
                    left outer join AGBFARM bf on flm.FLM_FARMID=bf.BF_FARMID AND fld.FLD_CMP=bf.BF_CMP 
                    where 1=1 
                    order by FLD_LANDID, FLD_SORT ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGBFARMLANDD",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "FLD_CMP", "FLD_LANDID" },
                notNullField = new string[] { "FLD_CMP", "FLD_LANDID" },//不可空白欄位
                noEditButInsertField = new string[] { "FLD_CMP", "FLD_LANDID" },//不可編輯,但可新增欄位
                noEditField = new string[] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "農地多邊形維護表",
                OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                encryptKeyName = "AES256key"
            };
        }

        /// <summary>
        /// ----查詢農地 ----------------------------------------------
        /// Get: /api/api程式名稱/land_search
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpGet]
        [Route("land_search")]
        public IActionResult LandSearch()
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; 
            this.Initialing += l_Master_Initialing;

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            this.masterClass.opData.Tables.Add(agfModel.GET_FARMLAND_DATA("FARMLAND_DATA", user.PNO));

            return this.doInitResult();
        }

        /// <summary>
        /// ----查詢農地多邊形座標 ----------------------------------------------
        /// Get: /api/api程式名稱/land_d_search
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpGet]
        [Route("land_d_search")]
        public IActionResult LandDSearch([FromQuery] string FARMID, [FromQuery] string LANDID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching;
            this.Initialing += l_Master_Initialing;

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);

            if (agbModel.IsAdmin(user))
            {
                this.masterClass.opData.Tables.Add(agfModel.GET_FARMLANDD_DATA("FARMLANDD_DATA", user.CMP, FARMID, LANDID));
            }
            else if(agbModel.IsFarmermanager(user))
            {
                this.masterClass.opData.Tables.Add(agfModel.GET_FARMLANDD_DATA("FARMLANDD_DATA", user.CMP, FARMID, LANDID, user.FARMERNO));
            }
            else
            {
                this.masterClass.opData.Tables.Add(agfModel.GET_FARMLANDD_DATA1("FARMLANDD_DATA", user.CMP, FARMID, LANDID, user.FARMERNO));
            }

            return this.doInitResult();
        }

        /// <summary>
        /// ----查詢農地現況 ----------------------------------------------
        /// Get: /api/api程式名稱/land_info
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpGet]
        [Route("land_info")]
        public IActionResult LandInfo([FromQuery] string LANDID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching;
            this.Initialing += l_Master_Initialing;

            this.masterClass.opData.Tables.Add(agfModel.GET_FARMLAND_INFO("FARMLAND_INFO", LANDID));

            if (this.masterClass.opData.Tables["FARMLAND_INFO"].Rows.Count > 0)
            {
                if (this.masterClass.opData.Tables["FARMLAND_INFO"].Rows[0]["CBM_BEGINDATE"] != null)
                {
                    UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                    this.masterClass.opData.Tables.Add(agbModel.GET_STATION("STATION", user.CMP, LANDID));
                    DateTime date = (DateTime) this.masterClass.opData.Tables["FARMLAND_INFO"].Rows[0]["CBM_BEGINDATE"];
                    if (this.masterClass.opData.Tables["STATION"].Rows.Count > 0)
                    {
                        if (this.masterClass.opData.Tables["STATION"].Rows[0]["WS_STNO"] != null)
                        {
                            string WS_STNO = (string)this.masterClass.opData.Tables["STATION"].Rows[0]["WS_STNO"];
                            this.masterClass.opData.Tables.Add(agbModel.GET_TARGET_GDD("TARGET_GDD", date, 1800, DateTime.Now, "", WS_STNO));
                        }
                    }
                }                
            }

            return this.doInitResult();
        }

        /// <summary>
        /// ----查詢工作資訊 ----------------------------------------------
        /// Get: /api/api程式名稱/operation_info
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpGet]
        [Route("operation_info")]
        public IActionResult OperationInfo([FromQuery] string LANDID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching;
            this.Initialing += l_Master_Initialing;

            this.masterClass.opData.Tables.Add(agfModel.GET_OPERATION_INFO("OPERATION_INFO", LANDID));

            return this.doInitResult();
        }

        /// <summary>
        /// ----查詢褐飛蝨通知資訊 ----------------------------------------------
        /// Get: /api/api程式名稱/thopperalert
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpGet]
        [Route("thopperalert")]
        public IActionResult Thopperalert([FromQuery] string LANDID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching;
            this.Initialing += l_Master_Initialing;

            this.masterClass.opData.Tables.Add(agfModel.GET_THOPPERALERT("THOPPERALERT", LANDID));

            return this.doInitResult();
        }

        /// <summary>
        /// ----查詢褐飛蝨通知資訊 ----------------------------------------------
        /// Get: /api/api程式名稱/blastalert
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpGet]
        [Route("blastalert")]
        public IActionResult Blastalert([FromQuery] string LANDID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching;
            this.Initialing += l_Master_Initialing;

            this.masterClass.opData.Tables.Add(agfModel.GET_BLASTALERT("BLASTALERT", LANDID));

            return this.doInitResult();
        }

        /// <summary>
        /// ----查詢天氣資訊 ----------------------------------------------
        /// Get: /api/api程式名稱/blastalert
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpGet]
        [Route("weather")]
        public IActionResult weather([FromQuery] string FARMID, [FromQuery] string LANDID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching;
            this.Initialing += l_Master_Initialing;

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DataTable l_dt_station = agfModel.GET_WEATHER_STATION("WEATHER_STATION", user.CMP, FARMID, LANDID);
            if (l_dt_station != null && l_dt_station.Rows.Count > 0)
            {
                string stno = l_dt_station.Rows[0]["SS_DTSNO"].ToString().Trim();
                this.masterClass.opData.Tables.Add(agfModel.GET_WEATHER("WEATHER", stno));
            }
            return this.doInitResult();
        }

        /// <summary>
        /// ----查詢天氣資訊 ----------------------------------------------
        /// Get: /api/api程式名稱/blastalert
        /// </summary>
        /// <returns>return DataTable</returns>
        [HttpGet]
        [Route("weather2")]
        public IActionResult weather2([FromQuery] string FARMID, [FromQuery] string LANDID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching;
            this.Initialing += l_Master_Initialing;

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            this.masterClass.opData.Tables.Add(agfModel.GET_WEATHER2("WEATHER", user.CMP, FARMID, LANDID));
            return this.doInitResult();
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
            }
            if (e.status == enStatus.Edit)
            {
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
            public string CMP { get; set; }
            //農場名稱
            public string FARMID { get; set; }
            public string FAMERID { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.CMP = user.CMP;
            if (!user.IsSupUser)
            {
                l_Search.FAMERID = user.PNO;
            }
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(fld.FLD_CMP,'') = @CMP)";
                e.ht.Add("@CMP", new StructureSQLParameter(l_Search.CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.FARMID))
            {
                int.TryParse(l_Search.FARMID, out int FARMID);
                l_SQL = l_SQL + " AND flm.FLM_FARMID = @FARMID ";
                e.ht.Add("@FARMID", new StructureSQLParameter(FARMID, SqlDbType.Int));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL
            string l_SQL_D = @" 
                SELECT M.*
                FROM AGFPUNCHINIMGD2 M 
                WHERE 1=1
                AND M.PII_RECORDID = @PII_RECORDID 
                ORDER BY M.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
		            //Detail 1
		            new DetailClass()
                    {
                        tableName = "AGFPUNCHINIMGD2",
                        sQL = l_SQL_D.ToString(),
                        keyField = new string[] { "PII_RECORDID"},
                        linkKey_M = new string[] { "RECORDID" },
                        linkKey = new string[] { "PII_RECORDID"},
                        notNullField = new string[] { },//不可空白欄位
			            noEditButInsertField = null,//不可編輯,但可新增欄位
			            noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			            noCopyField = null,//不可複製欄位
		            },
            };
        }
    }
}
