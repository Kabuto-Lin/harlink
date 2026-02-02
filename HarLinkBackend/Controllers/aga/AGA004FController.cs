using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using System.Data;

namespace HarLink.Controllers.aga
{
    /// <summary>
    /// 程式名稱: 栽培氣象條件維護
    /// 系統代號: AGA004F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGA004FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGA004FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGA004FController")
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
        public IActionResult DL([FromQuery] string CROP_ID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(CROP_ID))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_BREED_DL("BREED_DL", CROP_ID, "Y"));
                this.masterClass.opData.Tables.Add(agbModel.GET_PERIOD_DL("PERIOD_DL", CROP_ID, "Y"));
                this.masterClass.opData.Tables.Add(agbModel.GET_GROWTHPERIOD_DL("GROWTHPERIOD_DL", CROP_ID, "Y"));
                this.masterClass.opData.Tables.Add(agbModel.GET_GROWTHPERIOD_DL("GROWTHPERIOD", CROP_ID));
            }

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGA004F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                SELECT CW.*, AC.AC_CROPNAME AS CW_CROPNAME, ACB.ACB_BREEDNAME AS CW_BREEDNAME 
                      FROM AGACROPWEATHERM CW
                      JOIN AGACROP AC ON CW_CROPID=AC_CROPID
                      JOIN AGACROPBREED ACB ON ACB_CROPID=CW_CROPID AND CW_BREEDNO=ACB_BREEDID
                    WHERE 1=1 
                    ORDER BY CW.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGACROPWEATHERM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "CW_ITEMNO", "CW_CROPID", "CW_BREEDNO" },
                notNullField = new string[] { "CW_ITEMNO", "CW_CROPID", "CW_BREEDNO" },//不可空白欄位
                noEditButInsertField = new string[] { "CW_ITEMNO", "CW_CROPID", "CW_BREEDNO" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "栽培氣象條件表",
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
                SeqNumService seqNumService = new SeqNumService();
                var cw_detailno = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGA", "agacropweather", "cw_detailno", "AGA004F", "").FirstOrDefault().Value;
                e.newRow["CW_ITEMNO"] = cw_detailno.ToString();
                if (e.newRow["CW_DELYN"] != null && e.newRow["CW_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CW_DELYN"] = "Y";
                    e.newRow["CW_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["CW_DELYN"] = "N";
                }
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CWP_CROPID"] = e.newRow["CW_CROPID"].ToString();
                        item.newRow["CWP_BREEDNO"] = e.newRow["CW_BREEDNO"].ToString();
                        item.newRow["CWP_ITEMNO"] = e.newRow["CW_ITEMNO"].ToString();
                        int CWP_PERIODID = 0;
                        if (item.newRow["CWP_PERIODID"] != null)
                        {
                            int.TryParse(item.newRow["CWP_PERIODID"].ToString(), out CWP_PERIODID);
                        }
                        item.newRow["CWP_PERIODID"] = CWP_PERIODID;
                    }
                }
                foreach (var item in e.details[1].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CWV_CROPID"] = e.newRow["CW_CROPID"].ToString();
                        item.newRow["CWV_BREEDNO"] = e.newRow["CW_BREEDNO"].ToString();
                        item.newRow["CWV_ITEMNO"] = e.newRow["CW_ITEMNO"].ToString();
                        if (item.newRow["CWV_DISPLAYYN"] != null && item.newRow["CWV_DISPLAYYN"].ToString()!.Equals("True"))
                        {
                            item.newRow["CWV_DISPLAYYN"] = "Y";
                        }
                        else
                        {
                            item.newRow["CWV_DISPLAYYN"] = "N";
                        }
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                if (e.newRow["CW_DELYN"] != null && e.newRow["CW_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CW_DELYN"] = "Y";
                    e.newRow["CW_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["CW_DELYN"] = "N";
                }
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CWP_CROPID"] = e.newRow["CW_CROPID"].ToString();
                        item.newRow["CWP_BREEDNO"] = e.newRow["CW_BREEDNO"].ToString();
                        item.newRow["CWP_ITEMNO"] = e.newRow["CW_ITEMNO"].ToString();
                        int CWP_PERIODID = 0;
                        if (item.newRow["CWP_PERIODID"] != null)
                        {
                            int.TryParse(item.newRow["CWP_PERIODID"].ToString(), out CWP_PERIODID);
                        }
                        item.newRow["CWP_PERIODID"] = CWP_PERIODID;
                    }
                }
                foreach (var item in e.details[1].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CWV_CROPID"] = e.newRow["CW_CROPID"].ToString();
                        item.newRow["CWV_BREEDNO"] = e.newRow["CW_BREEDNO"].ToString();
                        item.newRow["CWV_ITEMNO"] = e.newRow["CW_ITEMNO"].ToString();
                        if (item.newRow["CWV_DISPLAYYN"] != null && item.newRow["CWV_DISPLAYYN"].ToString()!.Equals("True"))
                        {
                            item.newRow["CWV_DISPLAYYN"] = "Y";
                        }
                        else
                        {
                            item.newRow["CWV_DISPLAYYN"] = "N";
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
            a_dr.masterRow.newRow["CW_DELYN"] = "True";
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
            public string CW_CROPID { get; set; }
            //品種
            public string CW_BREEDNAME { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            string l_SQL = "";
            //作物
            if (!string.IsNullOrEmpty(l_Search.CW_CROPID))
            {
                l_SQL = l_SQL + " AND CW_CROPID = @CW_CROPID ";
                e.ht.Add("@CW_CROPID", new StructureSQLParameter(l_Search.CW_CROPID, SqlDbType.NVarChar));
            }
            //品種
            if (!string.IsNullOrEmpty(l_Search.CW_BREEDNAME))
            {
                l_SQL = l_SQL + " AND ACB.ACB_BREEDNAME LIKE '%'+@CW_BREEDNAME+'%' ";
                e.ht.Add("@CW_BREEDNAME", new StructureSQLParameter(l_Search.CW_BREEDNAME, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select m.*
                    from AGACROPWEATHERPERIODD m
                    where 1=1 
                    and CWP_CROPID = @CWP_CROPID 
                    and CWP_BREEDNO = @CWP_BREEDNO 
                    and CWP_ITEMNO = @CWP_ITEMNO 
                    order by m.CRT_DATE DESC ";

            string l_SQL_D2 = @"
                select m.*
                    from AGACROPWEATHERVALUED2 m
                    where 1=1 
                    and CWV_CROPID = @CWV_CROPID 
                    and CWV_BREEDNO = @CWV_BREEDNO 
                    and CWV_ITEMNO = @CWV_ITEMNO 
                    order by m.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGACROPWEATHERPERIODD",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "CWP_CROPID", "CWP_BREEDNO", "CWP_ITEMNO", "CWP_PERIODID" },
                    linkKey_M = new string[] { "CW_CROPID", "CW_BREEDNO", "CW_ITEMNO" },
                    linkKey = new string[] { "CWP_CROPID", "CWP_BREEDNO", "CWP_ITEMNO" },
                    notNullField = new string[] { "CWP_CROPID", "CWP_BREEDNO", "CWP_ITEMNO", "CWP_PERIODID"  },//不可空白欄位
                    noEditButInsertField = new string[] {"CWP_CROPID", "CWP_BREEDNO", "CWP_ITEMNO" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                },
                new DetailClass()
                {
                    tableName = "AGACROPWEATHERVALUED2",
                    sQL = l_SQL_D2.ToString(),
                    keyField = new string[] { "CWV_CROPID", "CWV_BREEDNO", "CWV_ITEMNO", "CWV_GROWTHPERIODID" },
                    linkKey_M = new string[] { "CW_CROPID", "CW_BREEDNO", "CW_ITEMNO" },
                    linkKey = new string[] { "CWV_CROPID", "CWV_BREEDNO", "CWV_ITEMNO" },
                    notNullField = new string[] { "CWV_CROPID", "CWV_BREEDNO", "CWV_ITEMNO", "CWV_GROWTHPERIODID", "CWV_VALUE" },//不可空白欄位
                    noEditButInsertField = new string[] { "CWV_CROPID", "CWV_BREEDNO", "CWV_ITEMNO", "CWV_GROWTHPERIODID" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
    }
}
