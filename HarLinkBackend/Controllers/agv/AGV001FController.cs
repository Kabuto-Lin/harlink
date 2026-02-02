using HarLink.App_Libs;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.Data;

namespace HarLink.Controllers.agv
{
    /// <summary>
    /// 程式名稱: 溫室區域設定
    /// 系統代號: AGV001F
    /// 作    者: 陳思妤
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGV001FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGV001FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGV001FController")
        {
            _httpContextAccessor = httpContextAccessor;
        }

        #region init、增刪改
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
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGV001F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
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

        public decimal getNewId()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(GS_SENSORNO),0)+2
                from AGSGRHSENSOR
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        #endregion

        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"   select m.* 
                                from AGVLANDAREASET m
                                where 1=1 
                                order by m.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGVLANDAREASET",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "LDS_CMP", "LDS_FARMID", "LDS_LANDID" },
                notNullField = new string[] { "LDS_CMP", "LDS_FARMID", "LDS_LANDID" },//不可空白欄位
                noEditButInsertField = new string[] { "LDS_CMP", "LDS_FARMID", "LDS_LANDID" },//不可編輯,但可新增欄位
                noEditField = new string[] { "UPD_NO", "UPD_DATE", "UPD_IP", "CRT_NO", "CRT_DATE", "CRT_IP" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "溫室區域設定",
                OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                encryptKeyName = "AES256key"
            };
        }

        #region detail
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

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @" select acv.*
                                from AGVAREABEACONSET acv
                                where 1=1 
                                and abs_cmp=@ABS_CMP
                                and abs_farmid=@ABS_FARMID
                                and abs_landid=@ABS_LANDID
                                order by acv.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[1]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGVAREABEACONSET",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "ABS_CMP", "ABS_FARMID", "ABS_LANDID", "ABS_AREAID" },
                    linkKey_M = new string[] { "LDS_CMP", "LDS_FARMID", "LDS_LANDID" },
                    linkKey = new string[] { "ABS_CMP", "ABS_FARMID", "ABS_LANDID" },
                    notNullField = new string[] { "ABS_CMP", "ABS_FARMID", "ABS_LANDID", "ABS_AREAID", "ABS_AREANAME", "ABS_BEACONID" },//不可空白欄位
                    noEditButInsertField = new string[] { "ABS_CMP", "ABS_FARMID", "ABS_LANDID", "ABS_AREAID" },//不可編輯,但可新增欄位
                    noEditField = new string[] { "UPD_NO", "UPD_DATE", "UPD_IP", "CRT_NO", "CRT_DATE", "CRT_IP" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
        #endregion

        #region 查詢
        //定義查詢欄位內容（欄位請一律用大寫）
        public class SearchClass : ISearchClass
        {
            //農場ID
            public int? LDS_FARMID { get; set; }
            //溫室ID
            public int? LDS_LANDID { get; set; }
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
            //農場ID
            if (!string.IsNullOrEmpty(l_Search.LDS_FARMID.ToString()))
            {
                l_SQL = l_SQL + " AND m.LDS_FARMID = @LDS_FARMID ";
                e.ht.Add("@LDS_FARMID", new StructureSQLParameter(l_Search.LDS_FARMID, SqlDbType.Int));
            }
            //溫室ID
            if (!string.IsNullOrEmpty(l_Search.LDS_LANDID.ToString()))
            {
                l_SQL = l_SQL + " AND m.LDS_LANDID = @LDS_LANDID ";
                e.ht.Add("@LDS_LANDID", new StructureSQLParameter(l_Search.LDS_LANDID, SqlDbType.Int));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }
        #endregion
    }
}
