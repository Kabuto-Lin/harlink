using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using System.Collections;
using System.Data;
using System.Text;

namespace HarLink.Controllers.agb
{
    /// <summary>
    /// 程式名稱: 常用農藥
    /// 系統代號: AGB006F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGB006FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGB006FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGB006FController")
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

            if (!this.masterClass.opData.Tables.Contains("TAFTPEST_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTPEST_DL("TAFTPEST_DL", "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("CROP_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("APHIAPEST_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_APHIAPEST_DL("APHIAPEST_DL", "", ""));
            }
            this.addOpDataWithCom("WEIGHT_UNIT_DL", "WEIGHT_UNIT", '1');
            this.addOpDataWithCom("PEST_TYPE_DL", "PEST_TYPE", '1');
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(FARM_ID))
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                int.TryParse(FARM_ID, out int _FARM_ID);
                Hashtable a_HT = new Hashtable {
                        {
                            "@BF_CMP",
                            new StructureSQLParameter(user.CMP, SqlDbType.NVarChar)
                        },
                        {
                            "@BF_FARMID",
                            new StructureSQLParameter(_FARM_ID, SqlDbType.Int)
                        }
                    };
                string sql = @"
                        SELECT BF_CLASSSERNO
                        FROM AGBFARM WHERE BF_CMP=@BF_CMP AND BF_FARMID=@BF_FARMID;
                    ";
                DataTable opData = getOpData("FARM", sql, a_HT);
                string CLASSSERNO = string.Empty;
                if (opData != null && opData.Rows.Count > 0)
                {
                    CLASSSERNO = opData.Rows[0]["BF_CLASSSERNO"].ToString();
                }
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTPEST_DL("TAFTPEST_DL", CLASSSERNO, "Y"));
                this.masterClass.opData.Tables.Add(agbModel.GET_APHIAPEST_DL("APHIAPEST_DL", FARM_ID, ""));
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, FARM_ID, "Y"));
            }

            return this.doInitResult();
        }
        [HttpGet]
        [Route("GET_AGKAPHIAINSECT")]
        public IActionResult GET_AGKAPHIAINSECT([FromQuery] string ar_tab201, [FromQuery] string ar_tab204, [FromQuery] string ar_tab203)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            this.masterClass.opData.Tables.Add(agbModel.GET_AGKAPHIAINSECT("AGKAPHIAINSECT", ar_tab201, ar_tab204, ar_tab203));

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGB006F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select pm.*, bf.BF_FARMNAME as PM_FARMNAME
                    from AGBPESTICIDEM pm 
                    left outer join AGBFARM bf on pm.PM_FARMID=bf.BF_FARMID AND pm.PM_CMP=bf.BF_CMP 
                    where 1=1 
                    order by CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGBPESTICIDEM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[3] { "PM_CMP", "PM_FARMID", "PM_PESTNO" },
                notNullField = new string[4] { "PM_CMP", "PM_FARMID", "PM_PESTNO", "PM_PESTNAME" },//不可空白欄位
                noEditButInsertField = new string[3] { "PM_CMP", "PM_FARMID", "PM_PESTNO" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "常用農藥設定表",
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
                e.newRow["PM_CMP"] = user.CMP;
                if (e.newRow["PM_PESTNO"] != null && e.newRow["PM_PESTNO"].ToString() != "" && e.newRow["PM_PESTNO"].ToString() != "-1")
                {
                    e.newRow["PM_SELFYN"] = "N";
                }
                else
                {
                    SeqNumService seqNumService = new SeqNumService();
                    var cw_detailno = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agfpestm", "fpm_pestno", "O", "").FirstOrDefault().Value;
                    e.newRow["PM_PESTNO"] = cw_detailno;
                    e.newRow["PM_SELFYN"] = "Y";
                }

                foreach (var detail in e.details)
                {
                    foreach (var item in detail.rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["FPD_CMP"] = user.CMP;
                            item.newRow["FPD_FARMID"] = e.newRow["PM_FARMID"];
                            item.newRow["FPD_PESTNO"] = e.newRow["PM_PESTNO"];
                        }
                    }
                }
                if (e.newRow["PM_DELYN"] != null && e.newRow["PM_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["PM_DELYN"] = "Y";
                    e.newRow["PM_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["PM_DELYN"] = "N";
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                if (e.newRow["PM_PESTNO"] != null && e.newRow["PM_PESTNO"].ToString() != "" && e.newRow["PM_PESTNO"].ToString() != "-1")
                {
                    e.newRow["PM_SELFYN"] = "N";
                }
                else
                {
                    SeqNumService seqNumService = new SeqNumService();
                    var cw_detailno = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agfpestm", "fpm_pestno", "O", "").FirstOrDefault().Value;
                    e.newRow["PM_PESTNO"] = cw_detailno;
                    e.newRow["PM_SELFYN"] = "Y";
                }
                foreach (var detail in e.details)
                {
                    foreach (var item in detail.rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["FPD_CMP"] = user.CMP;
                            item.newRow["FPD_FARMID"] = e.newRow["PM_FARMID"];
                            item.newRow["FPD_PESTNO"] = e.newRow["PM_PESTNO"];
                        }
                    }
                }
                if (e.newRow["PM_DELYN"] != null && e.newRow["PM_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["PM_DELYN"] = "Y";
                    e.newRow["PM_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["PM_DELYN"] = "N";
                }
            }
            if (e.status == enStatus.Delete)
            {
            }
        }
        public decimal getNewId()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(PM_PESTNO),0)+1
                from AGBPESTICIDEM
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
            public string PM_CMP { get; set; }
            //農場名稱
            public string PM_FARMID { get; set; }
            //農藥名稱
            public string PM_PESTNAME { get; set; }
            //農藥普通名
            public string PM_APHIAPESTNAME { get; set; }
            //履歷農藥
            public int PM_TAFTPESTNO { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.PM_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.PM_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(pm.PM_CMP,'') = @PM_CMP)";
                e.ht.Add("@PM_CMP", new StructureSQLParameter(l_Search.PM_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.PM_FARMID))
            {
                int.TryParse(l_Search.PM_FARMID, out int PM_FARMID);
                l_SQL = l_SQL + " AND pm.PM_FARMID = @PM_FARMID ";
                e.ht.Add("@PM_FARMID", new StructureSQLParameter(PM_FARMID, SqlDbType.Int));
            }
            //農藥名稱
            if (!string.IsNullOrEmpty(l_Search.PM_PESTNAME))
            {
                l_SQL = l_SQL + " AND (IsNull(pm.PM_PESTNAME,'') like '%'+@PM_PESTNAME+'%'  )";
                e.ht.Add("@PM_PESTNAME", new StructureSQLParameter(l_Search.PM_PESTNAME, SqlDbType.NVarChar));
            }
            //農藥普通名
            if (!string.IsNullOrEmpty(l_Search.PM_APHIAPESTNAME))
            {
                l_SQL = l_SQL + " AND (IsNull(pm.PM_APHIAPESTNAME,'') like '%'+@PM_APHIAPESTNAME+'%'  )";
                e.ht.Add("@PM_APHIAPESTNAME", new StructureSQLParameter(l_Search.PM_APHIAPESTNAME, SqlDbType.NVarChar));
            }
            //履歷農藥
            if (l_Search.PM_TAFTPESTNO > 0)
            {
                l_SQL = l_SQL + " AND pm.PM_TAFTPESTNO = @PM_TAFTPESTNO ";
                e.ht.Add("@PM_TAFTPESTNO", new StructureSQLParameter(l_Search.PM_TAFTPESTNO, SqlDbType.Int));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select fpd.* 
                    from AGBPESTICIDED fpd 
                    where 1=1 
                    and FPD_CMP = @FPD_CMP 
                    and FPD_FARMID = @FPD_FARMID
                    and FPD_PESTNO = @FPD_PESTNO
                    order by FPD_CROPID ";

            //回傳Detail Object
            return new DetailClass[1]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGBPESTICIDED",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[3] { "FPD_CMP", "FPD_FARMID", "FPD_PESTNO" },
                    linkKey_M = new string[3] { "PM_CMP", "PM_FARMID", "PM_PESTNO" },
                    linkKey = new string[3] { "FPD_CMP", "FPD_FARMID", "FPD_PESTNO" },
                    notNullField = new string[3] { "FPD_CMP", "FPD_FARMID", "FPD_PESTNO" },//不可空白欄位
                    noEditButInsertField = new string[3] { "FPD_CMP", "FPD_FARMID", "FPD_PESTNO" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
    }
}
