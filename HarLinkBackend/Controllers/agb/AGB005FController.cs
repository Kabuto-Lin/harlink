using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using System.Collections;
using System.Data;
using static iTextSharp.text.pdf.AcroFields;

namespace HarLink.Controllers.agb
{
    /// <summary>
    /// 程式名稱: 常用肥料
    /// 系統代號: AGB005F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGB005FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGB005FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGB005FController")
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

            if (!this.masterClass.opData.Tables.Contains("TAFTBRAND_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTBRAND_DL("TAFTBRAND_DL", "", "Y"));
            }

            this.addOpDataWithCom("WEIGHT_UNIT_DL", "WEIGHT_UNIT", '1');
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
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTBRAND_DL("TAFTBRAND_DL", CLASSSERNO, "Y"));
            }

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGB005F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select bra.*, bf.BF_FARMNAME as BRA_FARMNAME
                    from AGBBRAND bra 
                    left outer join AGBFARM bf on bra.BRA_FARMID=bf.BF_FARMID AND bra.BRA_CMP=bf.BF_CMP 
                    where 1=1 
                    order by CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGBBRAND",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[2] { "BRA_CMP", "BRA_BRANDNO" },
                notNullField = new string[4] { "BRA_CMP", "BRA_BRANDNO", "BRA_BRANDNAME", "BRA_DELYN" },//不可空白欄位
                noEditButInsertField = new string[3] { "BRA_CMP", "BRA_FARMID", "BRA_BRANDNO" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "常用肥料設定表",
                OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                encryptKeyName = "AES256key"
            };
        }

        [HttpGet]
        [Route("CHECKDEL")]
        public IActionResult CHECKDEL([FromQuery] string BRANDNO)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(BRANDNO))
            {
                Hashtable a_HT = new Hashtable {
                        {
                            "@BRANDNO",
                            new StructureSQLParameter(BRANDNO, SqlDbType.NVarChar)
                        }
                    };
                string sql = @"
                        SELECT cbom_brandno
                        FROM agfcropbatchoperationmateriald WHERE cbom_brandno=@BRANDNO;
                    ";
                this.masterClass.opData.Tables.Add(getOpData("AGFCROPBATCHOPERATIONMATERIALD", sql, a_HT));
                sql = @"
                        SELECT cpd_brandno
                        FROM agbcropprescriptiond WHERE cpd_brandno=@BRANDNO;
                    ";
                this.masterClass.opData.Tables.Add(getOpData("AGBCROPPRESCRIPTIOND", sql, a_HT));
            }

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
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["BRA_CMP"] = user.CMP;
                string _BRA_TAFTBRANDNO = "0";
                if (e.newRow.ContainsKey("BRA_TAFTBRANDNO") && e.newRow["BRA_TAFTBRANDNO"] != null)
                {
                    _BRA_TAFTBRANDNO = e.newRow["BRA_TAFTBRANDNO"].ToString();
                }
                if (_BRA_TAFTBRANDNO != "0")
                {
                    e.newRow["BRA_TAFTBRANDNO"] = _BRA_TAFTBRANDNO;
                }
                else
                {
                    e.newRow["BRA_TAFTBRANDNO"] = null;
                }
                int.TryParse(_BRA_TAFTBRANDNO, out int BRA_TAFTBRANDNO);
                Hashtable a_HT = new Hashtable {
                {
                    "@BRA_TAFTBRANDNO",
                    new StructureSQLParameter(BRA_TAFTBRANDNO, SqlDbType.Int)
                } };
                string sql = @"
                    SELECT *
                      FROM agttaftbrand tba
                      WHERE 1=1 AND tba.TBA_BRANDNO = @BRA_TAFTBRANDNO;
                ";
                DataTable opData = getOpData("TAFTBRAND", sql, a_HT);
                if (opData != null && opData.Rows.Count > 0)
                {
                    e.newRow["BRA_TAFTBRANDID"] = opData.Rows[0]["TBA_BRANDID"].ToString();
                    e.newRow["BRA_TGAPBRANDNAME"] = opData.Rows[0]["TBA_BRANDNAME"].ToString();
                    e.newRow["BRA_BRANDNO"] = BRA_TAFTBRANDNO;
                }
                else
                {
                    SeqNumService seqNumService = new SeqNumService();
                    var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agdbrand", "fbra_brandno", "", "").FirstOrDefault().Value;
                    int.TryParse(result.ToString(), out int fbra_brandno);
                    e.newRow["BRA_TAFTBRANDID"] = "";
                    e.newRow["BRA_TGAPBRANDNAME"] = "";
                    e.newRow["BRA_BRANDNO"] = fbra_brandno;
                }
                if (e.newRow["BRA_DELYN"] != null && e.newRow["BRA_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["BRA_DELYN"] = "Y";
                    e.newRow["BRA_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["BRA_DELYN"] = "N";
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["BRA_CMP"] = user.CMP;
                string _BRA_TAFTBRANDNO = "0";
                if (e.newRow.ContainsKey("BRA_TAFTBRANDNO") && e.newRow["BRA_TAFTBRANDNO"] != null)
                {
                    _BRA_TAFTBRANDNO = e.newRow["BRA_TAFTBRANDNO"].ToString();
                }
                if (_BRA_TAFTBRANDNO != "0")
                {
                    e.newRow["BRA_TAFTBRANDNO"] = _BRA_TAFTBRANDNO;
                }
                else
                {
                    e.newRow["BRA_TAFTBRANDNO"] = null;
                }
                int.TryParse(_BRA_TAFTBRANDNO, out int BRA_TAFTBRANDNO);
                Hashtable a_HT = new Hashtable {
                {
                    "@BRA_TAFTBRANDNO",
                    new StructureSQLParameter(BRA_TAFTBRANDNO, SqlDbType.Int)
                } };
                string sql = @"
                    SELECT *
                      FROM agttaftbrand tba
                      WHERE 1=1 AND tba.TBA_BRANDNO = @BRA_TAFTBRANDNO;
                ";
                DataTable opData = getOpData("TAFTBRAND", sql, a_HT);
                if (opData != null && opData.Rows.Count > 0)
                {
                    e.newRow["BRA_TAFTBRANDID"] = opData.Rows[0]["TBA_BRANDID"].ToString();
                    e.newRow["BRA_TGAPBRANDNAME"] = opData.Rows[0]["TBA_BRANDNAME"].ToString();
                    e.newRow["BRA_BRANDNO"] = BRA_TAFTBRANDNO;
                }
                else
                {
                    SeqNumService seqNumService = new SeqNumService();
                    var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agdbrand", "fbra_brandno", "", "").FirstOrDefault().Value;
                    int.TryParse(result.ToString(), out int fbra_brandno);
                    e.newRow["BRA_TAFTBRANDID"] = "";
                    e.newRow["BRA_TGAPBRANDNAME"] = "";
                    e.newRow["BRA_BRANDNO"] = fbra_brandno;
                }
                if (e.newRow["BRA_DELYN"] != null && e.newRow["BRA_DELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["BRA_DELYN"] = "Y";
                    e.newRow["BRA_DELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["BRA_DELYN"] = "N";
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
            public string BRA_CMP { get; set; }
            //農場名稱
            public string BRA_FARMID { get; set; }
            //農場名稱
            public string BRA_BRANDNAME { get; set; }
            //農場名稱
            public int BRA_TAFTBRANDNO { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.BRA_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.BRA_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(bra.BRA_CMP,'') = @BRA_CMP)";
                e.ht.Add("@BRA_CMP", new StructureSQLParameter(l_Search.BRA_CMP, SqlDbType.NVarChar));
            }
            //肥料名稱
            if (!string.IsNullOrEmpty(l_Search.BRA_FARMID))
            {
                int.TryParse(l_Search.BRA_FARMID, out int BRA_FARMID);
                l_SQL = l_SQL + " AND bra.BRA_FARMID = @BRA_FARMID ";
                e.ht.Add("@BRA_FARMID", new StructureSQLParameter(BRA_FARMID, SqlDbType.Int));
            }
            //肥料名稱
            if (!string.IsNullOrEmpty(l_Search.BRA_BRANDNAME))
            {
                l_SQL = l_SQL + " AND (IsNull(bra.BRA_BRANDNAME,'') like '%'+@BRA_BRANDNAME+'%'  )";
                e.ht.Add("@BRA_BRANDNAME", new StructureSQLParameter(l_Search.BRA_BRANDNAME, SqlDbType.NVarChar));
            }
            //肥料名稱
            if (l_Search.BRA_TAFTBRANDNO != 0)
            {
                l_SQL = l_SQL + " AND bra.BRA_TAFTBRANDNO = @BRA_TAFTBRANDNO ";
                e.ht.Add("@BRA_TAFTBRANDNO", new StructureSQLParameter(l_Search.BRA_TAFTBRANDNO, SqlDbType.Int));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select bra.* 
                    from AGBBRAND bra 
                    where 1=1 
                    and BRA_CMP = @BRA_CMP 
                    and BRA_BRANDNO = @BRA_BRANDNO
                    order by CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[1]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGBBRAND",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[2] { "BRA_CMP", "BRA_BRANDNO" },
                    linkKey_M = new string[2] { "BRA_CMP", "BRA_BRANDNO" },
                    linkKey = new string[2] { "BRA_CMP", "BRA_BRANDNO" },
                    notNullField = new string[4] { "BRA_CMP", "BRA_BRANDNO", "BRA_BRANDNAME", "BRA_DELYN" },//不可空白欄位
                    noEditButInsertField = new string[3] { "BRA_CMP", "BRA_FARMID", "BRA_BRANDNO" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
    }
}
