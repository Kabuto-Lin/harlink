using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core.Database;
using KSIKernel_Core;
using Microsoft.AspNetCore.Mvc;
using System.Data;

namespace HarLink.Controllers.agi
{
    /// <summary>
    /// 程式名稱: 專家診斷
    /// 系統代號: AGI002F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGI002FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGI002FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGI002FController")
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

            this.masterClass.opData.Tables.Add(agbModel.GET_YN_DL("ISALERT_DL", ""));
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
                if (!this.masterClass.opData.Tables.Contains("FAMER_DL"))
                {
                    if (agbModel.IsAdmin(user) || agbModel.IsFarmermanager(user, FARM_ID))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FAMERNO_DL("FAMER_DL", user.CMP, FARM_ID, "Y"));
                    }
                    else
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FAMERNO_DL("FAMER_DL", user.CMP, FARM_ID, user.FARMERNO, "Y"));
                    }
                }
            }

            return this.doInitResult();
        }

        [HttpPost]
        [Route("UploadFile")]
        public async Task<IActionResult> UploadFile([FromForm] List<IFormFile> files)
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "Upload");

            // Check if the request contains multipart/form-data.
            if (!Request.HasFormContentType)
            {
                return StatusCode(StatusCodes.Status415UnsupportedMediaType);
            }

            string l_root = Path.Combine(Directory.GetCurrentDirectory(), "img", "AGI002F");
            List<string> l_result = new List<string>();

            if (!Directory.Exists(l_root))
            {
                Directory.CreateDirectory(l_root);
            }

            try
            {
                foreach (var file in files)
                {
                    var ext = Path.GetExtension(file.FileName);
                    var tempFileName = Path.GetRandomFileName() + ext;
                    var filePath = Path.Combine(l_root, tempFileName);

                    using (var stream = System.IO.File.Create(filePath))
                    {
                        await file.CopyToAsync(stream);
                    }
                    myLogger.WriteLog(LogType.Info, string.Format("[UploadFile][原始名稱:{0}][存檔名稱:{1}]", file.FileName, tempFileName));
                    l_result.Add(tempFileName);
                }

                return Ok(l_result);
            }
            catch (System.Exception e)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGI002F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                            SELECT DISTINCT M.*
                            , BF.BF_FARMNAME AS DGM_FARMNAME
                            , FLM.FLM_LANDNAME AS DGM_LANDNAME
                            , FER.FER_FARMERNAME AS DGM_FARMERNAME
                            FROM AGIDIAGNOSISM M 
                            LEFT OUTER JOIN AGBFARM BF ON M.DGM_CMP=BF.BF_CMP AND M.DGM_FARMID=BF.BF_FARMID 
                            LEFT OUTER JOIN AGBFARMLANDM FLM ON M.DGM_CMP=FLM_CMP AND M.DGM_FARMID=FLM_FARMID AND  M.DGM_LANDID=FLM.FLM_LANDID  
                            LEFT OUTER JOIN AGBFARMER FER ON M.DGM_RECORDUSERNO=FER.FER_FARMERNO    
                    where 1=1 
                    order by M.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGIDIAGNOSISM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "DGM_DIAGID" },
                notNullField = new string[] { "DGM_DIAGID" },//不可空白欄位
                noEditButInsertField = new string[] { "DGM_FARMID", "DGM_LANDID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "專家診斷表",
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
                var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGI", "agidiagnosism", "dgm_diagid", "", "").FirstOrDefault().Value;
                int DGM_DIAGID = int.Parse(result.ToString());
				e.newRow["DGM_CMP"] = user.CMP;
				e.newRow["DGM_DIAGID"] = DGM_DIAGID;
				if (e.newRow["DGM_RECORDDATE"] != null && e.newRow["DGM_RECORDDATE"].ToString()!.Equals(""))
                {
                    e.newRow["DGM_RECORDDATE"] = null;
                }
                if (e.newRow["DGM_OCCURDATE"] != null && e.newRow["DGM_OCCURDATE"].ToString()!.Equals(""))
                {
                    e.newRow["DGM_OCCURDATE"] = null;
                }
                //if (e.newRow["DGDN_ISRESD"] != null && e.newRow["DGDN_ISRESD"].ToString()!.Equals("True"))
                //{
                //    e.newRow["DGDN_ISRESD"] = "y";
                //}
                //else
                //{
                //    e.newRow["DGDN_ISRESD"] = "n";
                //}

                int DGDN_DIAGDID = Convert.ToInt32(getNewId());
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["DGM_DIAGID"] = DGM_DIAGID;
                        item.newRow["DGDN_DIAGDID"] = DGDN_DIAGDID;
						item.newRow["DGDN_DIAGSOURCE"] ="1";
						DGDN_DIAGDID++;
                    }
                }

                int DGD2_IMGID = Convert.ToInt32(getNewId2());
                foreach (var item in e.details[1].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["DGM_DIAGID"] = DGM_DIAGID;
                        item.newRow["DGD2_IMGID"] = DGD2_IMGID;
						DGD2_IMGID++;
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                int DGM_DIAGID = 0;
                if (e.newRow["DGM_DIAGID"] != null && e.newRow["DGM_DIAGID"] != DBNull.Value && e.newRow["DGM_DIAGID"].ToString() != "")
                {
                    DGM_DIAGID = int.Parse(e.newRow["DGM_DIAGID"].ToString());
                }
                else
                {
                    var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGI", "agiriceblastgroupm", "DGM_DIAGID", "", "").FirstOrDefault().Value;
                    DGM_DIAGID = int.Parse(result.ToString());
                    e.newRow["DGM_DIAGID"] = DGM_DIAGID;
                }
                if (e.newRow["DGM_RECORDDATE"] != null && e.newRow["DGM_RECORDDATE"].ToString()!.Equals(""))
                {
                    e.newRow["DGM_RECORDDATE"] = null;
                }
                if (e.newRow["DGM_OCCURDATE"] != null && e.newRow["DGM_OCCURDATE"].ToString()!.Equals(""))
                {
                    e.newRow["DGM_OCCURDATE"] = null;
                }
                //if (e.newRow["DGM_ISRESD"] != null && e.newRow["DGM_ISRESD"].ToString()!.Equals("True"))
                //{
                //    e.newRow["DGM_ISRESD"] = "y";
                //}
                //else
                //{
                //    e.newRow["DGM_ISRESD"] = "n";
                //}

                int DGDN_DIAGDID = Convert.ToInt32(getNewId());
				

				foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        if (e.newRow["DGD_DIAGDID"] != null && e.newRow["DGDN_DIAGDID"] != DBNull.Value && e.newRow["DGDN_DIAGDID"].ToString() != "")
                        {
                        }
                        else
                        {
                            item.newRow["DGD_DIAGDID"] = DGDN_DIAGDID;
							DGDN_DIAGDID++;
                        }
                        item.newRow["DGDN_DIAGDID"] = DGDN_DIAGDID;
                    }
                }

                int DGD2_IMGID = Convert.ToInt32(getNewId2());
                foreach (var item in e.details[1].rows)
                {
                    if (item.newRow != null)
                    {
                        if (item.newRow["DGD2_IMGID"] != null && item.newRow["DGD2_IMGID"] != DBNull.Value && item.newRow["DGD2_IMGID"].ToString() != "")
                        {
                        }
                        else
                        {
                            item.newRow["DGD2_IMGID"] = DGD2_IMGID;
							DGD2_IMGID++;
                        }
                        item.newRow["DGD2_DIAGID"] = DGD2_IMGID;
                    }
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
             SELECT ISNULL(MAX(DGDN_DIAGDID),0)+1 DGDN_DIAGDID
                FROM AGIDIAGNOSISD
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        public decimal getNewId2()
        {
            DBController dbc = new DBController();
            string sql = @"
               SELECT ISNULL(MAX(DGD2_IMGID),0)+1 DGD2_IMGID
                FROM AGIDIAGNOSISD2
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
            //農場名稱
            public string DGM_FARMID { get; set; }
            //農地名稱
            public string DGM_LANDID { get; set; }
            //發生日期
            public DateOnly? DGM_RECORDDATES { get; set; }
            //發生日期
            public DateOnly? DGM_RECORDDATEE { get; set; }
            //上傳日期
            public DateOnly? DGM_OCCURDATES { get; set; }
            //上傳日期
            public DateTime? DGM_OCCURDATEE { get; set; }
            //已接收回覆
            public string? DGM_RESPONSEYN { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            string l_SQL = "";
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.DGM_FARMID))
            {
                int.TryParse(l_Search.DGM_FARMID, out int DGM_FARMID);
                l_SQL = l_SQL + " AND (IsNull(M.DGM_FARMID,'') = @DGM_FARMID ";
                e.ht.Add("@DGM_FARMID", new StructureSQLParameter(DGM_FARMID, SqlDbType.Int));
            }
            //農地名稱
            if (!string.IsNullOrEmpty(l_Search.DGM_LANDID))
            {
                int.TryParse(l_Search.DGM_LANDID, out int DGM_LANDID);
                l_SQL = l_SQL + " AND (IsNull(M.DGM_LANDID,'') = @DGM_LANDID ";
                e.ht.Add("@DGM_LANDID", new StructureSQLParameter(DGM_LANDID, SqlDbType.Int));
            }
            //預計飛行日期
            if (l_Search.DGM_RECORDDATES != null)
            {
                l_SQL = l_SQL + " AND M.DGM_RECORDDATE >= @DGM_RECORDDATES ";
                e.ht.Add("@DGM_RECORDDATES", new StructureSQLParameter(l_Search.DGM_RECORDDATES, SqlDbType.DateTime));
            }
            if (l_Search.DGM_RECORDDATEE != null)
            {
                l_SQL = l_SQL + " AND M.DGM_RECORDDATE <= @DGM_RECORDDATEE ";
                e.ht.Add("@DGM_RECORDDATEE", new StructureSQLParameter(l_Search.DGM_RECORDDATEE, SqlDbType.DateTime));
            }
            //飛行日期
            if (l_Search.DGM_OCCURDATES != null)
            {
                l_SQL = l_SQL + " AND M.DGM_OCCURDATE >= @DGM_OCCURDATES ";
                e.ht.Add("@DGM_OCCURDATES", new StructureSQLParameter(l_Search.DGM_OCCURDATES, SqlDbType.DateTime));
            }
            if (l_Search.DGM_OCCURDATEE != null)
            {
                l_SQL = l_SQL + " AND M.DGM_OCCURDATE <= @DGM_OCCURDATEE ";
                e.ht.Add("@DGM_OCCURDATEE", new StructureSQLParameter(l_Search.DGM_OCCURDATEE, SqlDbType.DateTime));
            }
            //農地名稱
            if (!string.IsNullOrEmpty(l_Search.DGM_RESPONSEYN))
            {
                if (l_Search.DGM_RESPONSEYN == "y")
                {
                    l_SQL = l_SQL + " AND (IsNull(M.DGM_DIAGMSG,'') <> '' ";
                }
                else
                {
                    l_SQL = l_SQL + " AND (IsNull(M.DGM_DIAGMSG,'') = '' ";
                }
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL
            string l_SQL_D = @" 
                SELECT M.*
                FROM AGIDIAGNOSISD M 
                WHERE 1=1
                AND M.DGDN_DIAGID = @DGDN_DIAGID
                ORDER BY M.CRT_DATE DESC ";

            string l_SQL_D2 = @" 
                SELECT M.*
                FROM AGIDIAGNOSISD2 M 
                WHERE 1=1
                AND M.DGD2_DIAGID = @DGD2_DIAGID 
                ORDER BY M.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
		        //Detail 1
		        new DetailClass()
                {
                    tableName = "AGIDIAGNOSISD",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "DGDN_DIAGID", "DGDN_DIAGDID" },
                    linkKey_M = new string[] { "DGM_DIAGID" },
                    linkKey = new string[] { "DGDN_DIAGID"},
                    notNullField = new string[] { },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        },

                new DetailClass()
                {
                    tableName = "AGIDIAGNOSISD2",
                    sQL = l_SQL_D2.ToString(),
                    keyField = new string[] { "DGD2_IMGID", "DGD2_DIAGID" },
                    linkKey_M = new string[] { "DGM_DIAGID" },
                    linkKey = new string[] { "DGD2_DIAGID"},
                    notNullField = new string[] { },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        }
            };
        }
    }
}
