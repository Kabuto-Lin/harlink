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

namespace HarLink.Controllers.agf
{
    /// <summary>
    /// 程式名稱: 農友隨手拍
    /// 系統代號: AGF001F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGF001FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGF001FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGF001FController")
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
            this.addOpDataWithCom("WEIGHT_UNIT_DL", "WEIGHT_UNIT", '1');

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
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID, [FromQuery] string MATERIAL_TYPE)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(FARM_ID))
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                if (!this.masterClass.opData.Tables.Contains("FAMER_DL"))
                {
                    if (agbModel.IsAdmin(user) || agbModel.IsFarmermanager(user, FARM_ID))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FAMERNO_DL("FAMER_DL", user.CMP, FARM_ID, "Y"));
                    }
                    else
                    {
                        this.masterClass.opData.Tables.Add(agfModel.GET_FAMERNO_DL("FAMER_DL", user.CMP, FARM_ID, user.FARMERNO, "Y"));
                    }
                }
                if (!this.masterClass.opData.Tables.Contains("FARMLAND_DL"))
                {
                    if (agbModel.IsAdmin(user) || agbModel.IsFarmermanager(user, FARM_ID))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, FARM_ID, "Y"));
                    }
                    else
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, FARM_ID, user.FARMERNO, "Y"));
                    }
                }
                if (!string.IsNullOrEmpty(MATERIAL_TYPE))
                {
                    if (MATERIAL_TYPE.Equals("01"))
                    {
                        if (this.masterClass.opData.Tables.Contains("MATERIAL_DL"))
                        {
                            this.masterClass.opData.Tables.Remove("MATERIAL_DL");
                        }
                        this.masterClass.opData.Tables.Add(agbModel.GET_BRAND_DL("MATERIAL_DL", user.CMP, FARM_ID, "Y"));
                    }
                    if (MATERIAL_TYPE.Equals("02"))
                    {
                        if (this.masterClass.opData.Tables.Contains("MATERIAL_DL"))
                        {
                            this.masterClass.opData.Tables.Remove("MATERIAL_DL");
                        }
                        this.masterClass.opData.Tables.Add(agbModel.GET_PEST_DL("MATERIAL_DL", user.CMP, FARM_ID, "Y"));
                    }
                }
            }

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGF001F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select pi.*
                    , bf.BF_FARMNAME as PI_FARMNAME
                    , fer.FER_FARMERNAME as PI_FARMERNAME
                    , flm.FLM_LANDNAME as PI_LANDNAME
                    from AGFPUNCHINM pi 
                    left outer join AGBFARM bf on pi.PI_FARMID=bf.BF_FARMID AND pi.PI_CMP=bf.BF_CMP 
                    left outer join AGBFARMER fer on pi.PI_FAMERID=fer.FER_FARMERNO AND pi.PI_CMP=fer.FER_CMP 
                    left outer join AGBFARMLANDM flm on pi.PI_LANDID=flm.FLM_LANDID AND pi.PI_CMP=flm.FLM_CMP 
                    where 1=1 
                    order by pi.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGFPUNCHINM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[5] { "PI_CMP", "PI_RECORDID", "PI_FARMID", "PI_LANDID", "PI_FAMERID" },
                notNullField = new string[6] { "PI_CMP", "PI_RECORDID", "PI_FARMID", "PI_LANDID", "PI_FAMERID", "PI_RECORDDATE" },//不可空白欄位
                noEditButInsertField = new string[6] { "PI_CMP", "PI_RECORDID", "PI_FARMID", "PI_LANDID", "PI_FAMERID", "PI_RECORDDATE" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "農友隨手拍表",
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
                e.newRow["PI_CMP"] = user.CMP;
                int recordID = Decimal.ToInt32(getNewRECORDID());
                e.newRow["PI_RECORDID"] = recordID;

                if (!e.newRow.ContainsKey("PI_FARMID"))
                {
                    e.newRow.Add("PI_FARMID", "");
                }

                if (!e.newRow.ContainsKey("PI_FAMERID"))
                {
                    e.newRow.Add("PI_FAMERID", "");
                }

                if (user.PASS_TYPE != "M")
                {
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();
                    string sql = @" SELECT 
                                FLM_FARMID
                            FROM AGBFARMLANDM
                            WHERE 1=1
                            AND FLM_LANDID  = @FLM_LANDID
                            AND FLM_CMP  = @FLM_CMP ";

                    l_ht.Clear();
                    l_ht.Add("@FLM_LANDID", new StructureSQLParameter(e.newRow["PI_LANDID"].ToString(), SqlDbType.NVarChar));
                    l_ht.Add("@FLM_CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                    DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
                    string PI_FARMID = "";
                    if (l_dt != null && l_dt.Rows.Count > 0) 
                    {
                        PI_FARMID = l_dt.Rows[0]["FLM_FARMID"].ToString();
                    }
                    e.newRow["PI_FARMID"] = PI_FARMID;
                    e.newRow["PI_FAMERID"] = user.PNO;
                }

                if (e.newRow["PI_RECORDDATE"] != null && e.newRow["PI_RECORDDATE"] != DBNull.Value)
                {
                    string PI_RECORDDATE = e.newRow["PI_RECORDDATE"].ToString();
                    PI_RECORDDATE = DateTime.Parse(PI_RECORDDATE).ToString("yyyy-MM-dd");
                    e.newRow["PI_RECORDDATE"] = PI_RECORDDATE;
                }

                if (e.newRow["PI_RECORDMEMO"] != null && e.newRow["PI_RECORDMEMO"] != DBNull.Value && e.newRow["PI_RECORDMEMO"] != "")
                {
                    e.details[1].rows = new DeltaRow[0];
                    e.details[2].rows = new DeltaRow[0];
                }
                else
                {
                    e.newRow["PI_RECORDMEMO"] = "";
                    foreach (var item in e.details[1].rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["PIM_CMP"] = user.CMP;
                            item.newRow["PIM_RECORDID"] = recordID;
                            item.newRow["PIM_RECORDID"] = recordID;
                            item.newRow["PIM_MATERIALTYPE"] = "02";
                            item.newRow["PIM_DESCRIPTION"] = "";
                        }
                    }
                    foreach (var item in e.details[2].rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["PIM_CMP"] = user.CMP;
                            item.newRow["PIM_RECORDID"] = recordID;
                            item.newRow["PIM_MATERIALTYPE"] = "01";
                            item.newRow["PIM_DESCRIPTION"] = "";
                        }
                    }
                }

                int imgNO = Decimal.ToInt32(getNewIMGNO());
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["PII_CMP"] = user.CMP;
                        item.newRow["PII_RECORDID"] = recordID;
                        item.newRow["PII_IMGNO"] = imgNO;
                        item.newRow["PII_IMGDESCRIPTION"] = "";
                        imgNO++;
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["PI_CMP"] = user.CMP;
                int.TryParse(e.newRow["PI_RECORDID"].ToString(), out int recordID);

                if (!e.newRow.ContainsKey("PI_FARMID"))
                {
                    e.newRow.Add("PI_FARMID", "");
                }

                if (!e.newRow.ContainsKey("PI_FAMERID"))
                {
                    e.newRow.Add("PI_FAMERID", "");
                }

                if (user.PASS_TYPE != "M")
                {
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();
                    string sql = @" SELECT 
                                FLM_FARMID
                            FROM AGBFARMLANDM
                            WHERE 1=1
                            AND FLM_LANDID  = @FLM_LANDID
                            AND FLM_CMP  = @FLM_CMP ";

                    l_ht.Clear();
                    l_ht.Add("@FLM_LANDID", new StructureSQLParameter(e.newRow["PI_LANDID"].ToString(), SqlDbType.NVarChar));
                    l_ht.Add("@FLM_CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                    DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
                    string PI_FARMID = "";
                    if (l_dt != null && l_dt.Rows.Count > 0)
                    {
                        PI_FARMID = l_dt.Rows[0]["FLM_FARMID"].ToString();
                    }
                    e.newRow["PI_FARMID"] = PI_FARMID;
                    e.newRow["PI_FAMERID"] = user.PNO;
                }

                if (e.newRow["PI_RECORDDATE"] != null && e.newRow["PI_RECORDDATE"] != DBNull.Value)
                {
                    string PI_RECORDDATE = e.newRow["PI_RECORDDATE"].ToString();
                    PI_RECORDDATE = DateTime.Parse(PI_RECORDDATE).ToString("yyyy-MM-dd");
                    e.newRow["PI_RECORDDATE"] = PI_RECORDDATE;
                }

                if (e.newRow["PI_RECORDMEMO"] != null && e.newRow["PI_RECORDMEMO"] != DBNull.Value && e.newRow["PI_RECORDMEMO"] != "")
                {
                    e.details[1].rows = new DeltaRow[0];
                    e.details[2].rows = new DeltaRow[0];
                }
                else
                {
                    e.newRow["PI_RECORDMEMO"] = "";
                    foreach (var item in e.details[1].rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["PIM_CMP"] = user.CMP;
                            item.newRow["PIM_RECORDID"] = recordID;
                            item.newRow["PIM_RECORDID"] = recordID;
                            item.newRow["PIM_MATERIALTYPE"] = "02";
                            item.newRow["PIM_DESCRIPTION"] = "";
                        }
                    }
                    foreach (var item in e.details[2].rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["PIM_CMP"] = user.CMP;
                            item.newRow["PIM_RECORDID"] = recordID;
                            item.newRow["PIM_MATERIALTYPE"] = "01";
                            item.newRow["PIM_DESCRIPTION"] = "";
                        }
                    }
                }

                int imgNO = Decimal.ToInt32(getNewIMGNO());
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["PII_CMP"] = user.CMP;
                        item.newRow["PII_RECORDID"] = recordID;
                        item.newRow["PII_IMGNO"] = imgNO;
                        item.newRow["PII_IMGDESCRIPTION"] = "";
                        imgNO++;
                    }
                }
            }
            if (e.status == enStatus.Delete)
            {
            }
        }
        public decimal getNewRECORDID()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(PI_RECORDID),0)+1
                from AGFPUNCHINM
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        public decimal getNewIMGNO()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(PII_IMGNO),0)+1
                from AGFPUNCHINIMGD2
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
            public string PI_CMP { get; set; }
            //農場名稱
            public string PI_FARMID { get; set; }
            //農地名稱
            public string PI_LANDID { get; set; }
            //農友名稱
            public string PI_FAMERID { get; set; }
            //紀錄日期
            public string PI_RECORDDATE { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.PI_CMP = user.CMP;
            if (!(agbModel.IsAdmin(user) || agbModel.IsFarmermanager(user)))
            {
                l_Search.PI_FAMERID = user.FARMERNO;
            }
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.PI_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(pi.PI_CMP,'') = @PI_CMP)";
                e.ht.Add("@PI_CMP", new StructureSQLParameter(l_Search.PI_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.PI_FARMID))
            {
                int.TryParse(l_Search.PI_FARMID, out int PI_FARMID);
                l_SQL = l_SQL + " AND pi.PI_FARMID = @PI_FARMID ";
                e.ht.Add("@PI_FARMID", new StructureSQLParameter(PI_FARMID, SqlDbType.Int));
            }
            //農地名稱
            if (!string.IsNullOrEmpty(l_Search.PI_LANDID))
            {
                int.TryParse(l_Search.PI_LANDID, out int PI_LANDID);
                l_SQL = l_SQL + " AND pi.PI_LANDID = @PI_LANDID ";
                e.ht.Add("@PI_LANDID", new StructureSQLParameter(PI_LANDID, SqlDbType.Int));
            }
            //農友名稱
            if (!string.IsNullOrEmpty(l_Search.PI_FAMERID))
            {
                l_SQL = l_SQL + " AND pi.PI_FAMERID = @PI_FAMERID ";
                e.ht.Add("@PI_FAMERID", new StructureSQLParameter(l_Search.PI_FAMERID, SqlDbType.NVarChar));
            }
            //紀錄日期
            if (!string.IsNullOrEmpty(l_Search.PI_RECORDDATE))
            {
                l_SQL = l_SQL + " AND pi.PI_RECORDDATE LIKE '%'+@PI_RECORDDATE+'%' ";
                e.ht.Add("@PI_RECORDDATE", new StructureSQLParameter(l_Search.PI_RECORDDATE, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL
            string l_SQL_D = @" 
                SELECT M.*
                FROM AGFPUNCHINIMGD2 M 
                WHERE 1=1
                AND M.PII_RECORDID = @PII_RECORDID 
                ORDER BY M.CRT_DATE DESC ";

            //Detail2 SQL
            string l_SQL_D2 = @" 
                SELECT M.*
                FROM AGFPUNCHINMATERIALD M 
                WHERE 1=1
                AND M.PIM_MATERIALTYPE = '02' 
                AND M.PIM_RECORDID = @PIM_RECORDID 
                ORDER BY M.CRT_DATE DESC ";

            //Detail3 SQL
            string l_SQL_D3 = @" 
                SELECT M.*
                FROM AGFPUNCHINMATERIALD M 
                WHERE 1=1
                AND M.PIM_MATERIALTYPE = '01' 
                AND M.PIM_RECORDID = @PIM_RECORDID 
                ORDER BY M.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
		            //Detail 1
		            new DetailClass()
                    {
                        tableName = "AGFPUNCHINIMGD2",
                        sQL = l_SQL_D.ToString(),
                        keyField = new string[] { "PII_RECORDID"},
                        linkKey_M = new string[] { "PI_RECORDID" },
                        linkKey = new string[] { "PII_RECORDID"},
                        notNullField = new string[] { },//不可空白欄位
			            noEditButInsertField = null,//不可編輯,但可新增欄位
			            noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			            noCopyField = null,//不可複製欄位
		            },
                    //Detail 2
		            new DetailClass()
                    {
                        tableName = "AGFPUNCHINMATERIALD",
                        sQL = l_SQL_D2.ToString(),
                        keyField = new string[] { "PIM_RECORDID" },
                        linkKey_M = new string[] { "PI_RECORDID" },
                        linkKey = new string[] { "PIM_RECORDID"},
                        notNullField = new string[] {  },//不可空白欄位
			            noEditButInsertField = null,//不可編輯,但可新增欄位
			            noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			            noCopyField = null,//不可複製欄位
		            },
                    //Detail 3
		            new DetailClass()
                    {
                        tableName = "AGFPUNCHINMATERIALD",
                        sQL = l_SQL_D3.ToString(),
                        keyField = new string[] { "PIM_RECORDID" },
                        linkKey_M = new string[] { "PI_RECORDID" },
                        linkKey = new string[] { "PIM_RECORDID"},
                        notNullField = new string[] {  },//不可空白欄位
			            noEditButInsertField = null,//不可編輯,但可新增欄位
			            noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			            noCopyField = null,//不可複製欄位
		            }
            };
        }
    }
}
