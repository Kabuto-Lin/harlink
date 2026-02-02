using HarLink.App_Libs;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using System.Collections;
using System.Data;

namespace HarLink.Controllers.SYS
{
    /// <summary>
    /// 程式名稱: 系統通知
    /// 系統代號: SYSNOTICE
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class SYSNOTICEController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public SYSNOTICEController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "SYSNOTICEController")
        {
            _httpContextAccessor = httpContextAccessor;
        }

        [HttpGet]
        [Route("Init")]
        public IActionResult Init()
        {
            //遮罩程式須加
            Searched += l_Master_Searched;

            Searching += l_Master_Searching; //加入查詢條件
            Initialing += l_Master_Initialing; //加入下拉元件

            return doInitResult();
        }
        void l_Master_Initialing(object sender, EventArgs e)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL()
        {
            Searched += l_Master_Searched;

            Searching += l_Master_Searching; //加入查詢條件
            Initialing += l_Master_Initialing; //加入下拉元件

            return doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "SYSNOTICE", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select M.* 
                    from SYSNOTICE M
                    where 1=1 
                    order by M.CRT_DATE DESC  ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "SYSNOTICE",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "CMP", "FARMID", "NOTICEID", "ALERTID" },
                notNullField = new string[] { "CMP", "FARMID", "NOTICEID", "ALERTID" },//不可空白欄位
                noEditButInsertField = new string[] { "CMP", "FARMID", "NOTICEID", "ALERTID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "系統通知表",
                OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                encryptKeyName = "AES256key"
            };
        }

        [HttpGet]
        [Route("Read")]
        public IActionResult Read([FromQuery] string NOTICEID)
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "Read");
            try
            {
                string l_SQL = @"
                    UPDATE SYSNOTICE
                       SET READYN = @READYN
                          ,[upd_no] = @upd_no
                          ,[upd_date] = @upd_date
                          ,[upd_ip] = @upd_ip
                     WHERE NOTICEID = @NOTICEID
                ";

                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                DBController l_dbc = new DBController();
                Hashtable l_ht = new Hashtable();
                l_ht.Clear();
                l_ht.Add("@READYN", new StructureSQLParameter("y", SqlDbType.NVarChar));
                int.TryParse(NOTICEID, out int _NOTICEID);
                l_ht.Add("@NOTICEID", new StructureSQLParameter(_NOTICEID, SqlDbType.Int));
                l_ht.Add("@upd_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                var ipAddress = GetHttpContextIP();
                l_ht.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
                string msg = l_dbc.DbExecuteScalar_Str(l_SQL, l_ht);

                myLogger.WriteLog(LogType.Info, "[SendAlert] 成功");
                return Ok("成功");
            }
            catch (System.Exception e)
            {
                myLogger.WriteLog(LogType.Info, "[SendAlert] 錯誤：" + e.Message);
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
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
            Searching += l_Master_Searching; //加入查詢條件
            return doSearchResult(a_Search);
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
            Posting += l_Master_Posting;
            return doPostResult(enStatus.Insert, a_dr);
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
            Posting += l_Master_Posting;
            return doPostResult(enStatus.Edit, a_dr);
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
            return doPostResult(enStatus.Edit, a_dr);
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
            return doGetDetailResult(a_dr);
        }

        //定義查詢欄位內容（欄位請一律用大寫）
        public class SearchClass : ISearchClass
        {
            //是否
            public string READYN { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            string l_SQL = "";
            //是否
            if (!string.IsNullOrEmpty(l_Search.READYN))
            {
                l_SQL = l_SQL + " AND M.READYN = @READYN ";
                e.ht.Add("@READYN", new StructureSQLParameter(l_Search.READYN, SqlDbType.NVarChar));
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
            {
            };
        }
    }
}
