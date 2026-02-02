using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using System.Data;

namespace HarLink.Controllers.aga
{
    /// <summary>
    /// 程式名稱: 期作維護
    /// 系統代號: AGA002F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGA002FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGA002FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGA002FController")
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

            this.masterClass.opData.Tables.Add(agbModel.GET_CROP_DL("CROPID_DL", "Y"));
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
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGA002F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select m.*, ac.AC_CROPNAME as AP_CROPNAME 
                    from AGAPERIOD m
                    left outer join AGACROP ac on m.AP_CROPID=ac.AC_CROPID
                    where 1=1 
                    order by m.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGAPERIOD",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "AP_CROPID", "AP_PERIODID" },
                notNullField = new string[] { "AP_CROPID", "AP_PERIODID", "AP_PERIODNAME" },//不可空白欄位
                noEditButInsertField = new string[] { "AP_CROPID", "AP_PERIODID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "期作表",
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
                if (e.newRow["AP_DELYN"] != null && e.newRow["AP_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["AP_DELYN"] = "Y";
                    e.newRow["AP_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["AP_DELYN"] = "N";
                }
            }
            if (e.status == enStatus.Edit)
            {
                if (e.newRow["AP_DELYN"] != null && e.newRow["AP_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["AP_DELYN"] = "Y";
                    e.newRow["AP_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["AP_DELYN"] = "N";
                }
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
            a_dr.masterRow.newRow["AP_DELYN"] = "True";
            return this.doPostResult(enStatus.Edit, a_dr);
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
            //作物
            public string AP_CROPID { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            string l_SQL = "";
            //作物
            if (!string.IsNullOrEmpty(l_Search.AP_CROPID))
            {
                l_SQL = l_SQL + " AND m.AP_CROPID = @AP_CROPID ";
                e.ht.Add("@AP_CROPID", new StructureSQLParameter(l_Search.AP_CROPID, SqlDbType.NVarChar));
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
