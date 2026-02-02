using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core.Database;
using KSIKernel_Core;
using Microsoft.AspNetCore.Mvc;
using System.Collections;
using System.Data;
using System.Text;
using System.Text.Json;
using Microsoft.Reporting.Map.WebForms.BingMaps;

namespace HarLink.Controllers.agi
{
    /// <summary>
    /// 程式名稱: 褐飛蝨拍照上傳
    /// 系統代號: AGI001F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGI001FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        private IConfiguration _configuration;
        public AGI001FController(IHttpContextAccessor httpContextAccessor, IConfiguration configuration) : base(httpContextAccessor, "AGI001FController")
        {
            _httpContextAccessor = httpContextAccessor;
            _configuration = configuration;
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
            this.masterClass.opData.Tables.Add(agbModel.GET_YN_DL("ISSEND_DL", ""));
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
            }

            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetBlastAlert")]
        public async Task<IActionResult> GetBlastAlert()
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "GetBlastAlert");
            try
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                string l_SQL = @"
                    SELECT A.*, F.bf_farmname, M.RBGM_PLANGROUP, M.RBGM_PLANNAME, M.RBGM_TIMES
                      FROM [agiriceblastalert] A
                      JOIN [agiriceblastgroupm] M ON A.rba_blastid = M.rbgm_blastid
                      JOIN [agbfarm] F ON F.bf_farmid = M.rbgm_farmid
                      WHERE A.rba_recorduser = @rba_recorduser
                ";

                DBController l_dbc = new DBController();
                Hashtable l_ht = new Hashtable();
                l_ht.Clear();
                l_ht.Add("@rba_recorduser", new StructureSQLParameter(user.FARMERNO, SqlDbType.NVarChar));
                DataTable l_dt = l_dbc.FillDataTable(l_SQL, l_ht);
                l_dt.TableName = "BlastAlert";

                this.masterClass.opData.Tables.Add(l_dt);
                myLogger.WriteLog(LogType.Info, "[GetBlastAlert] 成功");
                return this.doInitResult();
            }
            catch (System.Exception e)
            {
                myLogger.WriteLog(LogType.Info, "[GetBlastAlert] 錯誤：" + e.Message);
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
        }

        public class Root2
        {
            public List<AlertClass> ALERT_LIST { get; set; }
        }

        public class AlertClass
        { 
            public string UserId { get; set; }
            public string message { get; set; }
            public string GREEN { get; set; }
            public string YELLOW { get; set; }
            public string RED { get; set; }
            public string TOTAL { get; set; }
            public List<AlertContentClass> CONTENT { get; set; }
        }

        public class AlertContentClass
        {
            public string time { get; set; }
            public string average { get; set; }
            public string standard { get; set; }
        }

        [HttpPost]
        [Route("SendAlert")]
        public async Task<IActionResult> SendAlert(Root2 alerts)
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "SendAlert");
            try
            {
                foreach (var alert in alerts.ALERT_LIST)
                {
                    string l_SQL = @"
                    UPDATE [agibrownplanthopperalertm]
                       SET [bpam_noticemsg] = @bpam_noticemsg
                          ,[bpam_isdone] = 1
                          ,[bpam_alertgreen] = @bpam_alertgreen
                          ,[bpam_alertyellow] = @bpam_alertyellow
                          ,[bpam_alertred] = @bpam_alertred
                          ,[bpam_alerttotal] = @bpam_alerttotal
                          ,[upd_no] = @upd_no
                          ,[upd_date] = @upd_date
                          ,[upd_ip] = @upd_ip
                     WHERE [bpam_recorduserid] = @bpam_recorduserid
                       AND [bpam_landid] = @bpam_landid
                       AND [bpam_noticeid] = @bpam_noticeid
                ";
                    string[] strs = alert.UserId.Split('%');
                    string bpam_recorduserid = strs[0];
                    string bpam_landid = strs[1];
                    string bpam_noticeid = strs[2];

                    UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();
                    l_ht.Clear();
                    l_ht.Add("@bpam_noticemsg", new StructureSQLParameter(alert.message, SqlDbType.NVarChar));
                    int.TryParse(alert.GREEN, out int GREEN);
                    l_ht.Add("@bpam_alertgreen", new StructureSQLParameter(GREEN, SqlDbType.Int));
                    int.TryParse(alert.YELLOW, out int YELLOW);
                    l_ht.Add("@bpam_alertyellow", new StructureSQLParameter(YELLOW, SqlDbType.Int));
                    int.TryParse(alert.RED, out int RED);
                    l_ht.Add("@bpam_alertred", new StructureSQLParameter(RED, SqlDbType.Int));
                    int.TryParse(alert.TOTAL, out int TOTAL);
                    l_ht.Add("@bpam_alerttotal", new StructureSQLParameter(TOTAL, SqlDbType.Int));
                    l_ht.Add("@upd_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                    l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                    var ipAddress = GetHttpContextIP();
                    l_ht.Add("@upd_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
                    l_ht.Add("@bpam_recorduserid", new StructureSQLParameter(bpam_recorduserid, SqlDbType.NVarChar));
                    int.TryParse(bpam_landid, out int _bpam_landid);
                    l_ht.Add("@bpam_landid", new StructureSQLParameter(_bpam_landid, SqlDbType.Int));
                    l_ht.Add("@bpam_noticeid", new StructureSQLParameter(bpam_noticeid, SqlDbType.NVarChar));
                    string msg = l_dbc.DbExecuteScalar_Str(l_SQL, l_ht);
                }

                myLogger.WriteLog(LogType.Info, "[SendAlert] 成功");
                return Ok("成功");
            }
            catch (System.Exception e)
            {
                myLogger.WriteLog(LogType.Info, "[SendAlert] 錯誤：" + e.Message);
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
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

            string l_root = Path.Combine(Directory.GetCurrentDirectory(), "img", "brown_planthopper");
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
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGI001F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }

        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct M.*
                    , bf.BF_FARMNAME as BPAM_FARMNAME
                    , flm.FLM_LANDNAME as BPAM_LANDNAME
                    from AGIBROWNPLANTHOPPERALERTM M 
                    left outer join AGBFARM bf on M.BPAM_FARMID=bf.BF_FARMID AND M.BPAM_CMP=bf.BF_CMP 
                    left outer join AGBFARMLANDM flm on M.BPAM_LANDID=flm.FLM_LANDID AND M.BPAM_CMP=flm.FLM_CMP 
                    where 1=1 
                    order by M.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGIBROWNPLANTHOPPERALERTM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "BPAM_CMP", "BPAM_FARMID", "BPAM_LANDID", "BPAM_NOTICEID" },
                notNullField = new string[] { "BPAM_CMP", "BPAM_FARMID", "BPAM_LANDID", "BPAM_NOTICEID" },//不可空白欄位
                noEditButInsertField = new string[] { "BPAM_CMP", "BPAM_FARMID", "BPAM_LANDID", "BPAM_NOTICEID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "褐飛蝨拍照上傳表",
                OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                encryptKeyName = "AES256key"
            };
        }

        public class BrownPlanthopperResponse
        {
            public string isSuccess { get; set; }
            public string message { get; set; }

            public BrownPlanthopperResponse() 
            {
                isSuccess = "";
                message = "";
            }
        }

        protected async Task<BrownPlanthopperResponse> UploadBrownPlanthopper(string pno, string landid, int noticeid, List<string> imgUrls) {
            string msg = "";
            HttpClient httpClient = new HttpClient();
            var requestBody = new
            {
                userId = pno + "%" + landid + "%" + noticeid,
                SYS_ID = "HARLINK",
                IMG_URL = imgUrls
            };
            var jsonRequest = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(jsonRequest, Encoding.UTF8, "application/json");
            var response = await httpClient.PostAsync("https://tari_api.ksi.com.tw/api/API_BROWN_PLANTHOPPER_ALERT/upload", content);
            response.EnsureSuccessStatusCode();

            string responseJson = await response.Content.ReadAsStringAsync();

            var result = JsonSerializer.Deserialize<BrownPlanthopperResponse>(responseJson, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true 
            });

            return result;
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
        async void l_Master_Posting(object sender, CancelMsgEventArgs e)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            SeqNumService seqNumService = new SeqNumService();
            if (e.status == enStatus.Insert)
            {
                e.newRow["BPAM_CMP"] = user.CMP; 
                var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGI", "agibrownplanthopperalertm", "bpam_noticeid", "", "").FirstOrDefault().Value;
                int bpam_noticeid = int.Parse(result.ToString());

                e.newRow["BPAM_NOTICEID"] = bpam_noticeid;
                if (e.newRow["BPAM_RECORDDATE"] != null && !e.newRow["BPAM_RECORDDATE"].ToString()!.Equals(""))
                {
                    e.newRow["BPAM_RECORDDATE"] = e.newRow["BPAM_RECORDDATE"].ToString()!.Substring(0, 10);
                }
                if (e.newRow["BPAM_ALERTYN"] != null && e.newRow["BPAM_ALERTYN"].ToString()!.Equals("True"))
                {
                    e.newRow["BPAM_ALERTYN"] = "y";
                }
                else
                {
                    e.newRow["BPAM_ALERTYN"] = "n";
                }
                if (e.newRow["BPAM_READYN"] != null && e.newRow["BPAM_READYN"].ToString()!.Equals("True"))
                {
                    e.newRow["BPAM_READYN"] = "y";
                }
                else
                {
                    e.newRow["BPAM_READYN"] = "n";
                }
                if (e.newRow["BPAM_NOTICEMSG"] == null)
                {
                    e.newRow["BPAM_NOTICEMSG"] = "";
                }
                e.newRow["BPAD_RECORDUSERID"] = user.PNO;
                e.newRow["BPAM_ISDONE"] = 0;
                if (e.newRow["BPAM_LANDID"] != null && !e.newRow["BPAM_LANDID"].ToString()!.Equals(""))
                {
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();
                    string sql = @" SELECT 
                               FLM_FAMERNO
                            FROM AGBFARMLANDM
                            WHERE 1=1
                            AND FLM_LANDID  = @FLM_LANDID
                            AND FLM_FARMID  = @FLM_FARMID
                            AND FLM_CMP  = @FLM_CMP; ";

                    l_ht.Clear();
                    l_ht.Add("@FLM_CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                    int.TryParse(e.newRow["BPAM_FARMID"].ToString(), out int _farmid);
                    l_ht.Add("@FLM_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
                    int.TryParse(e.newRow["BPAM_LANDID"].ToString(), out int _landid);
                    l_ht.Add("@FLM_LANDID", new StructureSQLParameter(_landid, SqlDbType.Int));
                    DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);

                    if (l_dt != null && l_dt.Rows.Count > 0)
                    {
                        e.newRow["BPAM_RECORDUSERID"] = l_dt.Rows[0]["FLM_FAMERNO"].ToString();
                    }
                }

                List<string> IMG_URLs = new List<string>();

                var result2 = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGI", "agibrownplanthopperalertd", "bpad_imgno", user.PNO, e.newRow["BPAM_LANDID"].ToString()).FirstOrDefault().Value;
                int index = 0;
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        index++;
                        item.newRow["BPAD_CMP"] = user.CMP;
                        item.newRow["BPAD_FARMID"] = e.newRow["BPAM_FARMID"];
                        item.newRow["BPAD_LANDID"] = e.newRow["BPAM_LANDID"];
                        item.newRow["BPAD_IMGNO"] = result2.ToString() + "_" + index;
                        item.newRow["BPAD_NOTICEID"] = bpam_noticeid;
                        item.newRow["BPAD_RECORDUSERID"] = e.newRow["BPAM_RECORDUSERID"].ToString();
                        IMG_URLs.Add(_configuration["WebUrl:BackendRoot"].ToString() + "/img/brown_planthopper/" + item.newRow["BPAD_IMGPATH"]);
                    }
                }
                var response = new BrownPlanthopperResponse();
                try
                {
                    response = await UploadBrownPlanthopper(user.FARMERNO, e.newRow["BPAM_LANDID"].ToString(), bpam_noticeid, IMG_URLs);
                }
                catch (Exception ex)
                {
                }
                finally
                {
                    if (response.isSuccess.ToLower() != "ok")
                    {
                        // 再傳一次
                        response = await UploadBrownPlanthopper(user.FARMERNO, e.newRow["BPAM_LANDID"].ToString(), bpam_noticeid, IMG_URLs);
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                e.newRow["BPAM_CMP"] = user.CMP;
                int bpam_noticeid = 0;
                if (e.newRow["BPAM_NOTICEID"] != null && e.newRow["BPAM_NOTICEID"] != DBNull.Value && e.newRow["BPAM_NOTICEID"].ToString() != "")
                {
                    bpam_noticeid = int.Parse(e.newRow["BPAM_NOTICEID"].ToString());
                }
                else
                {
                    var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGI", "agibrownplanthopperalertm", "bpam_noticeid", "", "").FirstOrDefault().Value;
                    bpam_noticeid = int.Parse(result.ToString());
                    e.newRow["BPAM_NOTICEID"] = bpam_noticeid;
                }

                if (e.newRow["BPAM_RECORDDATE"] != null && !e.newRow["BPAM_RECORDDATE"].ToString()!.Equals(""))
                {
                    e.newRow["BPAM_RECORDDATE"] = e.newRow["BPAM_RECORDDATE"].ToString()!.Substring(0, 10);
                }
                if (e.newRow["BPAM_ALERTYN"] != null && e.newRow["BPAM_ALERTYN"].ToString()!.Equals("True"))
                {
                    e.newRow["BPAM_ALERTYN"] = "y";
                }
                else
                {
                    e.newRow["BPAM_ALERTYN"] = "n";
                }
                if (e.newRow["BPAM_READYN"] != null && e.newRow["BPAM_READYN"].ToString()!.Equals("True"))
                {
                    e.newRow["BPAM_READYN"] = "y";
                }
                else
                {
                    e.newRow["BPAM_READYN"] = "n";
                }
                if (e.newRow["BPAM_NOTICEMSG"] == null)
                {
                    e.newRow["BPAM_NOTICEMSG"] = "";
                }
                e.newRow["BPAD_RECORDUSERID"] = "";
                if (e.newRow["BPAM_LANDID"] != null && !e.newRow["BPAM_LANDID"].ToString()!.Equals(""))
                {
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();
                    string sql = @" SELECT 
                               FLM_FAMERNO
                            FROM AGBFARMLANDM
                            WHERE 1=1
                            AND FLM_LANDID  = @FLM_LANDID
                            AND FLM_FARMID  = @FLM_FARMID
                            AND FLM_CMP  = @FLM_CMP; ";

                    l_ht.Clear();
                    l_ht.Add("@FLM_CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                    int.TryParse(e.newRow["BPAM_FARMID"].ToString(), out int _farmid);
                    l_ht.Add("@FLM_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
                    int.TryParse(e.newRow["BPAM_LANDID"].ToString(), out int _landid);
                    l_ht.Add("@FLM_LANDID", new StructureSQLParameter(_landid, SqlDbType.Int));
                    DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);

                    if (l_dt != null && l_dt.Rows.Count > 0)
                    {
                        e.newRow["BPAM_RECORDUSERID"] = l_dt.Rows[0]["FLM_FAMERNO"].ToString();
                    }
                }

                List<string> IMG_URLs = new List<string>(); 

                var result2 = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGI", "agibrownplanthopperalertd", "bpad_imgno", user.PNO, e.newRow["BPAM_LANDID"].ToString()).FirstOrDefault().Value;
                int index = 0;
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        index++;
                        item.newRow["BPAD_CMP"] = user.CMP;
                        item.newRow["BPAD_FARMID"] = e.newRow["BPAM_FARMID"];
                        item.newRow["BPAD_LANDID"] = e.newRow["BPAM_LANDID"];
                        item.newRow["BPAD_IMGNO"] = result2.ToString() + "_" + index;
                        item.newRow["BPAD_NOTICEID"] = bpam_noticeid;
                        item.newRow["BPAD_RECORDUSERID"] = e.newRow["BPAM_RECORDUSERID"].ToString();
                        IMG_URLs.Add(_configuration["WebUrl:BackendRoot"].ToString() + "/img/brown_planthopper/" + item.newRow["BPAD_IMGPATH"]);
                    }
                }
                var response = new BrownPlanthopperResponse();
                try
                {
                    response = await UploadBrownPlanthopper(user.FARMERNO, e.newRow["BPAM_LANDID"].ToString(), bpam_noticeid, IMG_URLs);
                }
                catch (Exception ex) 
                { 
                }
                finally
                {
                    if (response.isSuccess.ToLower() != "ok")
                    {
                        // 再傳一次
                        response = await UploadBrownPlanthopper(user.FARMERNO, e.newRow["BPAM_LANDID"].ToString(), bpam_noticeid, IMG_URLs);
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
            //keyField = new string[] { "BPAM_CMP", "BPAM_FARMID", "BPAM_LANDID", "BPAM_NOTICEID" },
            //公司代碼
            public string BPAM_CMP { get; set; }
            //農場名稱
            public string BPAM_FARMID { get; set; }
            //農地名稱
            public string BPAM_LANDID { get; set; }
            //辨識日期區間
            public DateTime? BPAM_RECORDDATES { get; set; }
            public DateTime? BPAM_RECORDDATEE { get; set; }
            //是否預警
            public string BPAM_ALERTYN { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.BPAM_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.BPAM_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(M.BPAM_CMP,'') = @BPAM_CMP)";
                e.ht.Add("@BPAM_CMP", new StructureSQLParameter(l_Search.BPAM_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.BPAM_FARMID))
            {
                int.TryParse(l_Search.BPAM_FARMID, out int BPAM_FARMID);
                l_SQL = l_SQL + " AND (IsNull(M.BPAM_FARMID,'') = @BPAM_FARMID ";
                e.ht.Add("@BPAM_FARMID", new StructureSQLParameter(BPAM_FARMID, SqlDbType.Int));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.BPAM_LANDID))
            {
                int.TryParse(l_Search.BPAM_LANDID, out int BPAM_LANDID);
                l_SQL = l_SQL + " AND (IsNull(M.BPAM_LANDID,'') = @BPAM_LANDID ";
                e.ht.Add("@BPAM_LANDID", new StructureSQLParameter(BPAM_LANDID, SqlDbType.Int));
            }
            //辨識日期區間
            if (l_Search.BPAM_RECORDDATES != null)
            {
                l_SQL = l_SQL + " AND M.BPAM_RECORDDATE >= @BPAM_RECORDDATES ";
                e.ht.Add("@BPAM_RECORDDATES", new StructureSQLParameter(l_Search.BPAM_RECORDDATES, SqlDbType.DateTime));
            }
            if (l_Search.BPAM_RECORDDATEE != null)
            {
                l_SQL = l_SQL + " AND M.BPAM_RECORDDATE <= @BPAM_RECORDDATEE ";
                e.ht.Add("@BPAM_RECORDDATEE", new StructureSQLParameter(l_Search.BPAM_RECORDDATEE, SqlDbType.DateTime));
            }
            //是否預警
            if (!string.IsNullOrEmpty(l_Search.BPAM_ALERTYN))
            {
                l_SQL = l_SQL + " AND (IsNull(M.BPAM_ALERTYN,'') = @BPAM_ALERTYN ";
                e.ht.Add("@BPAM_ALERTYN", new StructureSQLParameter(l_Search.BPAM_ALERTYN, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL
            string l_SQL_D = @" 
                SELECT M.*
                FROM AGIBROWNPLANTHOPPERALERTD M 
                WHERE 1=1
                AND BPAD_NOTICEID=@BPAD_NOTICEID
                ORDER BY M.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
		        //Detail 1
		        new DetailClass()
                {
                    tableName = "AGIBROWNPLANTHOPPERALERTD",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "BPAD_CMP", "BPAD_FARMID", "BPAD_LANDID", "BPAD_NOTICEID", "BPAD_IMGNO"},
                    linkKey_M = new string[] { "BPAM_NOTICEID" },
                    linkKey = new string[] { "BPAD_NOTICEID"},
                    notNullField = new string[] { },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        }
            };
        }
    }
}
