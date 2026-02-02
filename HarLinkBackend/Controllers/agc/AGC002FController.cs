using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using KSIKernel_Core.Database;
using KSIKernel_Core;
using Microsoft.AspNetCore.Mvc;
using System.Data;

namespace HarLink.Controllers.agc
{
    /// <summary>
    /// 程式名稱: 作物警示通知維護
    /// 系統代號: AGC002F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGC002FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGC002FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGC002FController")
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


            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);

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

            this.addOpDataWithCom("LOGICAL_DL", "LOGICAL", '1');
            this.addOpDataWithCom("MATHEMATICAL_DL", "MATHEMATICAL_ID", '1');
            this.addOpDataWithCom("FATOR_DL", "FACTOR_ID", '1');
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID)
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
            }

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGC002F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct M.* 
                    , bf.BF_FARMNAME as CAM_FARMNAME 
                    , bc.BC_CROPNAME as CAM_CROPNAME 
                    from AGCCROPALERTM M  
                    left outer join AGBFARM bf on M.CAM_FARMID=bf.BF_FARMID AND M.CAM_CMP=bf.BF_CMP 
                    left outer join AGBCROP bc on M.CAM_CROPID=bc.BC_CROPID AND M.CAM_CMP=bc.BC_CMP 
                    where 1=1 
                    order by M.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGCCROPALERTM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "CAM_CMP", "CAM_FARMID", "CAM_CROPID", "CAM_ALERTID" },
                notNullField = new string[] { "CAM_CMP", "CAM_FARMID", "CAM_CROPID", "CAM_ALERTID", "CAM_ALERTNAME", "CAM_SINGLEYN", "CAM_DISPLAYYN" },//不可空白欄位
                noEditButInsertField = new string[] { "CAM_CMP", "CAM_FARMID", "CAM_CROPID", "CAM_ALERTID", "CAM_ALERTNAME" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "作物警示通知維護表",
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
                e.newRow["CAM_CMP"] = user.CMP;
                if (e.newRow["CAM_SINGLEYN"] != null && e.newRow["CAM_SINGLEYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CAM_SINGLEYN"] = "Y";
                }
                else
                {
                    e.newRow["CAM_SINGLEYN"] = "N";
                }
                if (e.newRow["CAM_DISPLAYYN"] != null && e.newRow["CAM_DISPLAYYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CAM_DISPLAYYN"] = "Y";
                }
                else
                {
                    e.newRow["CAM_DISPLAYYN"] = "N";
                }

                int cad_fatorno = 1;
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CAD_CMP"] = user.CMP;
                        item.newRow["CAD_FARMID"] = e.newRow["CAM_FARMID"];
                        item.newRow["CAD_CROPID"] = e.newRow["CAM_CROPID"];
                        item.newRow["CAD_ALERTID"] = e.newRow["CAM_ALERTID"];
                        item.newRow["CAD_FATORNO"] = cad_fatorno++;
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["CAM_CMP"] = user.CMP;
                if (e.newRow["CAM_SINGLEYN"] != null && e.newRow["CAM_SINGLEYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CAM_SINGLEYN"] = "Y";
                }
                else
                {
                    e.newRow["CAM_SINGLEYN"] = "N";
                }
                if (e.newRow["CAM_DISPLAYYN"] != null && e.newRow["CAM_DISPLAYYN"].ToString()!.Equals("True"))
                {
                    e.newRow["CAM_DISPLAYYN"] = "Y";
                }
                else
                {
                    e.newRow["CAM_DISPLAYYN"] = "N";
                }

                int cad_fatorno = 1;
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        if (item.newRow["CAD_FATORNO"] != null && item.newRow["CAD_FATORNO"].ToString() != "")
                        {
                            int.TryParse(item.newRow["CAD_FATORNO"].ToString(), out int _cad_fatorno);
                            if (cad_fatorno <= _cad_fatorno)
                            {
                                cad_fatorno = _cad_fatorno + 1;
                            }
                        }
                    }
                }
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CAD_CMP"] = user.CMP;
                        item.newRow["CAD_FARMID"] = e.newRow["CAM_FARMID"];
                        item.newRow["CAD_CROPID"] = e.newRow["CAM_CROPID"];
                        item.newRow["CAD_ALERTID"] = e.newRow["CAM_ALERTID"];
                        if (!(item.newRow["CAD_FATORNO"] != null && item.newRow["CAD_FATORNO"].ToString() != ""))
                        {
                            item.newRow["CAD_FATORNO"] = cad_fatorno++;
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
            public string CAM_CMP { get; set; }
            //農場名稱
            public string CAM_FARMID { get; set; }
            //作物名稱
            public string CAM_CROPID { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.CAM_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.CAM_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(M.CAM_CMP,'') = @CAM_CMP)";
                e.ht.Add("@CAM_CMP", new StructureSQLParameter(l_Search.CAM_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.CAM_FARMID))
            {
                int.TryParse(l_Search.CAM_FARMID, out int CAM_FARMID);
                l_SQL = l_SQL + " AND M.CAM_FARMID = @CAM_FARMID ";
                e.ht.Add("@CAM_FARMID", new StructureSQLParameter(CAM_FARMID, SqlDbType.Int));
            }
            //作物名稱
            if (!string.IsNullOrEmpty(l_Search.CAM_CROPID))
            {
                l_SQL = l_SQL + " AND M.CAM_CROPID = @CAM_CROPID ";
                e.ht.Add("@CAM_CROPID", new StructureSQLParameter(l_Search.CAM_CROPID, SqlDbType.NVarChar));
            }
            
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL 
            string l_SQL_D = @" 
                SELECT distinct M.*
                FROM AGCCROPALERTD M 
                WHERE 1=1 
                    and CAD_CMP = @CAD_CMP 
                    and CAD_FARMID = @CAD_FARMID
                    and CAD_CROPID = @CAD_CROPID 
                    and CAD_ALERTID = @CAD_ALERTID ";

            //回傳Detail Object
            return new DetailClass[]
            {
		        //Detail 1
		        new DetailClass()
                {
                    tableName = "AGCCROPALERTD",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "CAD_CMP", "CAD_FARMID", "CAD_CROPID", "CAD_ALERTID", "CAD_FATORNO" },
                    linkKey_M = new string[] { "CAM_CMP", "CAM_FARMID", "CAM_CROPID", "CAM_ALERTID" },
                    linkKey = new string[] { "CAD_CMP", "CAD_FARMID", "CAD_CROPID", "CAD_ALERTID" },
                    notNullField = new string[] { "CAD_CMP", "CAD_FARMID", "CAD_CROPID", "CAD_ALERTID", "CAD_FATORNO", "CAD_FATORID", "CAD_MATHEMATICAL", "CAD_VALUE_START" },//不可空白欄位
			        noEditButInsertField = new string[] { "CAD_CMP", "CAD_FARMID", "CAD_CROPID", "CAD_ALERTID", "CAD_FATORNO", "CAD_FATORID" }, //不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        },
            };
        }
    }
}
