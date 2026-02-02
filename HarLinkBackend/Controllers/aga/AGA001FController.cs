using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using System.Data;

namespace HarLink.Controllers.aga
{
    /// <summary>
    /// 程式名稱: 作物及品種維護
    /// 系統代號: AGA001F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGA001FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGA001FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGA001FController")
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
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGA001F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select acb.*, ac.AC_CROPNAME as ACB_CROPNAME 
                    from AGACROPBREED acb
                    left outer join AGACROP ac on acb.ACB_CROPID=ac.AC_CROPID
                    where 1=1 
                    order by acb.CRT_DATE DESC  ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGACROPBREED",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "ACB_CROPID", "ACB_BREEDID" },
                notNullField = new string[] { "ACB_CROPID", "ACB_BREEDID", "ACB_BREEDNAME" },//不可空白欄位
                noEditButInsertField = new string[] { "ACB_CROPID", "ACB_BREEDID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "品種表",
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
                if (e.newRow["ACB_DELYN"] != null && e.newRow["ACB_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["ACB_DELYN"] = "Y";
                    e.newRow["ACB_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["ACB_DELYN"] = "N";
                }
            }
            if (e.status == enStatus.Edit)
            {
                if (e.newRow["ACB_DELYN"] != null && e.newRow["ACB_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["ACB_DELYN"] = "Y";
                    e.newRow["ACB_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["ACB_DELYN"] = "N";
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
            a_dr.masterRow.newRow["ACB_DELYN"] = "True";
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
            public string ACB_CROPID { get; set; }
            //品種
            public string ACB_BREEDNAME { get; set; }
            //是否刪除
            public bool ACB_DELYN { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            string l_SQL = "";
            //作物
            if (!string.IsNullOrEmpty(l_Search.ACB_CROPID))
            {
                l_SQL = l_SQL + " AND acb.ACB_CROPID = @ACB_CROPID ";
                e.ht.Add("@ACB_CROPID", new StructureSQLParameter(l_Search.ACB_CROPID, SqlDbType.NVarChar));
            }
            //品種
            if (!string.IsNullOrEmpty(l_Search.ACB_BREEDNAME))
            {
                l_SQL = l_SQL + " AND acb.ACB_BREEDNAME LIKE '%'+@ACB_BREEDNAME+'%' ";
                e.ht.Add("@ACB_BREEDNAME", new StructureSQLParameter(l_Search.ACB_BREEDNAME, SqlDbType.NVarChar));
            }
            //品種
            if (l_Search.ACB_DELYN)
            {
                l_SQL = l_SQL + " AND acb.ACB_DELYN = 'Y' ";
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select acb.*
                    from AGACROPBREED acb
                    where 1=1 
                    order by acb.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[1]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGACROPBREED",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "ACB_CROPID", "ACB_BREEDID" },
                    linkKey_M = new string[] { "ACB_CROPID", "ACB_BREEDID" },
                    linkKey = new string[] { "ACB_CROPID", "ACB_BREEDID" },
                    notNullField = new string[] { "ACB_CROPID", "ACB_BREEDID", "ACB_BREEDNAME"  },//不可空白欄位
                    noEditButInsertField = new string[] { "ACB_CROPID", "ACB_BREEDID" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
    }
}
