using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using System.Data;

namespace HarLink.Controllers.aga
{
    /// <summary>
    /// 程式名稱: 生育期維護
    /// 系統代號: AGA003F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGA003FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGA003FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGA003FController")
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
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGA003F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select m.*
                    from AGACROP m
                    where 1=1 
                    order by m.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGACROP",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "AC_CROPID", "AC_CROPNAME" },
                notNullField = new string[] { "AC_CROPID", "AC_CROPNAME" },//不可空白欄位
                noEditButInsertField = new string[] { "AC_CROPID", "AC_CROPNAME" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "生育期表",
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
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["GP_DELYN"] = e.newRow["AC_CROPID"].ToString();
                        if (item.newRow["GP_DELYN"] != null && item.newRow["GP_DELYN"].ToString()!.Equals("True"))
                        {
                            item.newRow["GP_DELYN"] = "Y";
                            item.newRow["GP_DELDATE"] = DateTime.Now;
                        }
                        else
                        {
                            item.newRow["GP_DELYN"] = "N";
                        }
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["GP_DELYN"] = e.newRow["AC_CROPID"].ToString();
                        if (item.newRow["GP_DELYN"] != null && item.newRow["GP_DELYN"].ToString()!.Equals("True"))
                        {
                            item.newRow["GP_DELYN"] = "Y";
                            item.newRow["GP_DELDATE"] = DateTime.Now;
                        }
                        else
                        {
                            item.newRow["GP_DELYN"] = "N";
                        }
                    }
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
            a_dr.masterRow.newRow["GP_DELYN"] = "True";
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
            public string AC_CROPID { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            string l_SQL = "";
            //作物
            if (!string.IsNullOrEmpty(l_Search.AC_CROPID))
            {
                l_SQL = l_SQL + " AND m.AC_CROPID = @AC_CROPID ";
                e.ht.Add("@AC_CROPID", new StructureSQLParameter(l_Search.AC_CROPID, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select m.*
                    from AGAGROWTHPERIOD m
                    where 1=1 
                    and GP_CROPID = @GP_CROPID 
                    order by CASE WHEN m.GP_SORTNO IS NULL THEN 1 ELSE 0 END, m.GP_SORTNO ";

            //回傳Detail Object
            return new DetailClass[1]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGAGROWTHPERIOD",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "GP_CROPID", "GP_GROWTHPERIODID" },
                    linkKey_M = new string[] { "AC_CROPID" },
                    linkKey = new string[] { "GP_CROPID" },
                    notNullField = new string[] { "GP_CROPID", "GP_GROWTHPERIODID", "GP_GROWTHPERIODNAME"  },//不可空白欄位
                    noEditButInsertField = new string[] { "GP_CROPID", "GP_GROWTHPERIODID" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
    }
}
