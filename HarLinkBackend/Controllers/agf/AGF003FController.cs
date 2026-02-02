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
using static iTextSharp.text.pdf.AcroFields;
using static HarLink.Models.EaftModel;
using System.Xml.Serialization;
using System.Linq;

namespace HarLink.Controllers.agf
{
    /// <summary>
    /// 程式名稱: 批次栽培工作
    /// 系統代號: AGF003F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGF003FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        private IConfiguration _configuration;
        private string _token;
        public AGF003FController(IHttpContextAccessor httpContextAccessor, IConfiguration configuration) : base(httpContextAccessor, "AGF003FController")
        {
            _configuration = configuration;
            _token = _configuration["EaftWebServiceSettings:Authorization"].ToString();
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

            if (!this.masterClass.opData.Tables.Contains("FAMER_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FAMERNO_DL("FAMER_DL", user.CMP, "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("FARMLAND_DL"))
            {
                if (agbModel.IsAdmin(user))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, "", "Y"));
                }
                else
                {
                    this.masterClass.opData.Tables.Add(agfModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, "", user.FARMERNO, "Y"));
                }
            }
            if (!this.masterClass.opData.Tables.Contains("OPERATIONTYPEID_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_OPERATIONTYPEID_DL("OPERATIONTYPEID_DL", user.CMP, "", "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("OPERATIONID_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_OPERATIONID_DL("OPERATIONID_DL", user.CMP, "", "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("PEST_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_PEST_DL("PEST_DL", user.CMP, "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("BRAND_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_BRAND_DL("BRAND_DL", user.CMP, "", "Y"));
            }

            this.addOpDataWithCom("WEIGHT_UNIT_DL", "WEIGHT_UNIT", '1');
        }
        [HttpGet]
        [Route("GetCropbatchData")]
        public IActionResult GET_CROPBATCH_DATA([FromQuery] string CROPBATCHNO)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(CROPBATCHNO))
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                if (!this.masterClass.opData.Tables.Contains("CROPBATCH_DATA"))
                {
                    this.masterClass.opData.Tables.Add(agfModel.GET_CROPBATCH_DATA("CROPBATCH_DATA", user.CMP, CROPBATCHNO));
                }
            }

            return this.doInitResult();
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string CROPBATCHNO, [FromQuery] string FARM_ID, [FromQuery] string OPERATIONTYPE, [FromQuery] string LAND_ID, [FromQuery] string CROP_ID, [FromQuery] string TYPE)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(CROPBATCHNO))
            {
                if (!this.masterClass.opData.Tables.Contains("FARMLAND_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", CROPBATCHNO, "Y"));
                }
                if (!this.masterClass.opData.Tables.Contains("FAMER_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_CROPBATCH_FAMERNO_DL("FAMER_DL", CROPBATCHNO, "Y"));
                }
            }
            if (!string.IsNullOrEmpty(FARM_ID))
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                if (!string.IsNullOrEmpty(LAND_ID))
                {
                    if (!this.masterClass.opData.Tables.Contains("CROPBATCH_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agfModel.GET_CROPBATCH_DL("CROPBATCH_DL", user.CMP, FARM_ID, LAND_ID, "Y"));
                    }
                }
                else
                {
                    if (!this.masterClass.opData.Tables.Contains("CROPBATCH_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agfModel.GET_CROPBATCH_DL("CROPBATCH_DL", user.CMP, FARM_ID, LAND_ID, "Y"));
                    }
                }
                if (!string.IsNullOrEmpty(CROP_ID))
                {
                    if (!this.masterClass.opData.Tables.Contains("OPERATIONTYPEID_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_OPERATIONTYPEID_DL("OPERATIONTYPEID_DL", user.CMP, FARM_ID, CROP_ID, "Y"));
                    }
                    if (!string.IsNullOrEmpty(TYPE) && !this.masterClass.opData.Tables.Contains("PRESCRIPTION_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_PRESCRIPTION_DL("PRESCRIPTION_DL", user.CMP, FARM_ID, CROP_ID, TYPE, "Y"));
                    }
                }
                else
                {
                    if (!this.masterClass.opData.Tables.Contains("OPERATIONTYPEID_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_OPERATIONTYPEID_DL("OPERATIONTYPEID_DL", user.CMP, FARM_ID, "", "Y"));
                    }
                }
                if (!this.masterClass.opData.Tables.Contains("PEST_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_PEST_DL("PEST_DL", user.CMP, FARM_ID, "Y"));
                }
                if (!this.masterClass.opData.Tables.Contains("BRAND_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_BRAND_DL("BRAND_DL", user.CMP, FARM_ID, "Y"));
                }

                if (!string.IsNullOrEmpty(OPERATIONTYPE))
                {
                    if (!this.masterClass.opData.Tables.Contains("OPERATIONID_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_OPERATIONID_DL("OPERATIONID_DL", user.CMP, FARM_ID, OPERATIONTYPE, "Y"));
                    }
                }
            }

            return this.doInitResult();
        }
        [HttpGet]
        [Route("PRESCRIPTION")]
        public IActionResult PRESCRIPTION([FromQuery] string PRESCRIPTIONNO)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件


            this.masterClass.opData.Tables.Add(agbModel.GET_PRESCRIPTION("PRESCRIPTION", PRESCRIPTIONNO));

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGF003F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct cbo.* 
                    , bf.BF_FARMNAME as CBO_FARMNAME 
                    , cbm.CBM_CROPBATCHNAME as CBO_CROPBATCHNAME 
                    , fer.FER_FARMERNAME as CBO_FARMERNAME 
                    , flm.FLM_LANDNAME as CBO_LANDNAME 
                    , co.CO_OPERATIONNAME as CBO_OPERATIONNAME 
                    , tt.TT_OPERATIONTYPENAME as CBO_OPERATIONTYPENAME 
                    from AGFCROPBATCHOPERATIONM cbo 
                    left outer join AGBFARM bf on cbo.CBO_FARMID=bf.BF_FARMID AND cbo.CBO_CMP=bf.BF_CMP 
                    left outer join AGBFARMER fer on cbo.CBO_FARMERNO=fer.FER_FARMERNO AND cbo.CBO_CMP=fer.FER_CMP 
                    left outer join AGBFARMLANDM flm on cbo.CBO_LANDID=flm.FLM_LANDID AND cbo.CBO_CMP=flm.FLM_CMP 
                    left outer join AGBCROPOPERATION co on cbo.CBO_OPERATIONID=co.CO_OPERATIONID AND cbo.CBO_CMP=co.CO_CMP 
                    left outer join AGCCROPBATCHM cbm on cbo.CBO_CROPBATCHNO=cbm.CBM_CROPBATCHNO AND cbo.CBO_CMP=cbm.CBM_CMP 
                    inner join (select distinct tt_operationtypeid, tt_operationtypename from AGTTAFTOPOPERATION) tt on cbo.CBO_OPERATIONTYPEID=tt.TT_OPERATIONTYPEID 
                    where 1=1 
                    order by cbo.CBO_ESTIMATEDDATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGFCROPBATCHOPERATIONM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "CBO_CMP", "CBO_CROPBATCHNO", "CBO_FARMID", "CBO_BATCHOPERATIONNO" },
                notNullField = new string[] { "CBO_CMP", "CBO_CROPBATCHNO", "CBO_FARMID", "CBO_BATCHOPERATIONNO", "CBO_OPERATIONTYPEID", "CBO_OPERATIONID" },//不可空白欄位
                noEditButInsertField = new string[] { "CBO_CMP", "CBO_CROPBATCHNO", "CBO_FARMID", "CBO_BATCHOPERATIONNO" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "批次栽培工作表",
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
                e.newRow["CBO_CMP"] = user.CMP;
                int BATCHOPERATIONNO = Decimal.ToInt32(getNewBATCHOPERATIONNO());
                e.newRow["CBO_BATCHOPERATIONNO"] = BATCHOPERATIONNO;

                int CBO_FARMID = 0;
                if (e.newRow["CBO_FARMID"] != null && !e.newRow["CBO_FARMID"].ToString()!.Equals(""))
                {
                    int.TryParse(e.newRow["CBO_FARMID"].ToString(), out CBO_FARMID);
                }
                e.newRow["CBO_FARMID"] = CBO_FARMID;

                int CROPBATCHNO = 0;
                if (e.newRow["CBO_CROPBATCHNO"] != null && !e.newRow["CBO_CROPBATCHNO"].ToString()!.Equals(""))
                {
                    int.TryParse(e.newRow["CBO_CROPBATCHNO"].ToString(), out CROPBATCHNO);
                }
                e.newRow["CBO_CROPBATCHNO"] = CROPBATCHNO;

                int CBO_QTY = 0;
                if (e.newRow["CBO_QTY"] != null && !e.newRow["CBO_QTY"].ToString()!.Equals(""))
                {
                    int.TryParse(e.newRow["CBO_QTY"].ToString(), out CBO_QTY);
                }
                e.newRow["CBO_QTY"] = CBO_QTY;

                int CBO_WATERQTY = 0;
                if (e.newRow["CBO_WATERQTY"] != null && !e.newRow["CBO_WATERQTY"].ToString()!.Equals(""))
                {
                    int.TryParse(e.newRow["CBO_WATERQTY"].ToString(), out CBO_WATERQTY);
                }
                e.newRow["CBO_WATERQTY"] = CBO_WATERQTY; 

                int CBO_HARVESTQTY = 0;
                if (e.newRow["CBO_HARVESTQTY"] != null && !e.newRow["CBO_HARVESTQTY"].ToString()!.Equals(""))
                {
                    int.TryParse(e.newRow["CBO_HARVESTQTY"].ToString(), out CBO_HARVESTQTY);
                }
                e.newRow["CBO_HARVESTQTY"] = CBO_HARVESTQTY;

                DateTime CBO_ESTIMATEDDATE = DateTime.Now;
                if (e.newRow["CBO_ESTIMATEDDATE"] != null && !e.newRow["CBO_ESTIMATEDDATE"].ToString()!.Equals(""))
                {
                    DateTime.TryParse(e.newRow["CBO_ESTIMATEDDATE"].ToString(), out CBO_ESTIMATEDDATE);
                }
                e.newRow["CBO_ESTIMATEDDATE"] = CBO_ESTIMATEDDATE;

                DateTime CBO_OPOPERATIONDATE = DateTime.Now;
                if (e.newRow["CBO_OPOPERATIONDATE"] != null && !e.newRow["CBO_OPOPERATIONDATE"].ToString()!.Equals(""))
                {
                    DateTime.TryParse(e.newRow["CBO_OPOPERATIONDATE"].ToString(), out CBO_OPOPERATIONDATE);
                }
                e.newRow["CBO_OPOPERATIONDATE"] = CBO_OPOPERATIONDATE;

                if (e.newRow["CBO_ESTIMATEDDATE"] != null && !e.newRow["CBO_ESTIMATEDDATE"].ToString()!.Equals(""))
                {
                    e.newRow["CBO_ESTIMATEDDATE"] = CBO_ESTIMATEDDATE;
                }
                else
                {
                    e.newRow["CBO_ESTIMATEDDATE"] = CBO_OPOPERATIONDATE;
                }

                int CBO_EXPECTHARVESTWEIGHT = 0;
                if (e.newRow["CBO_EXPECTHARVESTWEIGHT"] != null && !e.newRow["CBO_EXPECTHARVESTWEIGHT"].ToString()!.Equals(""))
                {
                    int.TryParse(e.newRow["CBO_EXPECTHARVESTWEIGHT"].ToString(), out CBO_EXPECTHARVESTWEIGHT);
                }
                e.newRow["CBO_EXPECTHARVESTWEIGHT"] = CBO_EXPECTHARVESTWEIGHT;

                if (!e.newRow.ContainsKey("CBO_CANCELYN")) 
                {
                    e.newRow.Add("CBO_CANCELYN", "N");
                }
                if (e.newRow["CBO_CANCELYN"] != null && e.newRow["CBO_CANCELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CBO_CANCELYN"] = "Y";
                    e.newRow["CBO_CANCELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["CBO_CANCELYN"] = "N";
                }
                if (!e.newRow.ContainsKey("CBO_MEMO")) {
                    e.newRow.Add("CBO_MEMO", "");
                }

                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CBOT_CMP"] = user.CMP;
                        item.newRow["CBOT_CROPBATCHNO"] = CROPBATCHNO;
                        item.newRow["CBOT_BATCHOPERATIONNO"] = BATCHOPERATIONNO;
                        item.newRow["CBOT_FARMID"] = e.newRow["CBO_FARMID"];
                        if (!item.newRow.ContainsKey("CBOT_MEMO"))
                        {
                            item.newRow.Add("CBOT_MEMO", "");
                        }
                        else if (item.newRow["CBOT_MEMO"] == null)
                        {
                            item.newRow["CBOT_MEMO"] = "";
                        }
                    }
                }
                int BATCHOPOPERATIONDNO = Decimal.ToInt32(getNewBATCHOPOPERATIONDNO());
                foreach (var item in e.details[1].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CBOM_CMP"] = user.CMP;
                        item.newRow["CBOM_CROPBATCHNO"] = CROPBATCHNO;
                        item.newRow["CBOM_BATCHOPERATIONNO"] = BATCHOPERATIONNO;
                        item.newRow["CBOM_FARMID"] = e.newRow["CBO_FARMID"];
                        if (!item.newRow.ContainsKey("CBOM_BATCHOPOPERATIONDNO"))
                        {
                            item.newRow.Add("CBOM_BATCHOPOPERATIONDNO", 0);
                        }
                        if (!item.newRow.ContainsKey("CBOM_PESTNO"))
                        {
                            item.newRow.Add("CBOM_PESTNO", 0);
                        }
                        if (!item.newRow.ContainsKey("CBOM_BRANDNO"))
                        {
                            item.newRow.Add("CBOM_BRANDNO", 0);
                        }
                        if (!item.newRow.ContainsKey("CBOM_OTHERNO"))
                        {
                            item.newRow.Add("CBOM_OTHERNO", 0);
                        }
                        if (!item.newRow.ContainsKey("CBOM_OPERATIONTATUS"))
                        {
                            item.newRow.Add("CBOM_OPERATIONTATUS", "");
                        }
                        if (!item.newRow.ContainsKey("CBOM_TAFTRESUMERECORDNO"))
                        {
                            item.newRow.Add("CBOM_TAFTRESUMERECORDNO", null);
                        }
                        if (!item.newRow.ContainsKey("CBOM_TAFTRESUMERECORDDNO"))
                        {
                            item.newRow.Add("CBOM_TAFTRESUMERECORDDNO", null);
                        }

                        if (!item.newRow.ContainsKey("CBOM_DILUTION"))
                        {
                            item.newRow.Add("CBOM_DILUTION", 0m);
                        }
                        else if (item.newRow["CBOM_DILUTION"] != null)
                        {
                            decimal.TryParse(item.newRow["CBOM_DILUTION"].ToString(), out decimal d);
                            item.newRow["CBOM_DILUTION"] = d;
                        }
                        if (!item.newRow.ContainsKey("CBOM_WATERQTY"))
                        {
                            item.newRow.Add("CBOM_WATERQTY", 0m);
                        }
                        else if (item.newRow["CBOM_WATERQTY"] != null)
                        {
                            decimal.TryParse(item.newRow["CBOM_WATERQTY"].ToString(), out decimal d);
                            item.newRow["CBOM_WATERQTY"] = d;
                        }
                        if (!item.newRow.ContainsKey("CBOM_MATERIALSQTY"))
                        {
                            item.newRow.Add("CBOM_MATERIALSQTY", 0m);
                        }
                        else if (item.newRow["CBOM_MATERIALSQTY"] != null)
                        {
                            decimal.TryParse(item.newRow["CBOM_MATERIALSQTY"].ToString(), out decimal d);
                            item.newRow["CBOM_MATERIALSQTY"] = d;
                        }

                        item.newRow["CBOM_BATCHOPOPERATIONDNO"] = BATCHOPOPERATIONDNO;
                        if (!item.newRow.ContainsKey("CBOM_MEMO"))
                        {
                            item.newRow.Add("CBOM_MEMO", "");
                        }
                        else if (item.newRow["CBOM_MEMO"] == null)
                        {
                            item.newRow["CBOM_MEMO"] = "";
                        }
                        BATCHOPOPERATIONDNO++;
                    }
                }
                int PICTURENO = Decimal.ToInt32(getNewPICTURENO());
                foreach (var item in e.details[2].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CBOI_CMP"] = user.CMP;
                        item.newRow["CBOI_CROPBATCHNO"] = CROPBATCHNO;
                        item.newRow["CBOI_BATCHOPERATIONNO"] = BATCHOPERATIONNO;
                        item.newRow["CBOI_FARMID"] = e.newRow["CBO_FARMID"];
                        item.newRow["CBOI_PICTURENO"] = PICTURENO;
                        if (!item.newRow.ContainsKey("CBOI_PICTUREMEMO"))
                        {
                            item.newRow.Add("CBOI_PICTUREMEMO", "");
                        }
                        else if (item.newRow["CBOI_PICTUREMEMO"] == null)
                        {
                            item.newRow["CBOI_PICTUREMEMO"] = "";
                        }
                        PICTURENO++;
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["CBO_CMP"] = user.CMP;
                int.TryParse(e.newRow["CBO_CROPBATCHNO"].ToString(), out int CROPBATCHNO);
                int.TryParse(e.newRow["CBO_BATCHOPERATIONNO"].ToString(), out int BATCHOPERATIONNO);

                int CBO_FARMID = 0;
                if (e.newRow["CBO_FARMID"] != null && !e.newRow["CBO_FARMID"].ToString()!.Equals(""))
                {
                    int.TryParse(e.newRow["CBO_FARMID"].ToString(), out CBO_FARMID);
                }
                e.newRow["CBO_FARMID"] = CBO_FARMID;

                if (!e.newRow.ContainsKey("CBO_CANCELYN"))
                {
                    e.newRow.Add("CBO_CANCELYN", "N");
                }
                if (e.newRow["CBO_CANCELYN"] != null && e.newRow["CBO_CANCELYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CBO_CANCELYN"] = "Y";
                    e.newRow["CBO_CANCELDATE"] = DateTime.Now;
                }
                else
                {
                    e.newRow["CBO_CANCELYN"] = "N";
                }
                if (!e.newRow.ContainsKey("CBO_MEMO"))
                {
                    e.newRow.Add("CBO_MEMO", "");
                }

                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CBOT_CMP"] = user.CMP;
                        item.newRow["CBOT_CROPBATCHNO"] = CROPBATCHNO;
                        item.newRow["CBOT_BATCHOPERATIONNO"] = BATCHOPERATIONNO;
                        item.newRow["CBOT_FARMID"] = e.newRow["CBO_FARMID"];
                        if (!item.newRow.ContainsKey("CBOT_MEMO"))
                        {
                            item.newRow.Add("CBOT_MEMO", "");
                        }
                        else if (item.newRow["CBOT_MEMO"] == null)
                        {
                            item.newRow["CBOT_MEMO"] = "";
                        }
                    }
                }
                int BATCHOPOPERATIONDNO = Decimal.ToInt32(getNewBATCHOPOPERATIONDNO());
                foreach (var item in e.details[1].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CBOM_CMP"] = user.CMP;
                        item.newRow["CBOM_CROPBATCHNO"] = CROPBATCHNO;
                        item.newRow["CBOM_BATCHOPERATIONNO"] = BATCHOPERATIONNO;
                        item.newRow["CBOM_FARMID"] = e.newRow["CBO_FARMID"];
                        if (item.newRow["CBOM_BATCHOPOPERATIONDNO"] == null || item.newRow["CBOM_BATCHOPOPERATIONDNO"] == DBNull.Value || item.newRow["CBOM_BATCHOPOPERATIONDNO"] == "")
                        {
                            item.newRow["CBOM_BATCHOPOPERATIONDNO"] = BATCHOPOPERATIONDNO;
                            BATCHOPOPERATIONDNO++;
                        }
                        if (!item.newRow.ContainsKey("CBOM_BATCHOPOPERATIONDNO"))
                        {
                            item.newRow.Add("CBOM_BATCHOPOPERATIONDNO", 0);
                        }
                        if (!item.newRow.ContainsKey("CBOM_PESTNO"))
                        {
                            item.newRow.Add("CBOM_PESTNO", 0);
                        }
                        if (!item.newRow.ContainsKey("CBOM_BRANDNO"))
                        {
                            item.newRow.Add("CBOM_BRANDNO", 0);
                        }
                        if (!item.newRow.ContainsKey("CBOM_OTHERNO"))
                        {
                            item.newRow.Add("CBOM_OTHERNO", 0);
                        }
                        if (!item.newRow.ContainsKey("CBOM_OPERATIONTATUS"))
                        {
                            item.newRow.Add("CBOM_OPERATIONTATUS", "");
                        }
                        if (!item.newRow.ContainsKey("CBOM_TAFTRESUMERECORDNO"))
                        {
                            item.newRow.Add("CBOM_TAFTRESUMERECORDNO", null);
                        }
                        if (!item.newRow.ContainsKey("CBOM_TAFTRESUMERECORDDNO"))
                        {
                            item.newRow.Add("CBOM_TAFTRESUMERECORDDNO", null);
                        }

                        if (!item.newRow.ContainsKey("CBOM_DILUTION"))
                        {
                            item.newRow.Add("CBOM_DILUTION", 0m);
                        }
                        else if (item.newRow["CBOM_DILUTION"] != null)
                        {
                            decimal.TryParse(item.newRow["CBOM_DILUTION"].ToString(), out decimal d);
                            item.newRow["CBOM_DILUTION"] = d;
                        }
                        if (!item.newRow.ContainsKey("CBOM_WATERQTY"))
                        {
                            item.newRow.Add("CBOM_WATERQTY", 0m);
                        }
                        else if (item.newRow["CBOM_WATERQTY"] != null)
                        {
                            decimal.TryParse(item.newRow["CBOM_WATERQTY"].ToString(), out decimal d);
                            item.newRow["CBOM_WATERQTY"] = d;
                        }
                        if (!item.newRow.ContainsKey("CBOM_MATERIALSQTY"))
                        {
                            item.newRow.Add("CBOM_MATERIALSQTY", 0m);
                        }
                        else if (item.newRow["CBOM_MATERIALSQTY"] != null)
                        {
                            decimal.TryParse(item.newRow["CBOM_MATERIALSQTY"].ToString(), out decimal d);
                            item.newRow["CBOM_MATERIALSQTY"] = d;
                        }

                        item.newRow["CBOM_BATCHOPOPERATIONDNO"] = BATCHOPOPERATIONDNO;
                        if (!item.newRow.ContainsKey("CBOM_MEMO"))
                        {
                            item.newRow.Add("CBOM_MEMO", "");
                        }
                        else if (item.newRow["CBOM_MEMO"] == null)
                        {
                            item.newRow["CBOM_MEMO"] = "";
                        }
                    }
                }
                int PICTURENO = Decimal.ToInt32(getNewPICTURENO());
                foreach (var item in e.details[2].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CBOI_CMP"] = user.CMP;
                        item.newRow["CBOI_CROPBATCHNO"] = CROPBATCHNO;
                        item.newRow["CBOI_BATCHOPERATIONNO"] = BATCHOPERATIONNO;
                        item.newRow["CBOI_FARMID"] = e.newRow["CBO_FARMID"];
                        if (item.newRow["CBOI_PICTURENO"] == null || item.newRow["CBOI_PICTURENO"] == DBNull.Value || item.newRow["CBOI_PICTURENO"] == "")
                        {
                            item.newRow["CBOI_PICTURENO"] = PICTURENO;
                            PICTURENO++;
                        }
                        if (!item.newRow.ContainsKey("CBOI_PICTUREMEMO"))
                        {
                            item.newRow.Add("CBOI_PICTUREMEMO", "");
                        }
                        else if (item.newRow["CBOI_PICTUREMEMO"] == null)
                        {
                            item.newRow["CBOI_PICTUREMEMO"] = "";
                        }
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
                select isNull(Max(CBO_CROPBATCHNO),0)+1
                from AGFCROPBATCHOPERATIONM
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        public decimal getNewBATCHOPERATIONNO()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CBO_BATCHOPERATIONNO),0)+1
                from AGFCROPBATCHOPERATIONM
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }        
        public decimal getNewBATCHOPOPERATIONDNO()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CBOM_BATCHOPOPERATIONDNO),0)+1
                from AGFCROPBATCHOPERATIONMATERIALD
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        public decimal getNewPICTURENO()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CBOI_PICTURENO),0)+1
                from AGFCROPBATCHOPERATIONIMGD3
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

        [HttpPost]
        [Route("Upload")]
        public IActionResult Upload([FromBody] DeltaMD a_dr)
        {
            this.Posting += l_Master_Posting;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            EaftProgram.UploadTGAPSaveForOperation(_token, _configuration["WebUrl:BackendRoot"].ToString(), user.FARMERNO, a_dr);
            return this.doGetDetailResult(a_dr);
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
            public string CBO_CMP { get; set; }
            //農場名稱
            public string CBO_FARMID { get; set; }
            //農場名稱
            public string CBO_CROPBATCHNO { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.CBO_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.CBO_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(cbo.CBO_CMP,'') = @CBO_CMP)";
                e.ht.Add("@CBO_CMP", new StructureSQLParameter(l_Search.CBO_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.CBO_FARMID))
            {
                int.TryParse(l_Search.CBO_FARMID, out int CBO_FARMID);
                l_SQL = l_SQL + " AND cbo.CBO_FARMID = @CBO_FARMID ";
                e.ht.Add("@CBO_FARMID", new StructureSQLParameter(CBO_FARMID, SqlDbType.Int));
            }
            if (!string.IsNullOrEmpty(l_Search.CBO_CROPBATCHNO))
            {
                int.TryParse(l_Search.CBO_CROPBATCHNO, out int CBO_CROPBATCHNO);
                l_SQL = l_SQL + " AND cbo.CBO_CROPBATCHNO = @CBO_CROPBATCHNO ";
                e.ht.Add("@CBO_CROPBATCHNO", new StructureSQLParameter(CBO_CROPBATCHNO, SqlDbType.Int));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL 人力
            string l_SQL_D = @" 
                SELECT M.*
                FROM AGFCROPBATCHOPERATIONTIMED2 M 
                WHERE 1=1
                AND M.CBOT_BATCHOPERATIONNO = @CBOT_BATCHOPERATIONNO 
                AND M.CBOT_CROPBATCHNO = @CBOT_CROPBATCHNO 
                ORDER BY M.CRT_DATE DESC ";

            //Detail2 SQL 施肥
            string l_SQL_D2 = @" 
                SELECT DISTINCT M.*, PM_PESTNAME AS CBOM_PESTNAME, BRA_BRANDNAME AS CBOM_BRANDNAME
                FROM AGFCROPBATCHOPERATIONMATERIALD M 
                LEFT OUTER JOIN AGBBRAND on BRA_BRANDNO=M.CBOM_BRANDNO 
                LEFT OUTER JOIN AGBPESTICIDEM on PM_PESTNO=M.CBOM_PESTNO 
                WHERE 1=1
                AND M.CBOM_BATCHOPERATIONNO = @CBOM_BATCHOPERATIONNO 
                AND M.CBOM_CROPBATCHNO = @CBOM_CROPBATCHNO 
                ORDER BY M.CRT_DATE DESC ";

            //Detail3 SQL 照片
            string l_SQL_D3 = @" 
                SELECT M.*
                FROM AGFCROPBATCHOPERATIONIMGD3 M 
                WHERE 1=1
                AND M.CBOI_BATCHOPERATIONNO = @CBOI_BATCHOPERATIONNO 
                AND M.CBOI_CROPBATCHNO = @CBOI_CROPBATCHNO 
                ORDER BY M.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
		        //Detail 1
		        new DetailClass()
                {
                    tableName = "AGFCROPBATCHOPERATIONTIMED2",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "CBOT_CMP" ,"CBOT_FARMID" ,"CBOT_CROPBATCHNO" ,"CBOT_BATCHOPERATIONNO" ,"CBOT_FARMERNO"},
                    linkKey_M = new string[] { "CBO_BATCHOPERATIONNO", "CBO_CROPBATCHNO" },
                    linkKey = new string[] { "CBOT_BATCHOPERATIONNO", "CBOT_CROPBATCHNO"},
                    notNullField = new string[] { },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        },
                //Detail 2
		        new DetailClass()
                {
                    tableName = "AGFCROPBATCHOPERATIONMATERIALD",
                    sQL = l_SQL_D2.ToString(),
                    keyField = new string[] { "CBOM_CMP" ,"CBOM_FARMID" ,"CBOM_CROPBATCHNO" ,"CBOM_BATCHOPERATIONNO" ,"CBOM_BATCHOPOPERATIONDNO"},
                    linkKey_M = new string[] { "CBO_BATCHOPERATIONNO", "CBO_CROPBATCHNO" },
                    linkKey = new string[] { "CBOM_BATCHOPERATIONNO", "CBOM_CROPBATCHNO"},
                    notNullField = new string[] {  },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        },
                //Detail 3
		        new DetailClass()
                {
                    tableName = "AGFCROPBATCHOPERATIONIMGD3",
                    sQL = l_SQL_D3.ToString(),
                    keyField = new string[] { "CBOI_CMP" ,"CBOI_FARMID" ,"CBOI_CROPBATCHNO" ,"CBOI_BATCHOPERATIONNO" ,"CBOI_PICTURENO"},
                    linkKey_M = new string[] { "CBO_BATCHOPERATIONNO", "CBO_CROPBATCHNO"},
                    linkKey = new string[] { "CBOI_BATCHOPERATIONNO", "CBOI_CROPBATCHNO"},
                    notNullField = new string[] {  },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        }
            };
        }
    }
}
