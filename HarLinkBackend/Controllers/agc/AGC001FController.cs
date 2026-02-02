using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core.Database;
using KSIKernel_Core;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Runtime.ConstrainedExecution;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using System.Collections;
using Microsoft.OpenApi.Models;
using static iTextSharp.text.pdf.AcroFields;

namespace HarLink.Controllers.agc
{
    /// <summary>
    /// 程式名稱: 栽培曆維護
    /// 系統代號: AGC001F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGC001FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGC001FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGC001FController")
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

            if (agbModel.IsAdmin(user))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_DL("FARMID_DL", user.CMP, "Y"));
            }
            else
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_DL("FARMID_DL", user.CMP, user.FARMERNO, "Y"));
            }

            if (!this.masterClass.opData.Tables.Contains("CROP_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, "", "Y"));
            }
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID, [FromQuery] string CROP_ID, [FromQuery] string OPERATIONTYPE_ID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            if (!string.IsNullOrEmpty(FARM_ID))
            {
                if (!this.masterClass.opData.Tables.Contains("CROP_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, FARM_ID, "Y"));
                }
                if (!string.IsNullOrEmpty(OPERATIONTYPE_ID) && !this.masterClass.opData.Tables.Contains("OPERATIONID_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_OPERATIONID_DL("OPERATIONID_DL", user.CMP, FARM_ID, OPERATIONTYPE_ID, "Y"));
                }
                if (!string.IsNullOrEmpty(CROP_ID))
                {
                    if (!this.masterClass.opData.Tables.Contains("OPERATIONTYPEID_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_OPERATIONTYPEID_DL("OPERATIONTYPEID_DL", user.CMP, FARM_ID, CROP_ID, ""));
                    }
                }
            }

            if (!string.IsNullOrEmpty(CROP_ID))
            {
                if (!this.masterClass.opData.Tables.Contains("GROWTHPERIOD_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_GROWTHPERIOD_DL("GROWTHPERIOD_DL", CROP_ID, "Y"));
                }
            }

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGC001F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct M.* 
                    , bf.BF_FARMNAME as WSM_FARMNAME 
                    , bc.BC_CROPNAME as WSM_CROPNAME 
                    from AGCWORKSCHEDULEM M  
                    left outer join AGBFARM bf on M.WSM_FARMID=bf.BF_FARMID AND M.WSM_CMP=bf.BF_CMP 
                    left outer join AGBCROP bc on M.WSM_CROPID=bc.BC_CROPID AND M.WSM_CMP=bc.BC_CMP 
                    where 1=1 
                    order by M.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGCWORKSCHEDULEM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "WSM_CMP", "WSM_WORKSCHEDULENO", "WSM_FARMID", "WSM_CROPID" },
                notNullField = new string[] { "WSM_CMP", "WSM_WORKSCHEDULENO", "WSM_FARMID", "WSM_CROPID", "WSM_WORKSCHEDULENAME" },//不可空白欄位
                noEditButInsertField = new string[] { "WSM_CMP", "WSM_WORKSCHEDULENO", "WSM_FARMID", "WSM_CROPID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "栽培曆維護表",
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
                e.newRow["WSM_CMP"] = user.CMP;
                int WSM_WORKSCHEDULENO = Decimal.ToInt32(getNewID());
                e.newRow["WSM_WORKSCHEDULENO"] = WSM_WORKSCHEDULENO;
                if (e.newRow["WSM_MEMO"] == null)
                {
                    e.newRow["WSM_MEMO"] = "";
                }

                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["WSO_CMP"] = user.CMP;
                        item.newRow["WSO_FARMID"] = e.newRow["WSM_FARMID"];
                        item.newRow["WSO_CROPID"] = e.newRow["WSM_CROPID"];
                        item.newRow["WSO_WORKSCHEDULENO"] = WSM_WORKSCHEDULENO;
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["WSM_CMP"] = user.CMP;
                int.TryParse(e.newRow["WSM_WORKSCHEDULENO"].ToString(), out int WSM_WORKSCHEDULENO);
                if (e.newRow["WSM_MEMO"] == null)
                {
                    e.newRow["WSM_MEMO"] = "";
                }

                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["WSO_CMP"] = user.CMP;
                        item.newRow["WSO_FARMID"] = e.newRow["WSM_FARMID"];
                        item.newRow["WSO_CROPID"] = e.newRow["WSM_CROPID"];
                        item.newRow["WSO_WORKSCHEDULENO"] = WSM_WORKSCHEDULENO;
                    }
                }
            }
            if (e.status == enStatus.Delete)
            {
            }
        }
        public decimal getNewID()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(WSM_WORKSCHEDULENO),0)+1
                from AGCWORKSCHEDULEM
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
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
            public string WSM_CMP { get; set; }
            //農場名稱
            public string WSM_FARMID { get; set; }
            //作物名稱
            public string WSM_CROPID { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.WSM_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.WSM_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(M.WSM_CMP,'') = @WSM_CMP)";
                e.ht.Add("@WSM_CMP", new StructureSQLParameter(l_Search.WSM_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.WSM_FARMID))
            {
                int.TryParse(l_Search.WSM_FARMID, out int WSM_FARMID);
                l_SQL = l_SQL + " AND M.WSM_FARMID = @WSM_FARMID ";
                e.ht.Add("@WSM_FARMID", new StructureSQLParameter(WSM_FARMID, SqlDbType.Int));
            }
            //作物名稱
            if (!string.IsNullOrEmpty(l_Search.WSM_CROPID))
            {
                l_SQL = l_SQL + " AND M.WSM_CROPID = @WSM_CROPID ";
                e.ht.Add("@WSM_CROPID", new StructureSQLParameter(l_Search.WSM_CROPID, SqlDbType.NVarChar));
            }
            
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL 
            string l_SQL_D = @" 
                SELECT distinct M.*, TT.TT_OPERATIONNAME AS WSO_OPERATIONNAME 
                FROM AGCWORKSCHEDULEOPERATIOND M 
                left outer join AGCWORKSCHEDULEM WSM ON M.WSO_WORKSCHEDULENO=WSM.WSM_WORKSCHEDULENO AND M.WSO_CMP=WSM.WSM_CMP 
                left outer join AGTTAFTOPOPERATION TT ON M.WSO_OPERATIONID=TT.TT_OPERATIONID 
                WHERE 1=1 
                AND WSO_WORKSCHEDULENO = @WSO_WORKSCHEDULENO ";

            //回傳Detail Object
            return new DetailClass[]
            {
		        //Detail 1
		        new DetailClass()
                {
                    tableName = "AGCWORKSCHEDULEOPERATIOND",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "WSO_CMP", "WSO_FARMID", "WSO_CROPID", "WSO_WORKSCHEDULENO", "WSO_GROWTHPERIODID", "WSO_OPERATIONID"},
                    linkKey_M = new string[] { "WSM_WORKSCHEDULENO" },
                    linkKey = new string[] { "WSO_WORKSCHEDULENO" },
                    notNullField = new string[] { "WSO_CMP", "WSO_FARMID", "WSO_CROPID", "WSO_WORKSCHEDULENO", "WSO_GROWTHPERIODID", "WSO_OPERATIONID", "WSO_OPERATIONTYPEID"},//不可空白欄位
			        noEditButInsertField = new string[] { "WSO_CMP", "WSO_FARMID", "WSO_CROPID", "WSO_WORKSCHEDULENO", "WSO_GROWTHPERIODID", "WSO_OPERATIONID", "WSO_OPERATIONTYPEID"}, //不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        },
            };
        }
    }
}
