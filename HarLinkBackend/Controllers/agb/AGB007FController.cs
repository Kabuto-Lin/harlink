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
using System.Xml.Linq;
using static iTextSharp.text.pdf.AcroFields;
using FastReport.Export.Dbf;

namespace HarLink.Controllers.agf
{
    /// <summary>
    /// 程式名稱: 處方籤維護
    /// 系統代號: AGB007F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGB007FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGB007FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGB007FController")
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
            if (!this.masterClass.opData.Tables.Contains("BRAND_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_AGB007F_BRAND_DL("BRAND_DL", user.CMP, ""));
            }
            if (!this.masterClass.opData.Tables.Contains("PEST_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_AGB007F_PEST_DL("PEST_DL", user.CMP, "", ""));
            }

            addOpDataWithCom("PRESCRIPTION_TYPE_DL", "PRESCRIPTION_TYPE", '1', "Y");
            addOpDataWithCom("PEST_TYPE_DL", "PEST_TYPE", '1');
            addOpDataWithCom("WEIGHT_UNIT_DL", "WEIGHT_UNIT", '1');
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID, [FromQuery] string CROP_ID, [FromQuery] string PEST_NO)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(FARM_ID))
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                if (!this.masterClass.opData.Tables.Contains("CROP_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, FARM_ID, "Y"));
                }
                if (!this.masterClass.opData.Tables.Contains("BRAND_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_AGB007F_BRAND_DL("BRAND_DL", user.CMP, FARM_ID));
                }
                if (!string.IsNullOrEmpty(CROP_ID))
                {
                    if (!this.masterClass.opData.Tables.Contains("PEST_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_AGB007F_PEST_DL("PEST_DL", user.CMP, FARM_ID, CROP_ID));
                    }
                }
            }
            if (!string.IsNullOrEmpty(CROP_ID))
            {
                if (!string.IsNullOrEmpty(PEST_NO))
                {
                    string[] pestnos = PEST_NO.Split("_");
                    if (!this.masterClass.opData.Tables.Contains("APHIAINSECT_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_APHIAINSECT_DL("APHIAINSECT_DL", CROP_ID, pestnos, "Y"));
                    }
                }
            }

            return this.doInitResult();
        }
        [HttpGet]
        [Route("GET_AGKAPHIAINSECT")]
        public IActionResult GET_AGKAPHIAINSECT([FromQuery] string PEST_NO)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            DBController l_dbc = new DBController();
            DataTable l_dt = new DataTable();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT PM_APHIAPESTNO,PM_PESTAMT,PM_PTYPEID
                FROM agbpesticidem
                WHERE PM_PESTNO=@pestno;
                ";

            l_ht.Clear();
            l_ht.Add("@pestno", new StructureSQLParameter(PEST_NO, SqlDbType.NVarChar));
            l_dt = l_dbc.FillDataTable(sql, l_ht);

            string tab201 = "";
            string tab203 = "";
            string tab204 = "";
            if (l_dt != null && l_dt.Rows.Count > 0)
            {
                tab201 = l_dt.Rows[0]["PM_APHIAPESTNO"].ToString();
                tab203 = l_dt.Rows[0]["PM_PTYPEID"].ToString();
                tab204 = l_dt.Rows[0]["PM_PESTAMT"].ToString();
            }
            this.masterClass.opData.Tables.Add(agbModel.GET_AGKAPHIAINSECT("AGKAPHIAINSECT", tab201, tab204, tab203));

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGB007F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct cpm.*
                    , bf.BF_FARMNAME as CPM_FARMNAME
                    , bc.BC_CROPNAME as CPM_CROPNAME
                    from AGBCROPPRESCRIPTIONM cpm 
                    left outer join AGBFARM bf on cpm.CPM_FARMID=bf.BF_FARMID AND cpm.CPM_CMP=bf.BF_CMP 
                    left outer join AGBCROP bc on cpm.CPM_CROPID=bc.BC_CROPID AND cpm.CPM_CMP=bc.BC_CMP 
                    where 1=1 
                    order by cpm.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGBCROPPRESCRIPTIONM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "CPM_CMP", "CPM_PRESCRIPTIONNO", "CPM_FARMID" },
                notNullField = new string[] { "CPM_CMP", "CPM_PRESCRIPTIONNO", "CPM_FARMID", "CPM_PRESCRIPTIONNAME", "CPM_PRESCRIPTIONTYPE", "CPM_CROPID" },//不可空白欄位
                noEditButInsertField = new string[] { "CPM_CMP", "CPM_PRESCRIPTIONNO", "CPM_FARMID", "CPM_PRESCRIPTIONTYPE" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "處方籤維護表",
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
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            SeqNumService seqNumService = new SeqNumService();
            if (e.status == enStatus.Insert)
            {
                e.newRow["CPM_CMP"] = user.CMP;
                var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbcropprescriptionm", "cpm_prescriptionno", "O", "").FirstOrDefault().Value;
                int prescriptionno = int.Parse(result.ToString());
                e.newRow["CPM_PRESCRIPTIONNO"] = prescriptionno;

                if (e.newRow["CPM_MEMO"] == null || e.newRow["CPM_MEMO"] == DBNull.Value || e.newRow["CPM_MEMO"].ToString() == "")
                {
                    e.newRow["CPM_MEMO"] = "";
                }

                int CPD_ITEMNO = Decimal.ToInt32(getNewITEMNO());
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CPD_CMP"] = user.CMP;
                        item.newRow["CPD_FARMID"] = e.newRow["CPM_FARMID"];
                        item.newRow["CPD_PRESCRIPTIONNO"] = prescriptionno;
                        item.newRow["CPD_ITEMNO"] = CPD_ITEMNO;
                        CPD_ITEMNO++;
                        if (e.newRow["CPM_PRESCRIPTIONTYPE"] != null && e.newRow["CPM_PRESCRIPTIONTYPE"] != DBNull.Value && e.newRow["CPM_PRESCRIPTIONTYPE"].ToString() != "")
                        {
                            if (e.newRow["CPM_PRESCRIPTIONTYPE"].ToString() == "1" && item.newRow["CPD_PESTNO"] != null && item.newRow["CPD_PESTNO"] != DBNull.Value && item.newRow["CPD_PESTNO"].ToString() != "")
                            {
                                item.newRow["CPD_PESTBRANDNO"] = item.newRow["CPD_PESTNO"].ToString();
                            }
                            if (e.newRow["CPM_PRESCRIPTIONTYPE"].ToString() == "2" && item.newRow["CPD_BRANDNO"] != null && item.newRow["CPD_BRANDNO"] != DBNull.Value && item.newRow["CPD_BRANDNO"].ToString() != "")
                            {
                                item.newRow["CPD_PESTBRANDNO"] = item.newRow["CPD_BRANDNO"].ToString();
                            }
                        }
                    }
                }

                foreach (var item in e.details[1].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CPPD_CMP"] = user.CMP;
                        item.newRow["CPPD_FARMID"] = e.newRow["CPM_FARMID"];
                        item.newRow["CPPD_PRESCRIPTIONNO"] = prescriptionno;
                        if (item.newRow["CPPD_APHIAINSECTCODE"] == null || item.newRow["CPPD_APHIAINSECTCODE"] == DBNull.Value || item.newRow["CPPD_APHIAINSECTCODE"].ToString() == "")
                        {
                            item.newRow["CPPD_APHIAINSECTCODE"] = "";
                        }
                        item.newRow["CPPD_PESTNAME"] = "";
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                e.newRow["CPM_CMP"] = user.CMP;
                int prescriptionno = 0;
                if (e.newRow["CPM_PRESCRIPTIONNO"] != null && e.newRow["CPM_PRESCRIPTIONNO"] != DBNull.Value && e.newRow["CPM_PRESCRIPTIONNO"].ToString() != "")
                {
                    prescriptionno = int.Parse(e.newRow["CPM_PRESCRIPTIONNO"].ToString());
                }
                else 
                {
                    var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbcropprescriptionm", "cpm_prescriptionno", "O", "").FirstOrDefault().Value;
                    prescriptionno = int.Parse(result.ToString());
                    e.newRow["CPM_PRESCRIPTIONNO"] = prescriptionno;
                }

                if (e.newRow["CPM_MEMO"] == null || e.newRow["CPM_MEMO"] == DBNull.Value || e.newRow["CPM_MEMO"].ToString() == "")
                {
                    e.newRow["CPM_MEMO"] = "";
                }

                int CPD_ITEMNO = Decimal.ToInt32(getNewITEMNO());
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CPD_CMP"] = user.CMP;
                        item.newRow["CPD_FARMID"] = e.newRow["CPM_FARMID"];
                        item.newRow["CPD_PRESCRIPTIONNO"] = prescriptionno;
                        if (item.newRow["CPD_ITEMNO"] == null || item.newRow["CPD_ITEMNO"] == DBNull.Value || item.newRow["CPD_ITEMNO"].ToString() == "")
                        {
                            item.newRow["CPD_ITEMNO"] = CPD_ITEMNO;
                            CPD_ITEMNO++;
                        }
                        if (e.newRow["CPM_PRESCRIPTIONTYPE"] != null && e.newRow["CPM_PRESCRIPTIONTYPE"] != DBNull.Value && e.newRow["CPM_PRESCRIPTIONTYPE"].ToString() != "")
                        {
                            if (e.newRow["CPM_PRESCRIPTIONTYPE"].ToString() == "1" && item.newRow["CPD_PESTNO"] != null && item.newRow["CPD_PESTNO"] != DBNull.Value && item.newRow["CPD_PESTNO"].ToString() != "")
                            {
                                item.newRow["CPD_PESTBRANDNO"] = item.newRow["CPD_PESTNO"].ToString();
                            }
                            if (e.newRow["CPM_PRESCRIPTIONTYPE"].ToString() == "2" && item.newRow["CPD_BRANDNO"] != null && item.newRow["CPD_BRANDNO"] != DBNull.Value && item.newRow["CPD_BRANDNO"].ToString() != "")
                            {
                                item.newRow["CPD_PESTBRANDNO"] = item.newRow["CPD_BRANDNO"].ToString();
                            }
                        }
                    }
                }

