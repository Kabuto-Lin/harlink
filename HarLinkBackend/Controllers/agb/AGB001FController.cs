using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core;
using KSIKernel_Core.CryptoHelper;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Reporting.Map.WebForms.BingMaps;
using Newtonsoft.Json;
using System.Collections;
using System.Data;
using System.Security.Cryptography;
using System.Text;
using System.Web;

namespace HarLink.Controllers.agb
{
    /// <summary>
    /// 程式名稱: 農場維護
    /// 系統代號: AGB001F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGB001FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGB001FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGB001FController")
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
            this.masterClass.opData.Tables.Add(agbModel.GET_TAFTCLASS_DL("TAFTCLASS_DL", "Y"));
            this.masterClass.opData.Tables.Add(agbModel.GET_USER_DL("USER_DL", user.CMP, "Y"));
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string CLASSSERNO)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(CLASSSERNO))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTFARMER_DL("TAFTFARMER_DL", CLASSSERNO, "Y"));
            }

            return this.doInitResult();
        }
        [HttpPost]
        [Route("CreateUser")]
        public IActionResult CreateUser([FromForm] string no, [FromForm] string na, [FromForm] string pass)
        {
            SeqNumService seqNumService = new SeqNumService();
            var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbfarmer", "fer_farmerno", "", "").FirstOrDefault().Value;
            int af_farmid = int.Parse(result.ToString());
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            string l_SQL = @"
                INSERT INTO [dbo].[SYSPASMI]
                   ([pass_no]
                   ,[pass_na]
                   ,[pass_eng]
                   ,[pass_wd]
                   ,[pass_salt]
                   ,[pass_code]
                   ,[pass_id]
                   ,[dpd_no]
                   ,[ros_no]
                   ,[rob_no]
                   ,[emp_no]
                   ,[pass_type]
                   ,[spe_code]
                   ,[e_mail]
                   ,[str_no]
                   ,[start_date]
                   ,[end_date]
                   ,[crt_no]
                   ,[crt_date]
                   ,[pwd_reset_date]
                   ,[pwd_chg_date]
                   ,[rol_no]
                   ,[tel_m]
                   ,[f_cnt]
                   ,[del_cd]
                   ,[ldate]
                   ,[fdate]
                   ,[class_id]
                   ,[class_serno]
                   ,[tgap_token]
                   ,[line_notifytoken]
                   ,[farm_id]
                   ,[upd_no]
                   ,[upd_date]
                   ,[cmp]
                   ,[farmerno]
                   ,[refresh_token]
                   ,[refresh_token_expirytime])
             VALUES
                   (@pass_no
                   ,@pass_na
                   ,''
                   ,@pass_wd
                   ,@pass_salt
                   ,'0'
                   ,''
                   ,@dpd_no
                   ,''
                   ,''
                   ,''
                   ,'P'
                   ,''
                   ,''
                   ,''
                   ,'1900-01-01'
                   ,'2099-01-01'
                   ,@crt_no
                   ,@crt_date
                   ,'1900-01-01'
                   ,'1900-01-01'
                   ,''
                   ,''
                   ,0
                   ,0
                   ,null
                   ,null
                   ,''
                   ,null
                   ,''
                   ,''
                   ,null
                   ,null
                   ,null
                   ,@cmp
                   ,@af_farmid
                   ,''
                   ,null);
            INSERT INTO [dbo].[SYSPTGMI]
                       ([cpmid]
                       ,[pass_no]
                       ,[gpass_no])
                 VALUES
                       (@cmp
                       ,@pass_no
                       ,'FAMER_DEFAULT');";

            string pass_salt = "";
            using (MD5 md5 = MD5.Create())
            {
                byte[] inputBytes = Encoding.UTF8.GetBytes(Guid.NewGuid().ToString());
                byte[] hashBytes = md5.ComputeHash(inputBytes);

                // 轉成十六進位格式
                StringBuilder sb = new StringBuilder();
                foreach (byte b in hashBytes)
                    sb.Append(b.ToString("X2")); // X2 表示兩位十六進位大寫

                pass_salt =  sb.ToString();
            }
            string SHA_PassWd = SHACryptoHelper.EncryptSHA256(pass_salt + pass);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            l_ht.Clear();
            l_ht.Add("@pass_no", new StructureSQLParameter(no, SqlDbType.NVarChar));
            l_ht.Add("@pass_na", new StructureSQLParameter(na, SqlDbType.NVarChar));
            l_ht.Add("@pass_wd", new StructureSQLParameter(SHA_PassWd, SqlDbType.NVarChar));
            l_ht.Add("@pass_salt", new StructureSQLParameter(pass_salt, SqlDbType.NVarChar));
            l_ht.Add("@dpd_no", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            l_ht.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
            l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
            l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            l_ht.Add("@af_farmid", new StructureSQLParameter(af_farmid, SqlDbType.Int));
            string msg = l_dbc.DbExecuteScalar_Str(l_SQL, l_ht);

            return new OkObjectResult(JsonConvert.SerializeObject(new { msg }));
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGB001F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select bf.* 
                    from AGBFARM bf 
                    where 1=1 
                    order by CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGBFARM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[2] { "BF_CMP", "BF_FARMID" },
                notNullField = new string[4] { "BF_CMP", "BF_FARMID", "BF_FARMNAME", "BF_CONTACT" },//不可空白欄位
                noEditButInsertField = new string[2] { "BF_CMP", "BF_FARMID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "農場表",
                OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                encryptKeyName = "AES256key"
            };
        }

        [HttpGet]
        [Route("CHECKDEL")]
        public IActionResult CHECKDEL([FromQuery] string FARMID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(FARMID))
            {
                Hashtable a_HT = new Hashtable {
                        {
                            "@FARMID",
                            new StructureSQLParameter(FARMID, SqlDbType.NVarChar)
                        }
                    };
                string sql = @"
                        SELECT COUNT(1)
                        FROM agbfarmlandm WHERE flm_farmid=@FARMID;
                    ";
                this.masterClass.opData.Tables.Add(getOpData("AGBFARMLANDM", sql, a_HT));
                sql = @"
                        SELECT COUNT(1)
                        FROM agbcrop WHERE bc_farmid=@FARMID;
                    ";
                this.masterClass.opData.Tables.Add(getOpData("AGBCROP", sql, a_HT));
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
                e.newRow["BF_CMP"] = user.CMP;
                e.newRow["BF_FARMID"] = Decimal.ToInt32(getNewId());
                e.newRow["BF_CONTACT"] = HttpUtility.HtmlDecode(e.newRow["BF_CONTACT"].ToString());

                e.newRow["BF_CLASSSERNO"] = "";
                if (e.newRow["BF_CLASSID"] != null && e.newRow["BF_CLASSID"] != DBNull.Value && !string.IsNullOrEmpty(e.newRow["BF_CLASSID"]?.ToString()))
                {
                    DataTable dt = agbModel.GET_TAFTCLASS_DL("", "");
                    if (dt != null && dt.Rows.Count > 0)
                    {
                        foreach (DataRow dr in dt.Rows)
                        {
                            if (dr["DESC"].ToString().Equals(e.newRow["BF_CLASSID"]?.ToString()))
                            {
                                string KEY = dr["KEY"].ToString();
                                int.TryParse(KEY, out int value);
                                e.newRow["BF_CLASSSERNO"] = value;
                            }
                        }
                    }
                }
                else
                {
                    e.newRow["BF_CLASSID"] = null;
                    e.newRow["BF_CLASSSERNO"] = null;
                }

                DataTable dt1 = agbModel.GET_USER_DL("USER_DL", user.CMP, "");
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["FER_CMP"] = user.CMP;
                        item.newRow["FER_FARMID"] = e.newRow["BF_FARMID"];
                        item.newRow["FER_FARMERNAME"] = "";
                        for (int i = 0; i < dt1.Rows.Count; i++)
                        {
                            if (dt1.Rows[i]["KEY"].ToString() == item.newRow["FER_FARMERNO"].ToString())
                            {
                                item.newRow["FER_FARMERNAME"] = dt1.Rows[i]["DESC"].ToString();
                                break;
                            }
                        }

                        DBController l_dbc = new DBController();
                        Hashtable l_ht = new Hashtable();

                        string sql = @" SELECT 
                                CMP, PASS_NO, PASS_TYPE
                            FROM SYSPASMI 
                            WHERE 1=1
                            AND farmerno = @farmerno; ";
                        l_ht.Clear();
                        int.TryParse(item.newRow["FER_FARMERNO"].ToString(), out int farmerno);
                        l_ht.Add("@farmerno", new StructureSQLParameter(farmerno, SqlDbType.Int));
                        DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);

                        string CMP = "";
                        string PNO = "";
                        string PASS_TYPE = "";
                        if (l_dt.Rows.Count > 0)
                        {
                            CMP = l_dt.Rows[0]["CMP"].ToString();
                            PNO = l_dt.Rows[0]["PASS_NO"].ToString();
                            PASS_TYPE = l_dt.Rows[0]["PASS_TYPE"].ToString();
                        }

                        if (PASS_TYPE != "M")
                        {
                            if (item.newRow["FER_ISFARMERMANAGER"] != null && item.newRow["FER_ISFARMERMANAGER"].ToString()!.Equals("True"))
                            {
                                item.newRow["FER_ISFARMERMANAGER"] = "1";
                                string l_SQL = @"
                                UPDATE [SYSPASMI] SET
                                   [pass_type] = @pass_type
                                WHERE [farmerno] = @farmerno;

                                UPDATE [SYSPTGMI] SET
                                    [gpass_no] = 'FARMER_LEADER'
                                WHERE [cpmid] = @cpmid
                                AND [pass_no] = @pass_no;";
                                l_ht.Clear();
                                l_ht.Add("@pass_type", new StructureSQLParameter("L", SqlDbType.NVarChar));
                                l_ht.Add("@farmerno", new StructureSQLParameter(farmerno, SqlDbType.Int));
                                l_ht.Add("@cpmid", new StructureSQLParameter(CMP, SqlDbType.NVarChar));
                                l_ht.Add("@pass_no", new StructureSQLParameter(PNO, SqlDbType.NVarChar));
                                string msg = l_dbc.DbExecuteScalar_Str(l_SQL, l_ht);
                            }
                            else
                            {
                                item.newRow["FER_ISFARMERMANAGER"] = "0";
                                if (!agbModel.IsOtherFarmermanager(CMP, PNO, e.newRow["BF_FARMID"].ToString()))
                                {
                                    string l_SQL = @"
                                        UPDATE [SYSPASMI] SET
                                           [pass_type] = @pass_type
                                        WHERE [farmerno] = @farmerno;

                                        UPDATE [SYSPTGMI] SET
                                           [gpass_no] = 'FAMER_DEFAULT'
                                        WHERE [cpmid] = @cpmid
                                        AND [pass_no] = @pass_no;";

                                    l_ht.Clear();
                                    l_ht.Add("@pass_type", new StructureSQLParameter("P", SqlDbType.NVarChar));
                                    l_ht.Add("@farmerno", new StructureSQLParameter(farmerno, SqlDbType.Int));
                                    l_ht.Add("@cpmid", new StructureSQLParameter(CMP, SqlDbType.NVarChar));
                                    l_ht.Add("@pass_no", new StructureSQLParameter(PNO, SqlDbType.NVarChar));
                                    string msg = l_dbc.DbExecuteScalar_Str(l_SQL, l_ht);
                                }
                            }
                        }
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["BF_CONTACT"] = HttpUtility.HtmlDecode(e.newRow["BF_CONTACT"].ToString());

                e.newRow["BF_CLASSSERNO"] = "";
                if (e.newRow["BF_CLASSID"] != null && e.newRow["BF_CLASSID"] != DBNull.Value && !string.IsNullOrEmpty(e.newRow["BF_CLASSID"]?.ToString()))
                {
                    DataTable dt = agbModel.GET_TAFTCLASS_DL("", "");
                    if (dt != null && dt.Rows.Count > 0)
                    {
                        foreach (DataRow dr in dt.Rows)
                        {
                            if (dr["DESC"].ToString().Equals(e.newRow["BF_CLASSID"]?.ToString()))
                            {
                                string KEY = dr["KEY"].ToString();
                                int.TryParse(KEY, out int value);
                                e.newRow["BF_CLASSSERNO"] = value;
                            }
                        }
                    }
                }
                else
                {
                    e.newRow["BF_CLASSID"] = null;
                    e.newRow["BF_CLASSSERNO"] = null;
                }

                DataTable dt1 = agbModel.GET_USER_DL("USER_DL", user.CMP, "");
                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["FER_CMP"] = user.CMP;
                        item.newRow["FER_FARMID"] = e.newRow["BF_FARMID"];
                        item.newRow["FER_FARMERNAME"] = "";
                        for (int i = 0; i < dt1.Rows.Count; i++)
                        {
                            if (dt1.Rows[i]["KEY"].ToString() == item.newRow["FER_FARMERNO"].ToString())
                            {
                                item.newRow["FER_FARMERNAME"] = dt1.Rows[i]["DESC"].ToString();
                                break;
                            }
                        }
                        DBController l_dbc = new DBController();
                        Hashtable l_ht = new Hashtable();

                        string sql = @" SELECT 
                                CMP, PASS_NO, PASS_TYPE
                            FROM SYSPASMI 
                            WHERE 1=1
                            AND farmerno = @farmerno; ";
                        l_ht.Clear();
                        int.TryParse(item.newRow["FER_FARMERNO"].ToString(), out int farmerno);
                        l_ht.Add("@farmerno", new StructureSQLParameter(farmerno, SqlDbType.Int));
                        DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);

                        string CMP = "";
                        string PNO = "";
                        string PASS_TYPE = "";
                        if (l_dt.Rows.Count > 0)
                        {
                            CMP = l_dt.Rows[0]["CMP"].ToString();
                            PNO = l_dt.Rows[0]["PASS_NO"].ToString();
                            PASS_TYPE = l_dt.Rows[0]["PASS_TYPE"].ToString();
                        }

                        if (PASS_TYPE != "M")
                        {
                            if (item.newRow["FER_ISFARMERMANAGER"] != null && item.newRow["FER_ISFARMERMANAGER"].ToString()!.Equals("True"))
                            {
                                item.newRow["FER_ISFARMERMANAGER"] = "1";
                                string l_SQL = @"
                                UPDATE [SYSPASMI] SET
                                   [pass_type] = @pass_type
                                WHERE [farmerno] = @farmerno;

                                UPDATE [SYSPTGMI] SET
                                    [gpass_no] = 'FARMER_LEADER'
                                WHERE [cpmid] = @cpmid
                                AND [pass_no] = @pass_no;";
                                l_ht.Clear();
                                l_ht.Add("@pass_type", new StructureSQLParameter("L", SqlDbType.NVarChar));
                                l_ht.Add("@farmerno", new StructureSQLParameter(farmerno, SqlDbType.Int));
                                l_ht.Add("@cpmid", new StructureSQLParameter(CMP, SqlDbType.NVarChar));
                                l_ht.Add("@pass_no", new StructureSQLParameter(PNO, SqlDbType.NVarChar));
                                string msg = l_dbc.DbExecuteScalar_Str(l_SQL, l_ht);
                            }
                            else
                            {
                                item.newRow["FER_ISFARMERMANAGER"] = "0";
                                if (!agbModel.IsOtherFarmermanager(CMP, PNO, e.newRow["BF_FARMID"].ToString()))
                                {
                                    string l_SQL = @"
                                        UPDATE [SYSPASMI] SET
                                           [pass_type] = @pass_type
                                        WHERE [farmerno] = @farmerno;

                                        UPDATE [SYSPTGMI] SET
                                           [gpass_no] = 'FAMER_DEFAULT'
                                        WHERE [cpmid] = @cpmid
                                        AND [pass_no] = @pass_no;";

                                    l_ht.Clear();
                                    l_ht.Add("@pass_type", new StructureSQLParameter("P", SqlDbType.NVarChar));
                                    l_ht.Add("@farmerno", new StructureSQLParameter(farmerno, SqlDbType.Int));
                                    l_ht.Add("@cpmid", new StructureSQLParameter(CMP, SqlDbType.NVarChar));
                                    l_ht.Add("@pass_no", new StructureSQLParameter(PNO, SqlDbType.NVarChar));
                                    string msg = l_dbc.DbExecuteScalar_Str(l_SQL, l_ht);
                                }
                            }
                        }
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
                select isNull(Max(BF_FARMID),0)+1
                from AGBFARM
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
            public string BF_CMP { get; set; }
            //農場名稱
            public string BF_FARMID { get; set; }
            //農友名稱
            public string BF_FARMERNO { get; set; }

    }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.BF_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.BF_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(bf.BF_CMP,'') = @BF_CMP)";
                e.ht.Add("@BF_CMP", new StructureSQLParameter(l_Search.BF_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.BF_FARMID))
            {
                int.TryParse(l_Search.BF_FARMID, out int BF_FARMID);
                l_SQL = l_SQL + " AND bf.BF_FARMID = @BF_FARMID ";
                e.ht.Add("@BF_FARMID", new StructureSQLParameter(BF_FARMID, SqlDbType.Int));
            }
            //農友名稱
            if (!string.IsNullOrEmpty(l_Search.BF_FARMERNO))
            {
                Hashtable a_HT = new Hashtable {
                        {
                            "@FER_CMP",
                            new StructureSQLParameter(user.CMP, SqlDbType.NVarChar)
                        },
                        {
                            "@FER_FARMERNO",
                            new StructureSQLParameter(l_Search.BF_FARMERNO, SqlDbType.NVarChar)
                        }
                    };
                string sql = @"
                        SELECT FER_FARMID
                        FROM AGBFARMER WHERE FER_CMP=@FER_CMP AND FER_FARMERNO=@FER_FARMERNO;
                    ";
                DataTable opData = getOpData("FARMER", sql, a_HT);
                l_SQL = l_SQL + " AND ( 1 = 0 ";
                for (int i = 0; i < opData.Rows.Count; i++)
                {
                    int.TryParse(opData.Rows[i]["FER_FARMID"].ToString(), out int BF_FARMID);
                    l_SQL = l_SQL + $" OR bf.BF_FARMID = @BF_FARMERNO{i} ";
                    e.ht.Add($"@BF_FARMERNO{i}", new StructureSQLParameter(BF_FARMID, SqlDbType.Int));
                }
                l_SQL = l_SQL + ") ";
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select bf.* 
                    from AGBFARMER bf 
                    where 1=1 
                    and FER_CMP = @FER_CMP 
                    and FER_FARMID = @FER_FARMID 
                    order by CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[1]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGBFARMER",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "FER_CMP", "FER_FARMID", "FER_FARMERNO" },
                    linkKey_M = new string[] { "BF_CMP", "BF_FARMID" },
                    linkKey = new string[] { "FER_CMP", "FER_FARMID" },
                    notNullField = new string[] { "FER_CMP", "FER_FARMID", "FER_FARMERNO" },//不可空白欄位
                    noEditButInsertField = new string[] { "FER_CMP", "FER_FARMID", "FER_FARMERNO" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
    }
}
