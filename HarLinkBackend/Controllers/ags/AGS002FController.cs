using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Config;
using HarLink.Services;
using iTextSharp.text;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using System.Collections;
using System.Data;
using System.Data.SqlClient;
using System.Xml.Linq;
using static HarLink.Controllers.agb.AGB003FController;
using static iTextSharp.text.pdf.AcroFields;

namespace HarLink.Controllers.ags
{
    /// <summary>
    /// 程式名稱: 感測器安裝維護
    /// 系統代號: AGS002F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGS002FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGS002FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGS002FController")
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
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string DTSNO)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件


            Hashtable a_HT = new Hashtable();
            string sql = @"
                    select d.*, 
                        case 
                            when m.SG_SENSORNO is not null then 'Y'
                            else 'N'
                        end as GS_DTSYN
                        from AGSGRHSENSOR d
                        left join 
                            AGSGRHSENSORSET m on d.GS_SENSORNO = m.SG_SENSORNO and (m.SG_DTSNO = @DTSNO or @DTSNO = '')
                        where 1=1 
                        order by d.CRT_DATE DESC ";
            a_HT.Add("@DTSNO", new StructureSQLParameter(DTSNO, SqlDbType.NVarChar));
            DataTable opData = getOpData("DTSNO", sql, a_HT);
            this.masterClass.opData.Tables.Add(opData);

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGS002F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct m.SG_DTSNO, m.SG_DTSNAME
                    from AGSGRHSENSORSET m
                    where 1=1 
                    order by m.SG_DTSNO DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGSGRHSENSORSET",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "SG_DTSNO" },
                notNullField = new string[] { "SG_DTSNO" },//不可空白欄位
                noEditButInsertField = new string[] { "SG_DTSNO" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "感測器安裝維護表",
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
            return this.Edit( a_dr);
        }
        void l_Master_Posting(object sender, CancelMsgEventArgs e)
        {
            if (e.status == enStatus.Insert)
            {
            }
            if (e.status == enStatus.Edit)
            {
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
            DBController dBController = new DBController();
            Hashtable hashtable = new Hashtable();
            string connectionString = dBController.ConnStr;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            using (SqlConnection sqlConnection = new SqlConnection(connectionString))
            {
                sqlConnection.Open();
                using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                {
                    try
                    {
                        string SG_DTSNO = a_dr.masterRow.newRow["SG_DTSNO"].ToString();
                        string SG_DTSNAME = a_dr.masterRow.newRow["SG_DTSNAME"].ToString();
                        string sql = @"
                                    DELETE FROM AGSGRHSENSORSET
                                        WHERE SG_DTSNO = @SG_DTSNO";
                        hashtable.Clear();
                        hashtable.Add("@SG_DTSNO", new StructureSQLParameter(SG_DTSNO, SqlDbType.NVarChar));
                        int effent = dBController.DbExecuteNonQuery(sql, hashtable, sqlConnection, sqlTransaction);
                        int i = 0;
                        foreach (var row in a_dr.details[0].rows)
                        {
                            if (row.newRow["GS_DTSYN"] != null && row.newRow["GS_DTSYN"].ToString()!.Equals("True"))
                            {
                                string GS_SENSORNO = row.newRow["GS_SENSORNO"].ToString();
                                sql = @"
                                INSERT INTO AGSGRHSENSORSET
                                        (SG_DTSNO
                                        ,SG_SENSORNO
                                        ,SG_DTSNAME
                                        ,crt_no
                                        ,crt_date
                                        ,crt_ip)
                                    VALUES
                                        (@SG_DTSNO
                                        ,@SG_SENSORNO
                                        ,@SG_DTSNAME
                                        ,@crt_no
                                        ,@crt_date
                                        ,@crt_ip)";
                                hashtable.Clear();
                                hashtable.Add("@SG_DTSNO", new StructureSQLParameter(SG_DTSNO, SqlDbType.NVarChar));
                                hashtable.Add("@SG_SENSORNO", new StructureSQLParameter(GS_SENSORNO, SqlDbType.Int));
                                hashtable.Add("@SG_DTSNAME", new StructureSQLParameter(SG_DTSNAME, SqlDbType.NVarChar));
                                hashtable.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                var ipAddress = GetHttpContextIP();
                                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
                                int effent1 = dBController.DbExecuteNonQuery(sql, hashtable, sqlConnection, sqlTransaction);
                            }                            
                        }
                        sqlTransaction.Commit();
                    }
                    catch (Exception ex)
                    {
                        sqlTransaction.Rollback();
                        throw ex;
                    }
                }
            }
            return this.doInitResult();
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
            DBController dBController = new DBController();
            Hashtable hashtable = new Hashtable();
            string connectionString = dBController.ConnStr;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            using (SqlConnection sqlConnection = new SqlConnection(connectionString))
            {
                sqlConnection.Open();
                using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                {
                    try
                    {
                        string SG_DTSNO = a_dr.masterRow.newRow["SG_DTSNO"].ToString();
                        string SG_DTSNAME = a_dr.masterRow.newRow["SG_DTSNAME"].ToString();
                        string sql = @"
                                    DELETE FROM AGSGRHSENSORSET
                                        WHERE SG_DTSNO = @SG_DTSNO";
                        hashtable.Clear();
                        hashtable.Add("@SG_DTSNO", new StructureSQLParameter(SG_DTSNO, SqlDbType.NVarChar));
                        int effent = dBController.DbExecuteNonQuery(sql, hashtable, sqlConnection, sqlTransaction);
                        sqlTransaction.Commit();
                    }
                    catch (Exception ex)
                    {
                        sqlTransaction.Rollback();
                        throw ex;
                    }
                }
            }
            return this.doInitResult();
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
            //名稱
            public string SG_DTSNAME { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            string l_SQL = "";
            //名稱
            if (!string.IsNullOrEmpty(l_Search.SG_DTSNAME))
            {
                l_SQL = l_SQL + " AND m.SG_DTSNAME LIKE '%'+@SG_DTSNAME+'%' ";
                e.ht.Add("@SG_DTSNAME", new StructureSQLParameter(l_Search.SG_DTSNAME, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"select d.*, 
                        case 
                            when m.SG_SENSORNO is not null then 'Y'
                            else 'N'
                        end as GS_DTSYN
                        from AGSGRHSENSOR d
                        left join 
                            AGSGRHSENSORSET m on d.GS_SENSORNO = m.SG_SENSORNO 
                        where 1=1 
                        order by d.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
                //new DetailClass()
                //{
                //    tableName = "AGSGRHSENSOR",
                //    sQL = l_SQL_D.ToString(),
                //    keyField = new string[] { "GS_SENSORNO" },
                //    linkKey_M = new string[]{ "SG_SENSORNO" },
                //    linkKey = new string[] { "GS_SENSORNO" },
                //    notNullField = new string[] { },//不可空白欄位
                //    noEditButInsertField = new string[] { },//不可編輯,但可新增欄位
                //    noEditField = new string[] { },//不可編輯欄位
                //    noCopyField = null,//不可複製欄位
                //    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                //    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                //},
            };
        }
    }
}