                foreach (var item in e.details[1].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CPPD_CMP"] = user.CMP;
                        item.newRow["CPPD_FARMID"] = e.newRow["CPM_FARMID"];
                        item.newRow["CPPD_PRESCRIPTIONNO"] = prescriptionno;
                        if (item.newRow["CPPD_APHIAINSECTCODE"] == null || item.newRow["CPPD_APHIAINSECTCODE"] == DBNull.Value || item.newRow["CPPD_APHIAINSECTCODE"].ToString() == "")
                        {
                            item.newRow["CPPD_APHIAINSECTCODE"] = "";
                        }
                        item.newRow["CPPD_PESTNAME"] = "";
                    }
                }
            }
            if (e.status == enStatus.Delete)
            {
            }
        }
        public decimal getNewITEMNO()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CPD_ITEMNO),0)+1
                from AGBCROPPRESCRIPTIOND
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        public decimal getNewAPHIAINSECTCODE()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CPPD_APHIAINSECTCODE),0)+1
                from AGBCROPPRESCRIPTIONPESTD2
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
            public string CPM_CMP { get; set; }
            //農場名稱
            public string CPM_FARMID { get; set; }
            //作物名稱
            public string CPM_CROPID { get; set; }
            //處方籤類別
            public string CPM_PRESCRIPTIONTYPE { get; set; }
            //處方籤名稱
            public string CPM_PRESCRIPTIONNAME { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.CPM_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.CPM_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(cpm.CPM_CMP,'') = @CPM_CMP)";
                e.ht.Add("@CPM_CMP", new StructureSQLParameter(l_Search.CPM_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.CPM_FARMID))
            {
                int.TryParse(l_Search.CPM_FARMID, out int CPM_FARMID);
                l_SQL = l_SQL + " AND cpm.CPM_FARMID = @CPM_FARMID ";
                e.ht.Add("@CPM_FARMID", new StructureSQLParameter(CPM_FARMID, SqlDbType.Int));
            }
            //作物名稱
            if (!string.IsNullOrEmpty(l_Search.CPM_CROPID))
            {
                l_SQL = l_SQL + " AND cpm.CPM_CROPID = @CPM_CROPID ";
                e.ht.Add("@CPM_CROPID", new StructureSQLParameter(l_Search.CPM_CROPID, SqlDbType.NVarChar));
            }
            //處方籤類別
            if (!string.IsNullOrEmpty(l_Search.CPM_PRESCRIPTIONTYPE))
            {
                l_SQL = l_SQL + " AND cpm.CPM_PRESCRIPTIONTYPE = @CPM_PRESCRIPTIONTYPE ";
                e.ht.Add("@CPM_PRESCRIPTIONTYPE", new StructureSQLParameter(l_Search.CPM_PRESCRIPTIONTYPE, SqlDbType.NVarChar));
            }
            //處方籤名稱
            if (!string.IsNullOrEmpty(l_Search.CPM_PRESCRIPTIONNAME))
            {
                l_SQL = l_SQL + " AND cpm.CPM_PRESCRIPTIONNAME LIKE '%'+@CPM_PRESCRIPTIONNAME+'%' ";
                e.ht.Add("@CPM_PRESCRIPTIONNAME", new StructureSQLParameter(l_Search.CPM_PRESCRIPTIONNAME, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL
            string l_SQL_D = @" 
                SELECT M.*
                FROM AGBCROPPRESCRIPTIOND M 
                WHERE 1=1
                AND M.CPD_PRESCRIPTIONNO = @CPD_PRESCRIPTIONNO 
                ORDER BY M.CRT_DATE DESC ";

            //Detail2 SQL
            string l_SQL_D2 = @" 
                SELECT M.*
                FROM AGBCROPPRESCRIPTIONPESTD2 M 
                WHERE 1=1
                AND M.CPPD_PRESCRIPTIONNO = @CPPD_PRESCRIPTIONNO 
                ORDER BY M.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
		        //Detail 1
		        new DetailClass()
                {
                    tableName = "AGBCROPPRESCRIPTIOND",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "CPD_CMP", "CPD_FARMID", "CPD_PRESCRIPTIONNO", "CPD_ITEMNO"},
                    linkKey_M = new string[] { "CPM_PRESCRIPTIONNO" },
                    linkKey = new string[] { "CPD_PRESCRIPTIONNO"},
                    notNullField = new string[] { },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        },
                //Detail 2
		        new DetailClass()
                {
                    tableName = "AGBCROPPRESCRIPTIONPESTD2",
                    sQL = l_SQL_D2.ToString(),
                    keyField = new string[] { "CPPD_CMP", "CPPD_FARMID", "CPPD_PRESCRIPTIONNO", "CPPD_APHIAINSECTCODE" },
                    linkKey_M = new string[] { "CPM_PRESCRIPTIONNO" },
                    linkKey = new string[] { "CPPD_PRESCRIPTIONNO"},
                    notNullField = new string[] {  },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        }
            };
        }
    }
}
