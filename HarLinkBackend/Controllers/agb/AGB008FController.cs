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
    /// 程式名稱: 常用作物工作
    /// 系統代號: AGB008F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGB008FController : MasterApiController, IApiController.M
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGB008FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGB008FController")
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
            if (!this.masterClass.opData.Tables.Contains("OPERATIONTYPEID_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTOPERATIONTYPEID_DL("OPERATIONTYPEID_DL", "", ""));
            }
            if (!this.masterClass.opData.Tables.Contains("OPERATIONID_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTOPERATIONID_DL("OPERATIONID_DL", "", "", ""));
            }
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID, [FromQuery] string CROP_ID, [FromQuery] string OPERATIONTYPE_ID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(FARM_ID))
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, FARM_ID, "Y"));
            }

            if (!string.IsNullOrEmpty(CROP_ID))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTOPERATIONTYPEID_DL("OPERATIONTYPEID_DL", CROP_ID, ""));
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTOPERATIONID_DL("OPERATIONID_DL", CROP_ID, OPERATIONTYPE_ID, ""));
            }

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGB008F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select co.*, bf.BF_FARMNAME as CO_FARMNAME, bc.BC_CROPNAME as CO_CROPNAME, tt.TT_OPERATIONTYPENAME as CO_OPERATIONTYPENAME
                    from AGBCROPOPERATION co 
                    inner join (
                        select distinct BF_FARMID, BF_FARMNAME
                        from AGBFARM
                    ) bf on bf.BF_FARMID = co.CO_FARMID
                    inner join (
                        select distinct BC_CROPID, BC_CROPNAME
                        from AGBCROP
                    ) bc on bc.BC_CROPID = co.CO_CROPID
                    inner join (
                        select distinct TT_CROPID, TT_OPERATIONTYPEID, TT_OPERATIONTYPENAME 
                        from AGTTAFTOPOPERATION
                    ) tt on tt.TT_CROPID = co.CO_CROPID AND tt.TT_OPERATIONTYPEID = co.CO_OPERATIONTYPEID 
                    where 1=1 
                    order by co.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGBCROPOPERATION",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[4] { "CO_CMP", "CO_FARMID", "CO_CROPID", "CO_OPERATIONID" },
                notNullField = new string[4] { "CO_CMP", "CO_FARMID", "CO_CROPID", "CO_OPERATIONID" },//不可空白欄位
                noEditButInsertField = new string[4] { "CO_CMP", "CO_FARMID", "CO_CROPID", "CO_OPERATIONID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "常用作物工作設定表",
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
                e.newRow["CO_CMP"] = user.CMP;
                if (e.newRow["CO_FERTYN"] != null && e.newRow["CO_FERTYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CO_FERTYN"] = "Y";
                }
                else
                {
                    e.newRow["CO_FERTYN"] = "N";
                }
                if (e.newRow["CO_PESTYN"] != null && e.newRow["CO_PESTYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CO_PESTYN"] = "Y";
                }
                else
                {
                    e.newRow["CO_PESTYN"] = "N";
                }
                if (e.newRow["CO_OTHERYN"] != null && e.newRow["CO_OTHERYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CO_OTHERYN"] = "Y";
                }
                else
                {
                    e.newRow["CO_OTHERYN"] = "N";
                }
                if (e.newRow["CO_ORGANICYN"] != null && e.newRow["CO_ORGANICYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CO_ORGANICYN"] = "Y";
                }
                else
                {
                    e.newRow["CO_ORGANICYN"] = "N";
                }
                if (e.newRow["CO_OPERATIONID"] != null && !e.newRow["CO_OPERATIONID"].ToString()!.Equals(""))
                {
                    e.newRow["CO_TAFTYN"] = "Y";
                }
                else
                {
                    SeqNumService seqNumService = new SeqNumService();
                    var cw_detailno = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbcropoperation", "fct_operationid", "O", "").FirstOrDefault().Value;
                    e.newRow["CO_OPERATIONID"] = cw_detailno;
                    e.newRow["CO_TAFTYN"] = "N";
                }
            }
            if (e.status == enStatus.Edit)
            {
                if (e.newRow["CO_FERTYN"] != null && e.newRow["CO_FERTYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CO_FERTYN"] = "Y";
                }
                else
                {
                    e.newRow["CO_FERTYN"] = "N";
                }
                if (e.newRow["CO_PESTYN"] != null && e.newRow["CO_PESTYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CO_PESTYN"] = "Y";
                }
                else
                {
                    e.newRow["CO_PESTYN"] = "N";
                }
                if (e.newRow["CO_OTHERYN"] != null && e.newRow["CO_OTHERYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CO_OTHERYN"] = "Y";
                }
                else
                {
                    e.newRow["CO_OTHERYN"] = "N";
                }
                if (e.newRow["CO_ORGANICYN"] != null && e.newRow["CO_ORGANICYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CO_ORGANICYN"] = "Y";
                }
                else
                {
                    e.newRow["CO_ORGANICYN"] = "N";
                }
                if (e.newRow["CO_OPERATIONID"] != null && !e.newRow["CO_OPERATIONID"].ToString()!.Equals(""))
                {
                    e.newRow["CO_TAFTYN"] = "Y";
                }
                else
                {
                    SeqNumService seqNumService = new SeqNumService();
                    var cw_detailno = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", " agbcropoperation", "fct_operationid", "O", "").FirstOrDefault().Value;
                    e.newRow["CO_OPERATIONID"] = cw_detailno;
                    e.newRow["CO_TAFTYN"] = "N";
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
            public string CO_CMP { get; set; }
            //農場名稱
            public string CO_FARMID { get; set; }
            //作物名稱
            public string CO_CROPID { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.CO_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.CO_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(co.CO_CMP,'') = @CO_CMP)";
                e.ht.Add("@CO_CMP", new StructureSQLParameter(l_Search.CO_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.CO_FARMID))
            {
                int.TryParse(l_Search.CO_FARMID, out int CO_FARMID);
                l_SQL = l_SQL + " AND co.CO_FARMID = @CO_FARMID ";
                e.ht.Add("@CO_FARMID", new StructureSQLParameter(CO_FARMID, SqlDbType.Int));
            }
            //作物名稱
            if (!string.IsNullOrEmpty(l_Search.CO_CROPID))
            {
                l_SQL = l_SQL + " AND co.CO_CROPID = @CO_CROPID ";
                e.ht.Add("@CO_CROPID", new StructureSQLParameter(l_Search.CO_CROPID, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select distinct co.*, bf.BF_FARMNAME as CO_FARMNAME, bc.BC_CROPNAME as CO_CROPNAME, tt.TT_OPERATIONTYPENAME as CO_OPERATIONTYPENAME
                    from AGBCROPOPERATION co 
                    left join AGBFARM bf on bf.BF_FARMID = co.CO_FARMID 
                    left join AGBCROP bc on bc.BC_CROPID = co.CO_CROPID 
                    left join AGTTAFTOPOPERATION tt on tt.TT_CROPID = co.CO_CROPID AND tt.TT_OPERATIONTYPEID = co.CO_OPERATIONTYPEID 
                    where 1=1 
                    and CO_CMP = @CO_CMP 
                    and CO_FARMID = @CO_FARMID
                    and CO_CROPID = @CO_CROPID
                    and CO_OPERATIONID = @CO_OPERATIONID
                    order by CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[1]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGBCROPOPERATION",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[4] { "CO_CMP", "CO_FARMID", "CO_CROPID", "CO_OPERATIONID" },
                    linkKey_M = new string[4] { "CO_CMP", "CO_FARMID", "CO_CROPID", "CO_OPERATIONID" },
                    linkKey = new string[4] { "CO_CMP", "CO_FARMID", "CO_CROPID", "CO_OPERATIONID" },
                    notNullField = new string[4] { "CO_CMP", "CO_FARMID", "CO_CROPID", "CO_OPERATIONID" },//不可空白欄位
                    noEditButInsertField = new string[4] { "CO_CMP", "CO_FARMID", "CO_CROPID", "CO_OPERATIONID" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
    }
}
