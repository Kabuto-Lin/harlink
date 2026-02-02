using HarLink.App_Libs;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using System.Collections;
using System.Data;

namespace HarLink.Controllers.agd
{
    /// <summary>
    /// 程式名稱: 農情查詢
    /// 系統代號: AGD001Q
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGD001QController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGD001QController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGD001QController")
        {
            _httpContextAccessor = httpContextAccessor;
        }

        [HttpGet]
        [Route("EPIDEMIC")]
        public IActionResult EPIDEMIC()
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT ce_subject,ce_body,ce_prescription,ce_city,ce_plantname,ce_pubdate,ce_issue
                FROM agkcropepidemic
                order by ce_pubdate DESC";

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "EPIDEMIC";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }
        [HttpGet]
        [Route("WEATHERFORECASTDATA")]
        public IActionResult WEATHERFORECASTDATA(string COUNTRY_ID)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT wfd_countryid,wfd_starttime,wfd_endtime,wfd_elementname,wfd_value
                FROM agkweatherforecastdata
                where wfd_countryid=@wfd_countryid 
                and wfd_starttime>DATEADD(hour, -3, GETDATE())
                order by wfd_starttime";

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "WEATHERFORECASTDATA";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }

        [HttpGet]
        [Route("VEGETABLEMARKET")]
        public IActionResult VEGETABLEMARKET()
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT vm_marketcode AS [KEY] ,vm_marketname AS [DESC] 
                FROM agkvegetablemarket";

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "VEGETABLEMARKET";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }

        [HttpGet]
        [Route("VEGETABLECROP")]
        public IActionResult VEGETABLECROP(string VQ_MARKETCODE)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT distinct vq_cropcode AS [KEY],vq_cropname AS [DESC]
                FROM agkvegetablequotes
                where vq_marketcode=@vq_marketcode
                order by vq_cropcode";

            l_ht.Clear();
            l_ht.Add("@vq_marketcode", new StructureSQLParameter(VQ_MARKETCODE, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "VEGETABLECROP";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }

        [HttpGet]
        [Route("VEGETABLEQUOTES")]
        public IActionResult VEGETABLEQUOTES(string VQ_MARKETCODE, string VQ_CROPCODE, string VQ_TRANSDATE)
        {
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                SELECT vq_cropcode,vq_cropname,vq_marketcode,vq_marketname,vq_transdate,
                    vq_upperprice,vq_middleprice,vq_lowerprice,vq_avgprice,vq_transquantity
                FROM agkvegetablequotes
                where vq_marketcode=@vq_marketcode 
                AND (vq_cropcode=@vq_cropcode OR @vq_cropcode IS NULL OR @vq_cropcode='')
                AND (vq_transdate=@vq_transdate OR @vq_transdate IS NULL OR @vq_transdate='')";

            l_ht.Clear();
            l_ht.Add("@vq_marketcode", new StructureSQLParameter(VQ_MARKETCODE, SqlDbType.NVarChar));
            l_ht.Add("@vq_cropcode", new StructureSQLParameter(VQ_CROPCODE, SqlDbType.NVarChar));
            l_ht.Add("@vq_transdate", new StructureSQLParameter(VQ_TRANSDATE, SqlDbType.NVarChar));
            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "VEGETABLEQUOTES";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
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
        public IActionResult DL()
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGD001Q", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select m.* 
                    from AGSGRHSENSOR m
                    where 1=1 
                    order by m.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGSGRHSENSOR",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "GS_SENSORNO" },
                notNullField = new string[] { "GS_SENSORNO", "GS_SENSORID" },//不可空白欄位
                noEditButInsertField = new string[] { "GS_SENSORNO", "GS_SENSORID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "廠商感測設備表",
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
                e.newRow["GS_SENSORNO"] = Decimal.ToInt32(getNewId());
                if (e.newRow["GS_DISPLAYYN"] != null && e.newRow["GS_DISPLAYYN"].ToString()!.Equals("True"))
                {
                    e.newRow["GS_DISPLAYYN"] = "Y";
                }
                else
                {
                    e.newRow["GS_DISPLAYYN"] = "N";
                }
            }
            if (e.status == enStatus.Edit)
            {
                if (e.newRow["GS_DISPLAYYN"] != null && e.newRow["GS_DISPLAYYN"].ToString()!.Equals("True"))
                {
                    e.newRow["GS_DISPLAYYN"] = "Y";
                }
                else
                {
                    e.newRow["GS_DISPLAYYN"] = "N";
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

        public decimal getNewId()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(GS_SENSORNO),0)+2
                from AGSGRHSENSOR
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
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
            public string GS_SENSORNAME { get; set; }
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            string l_SQL = "";
            //名稱
            if (!string.IsNullOrEmpty(l_Search.GS_SENSORNAME))
            {
                l_SQL = l_SQL + " AND m.GS_SENSORNAME LIKE '%'+@GS_SENSORNAME+'%' ";
                e.ht.Add("@GS_SENSORNAME", new StructureSQLParameter(l_Search.GS_SENSORNAME, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"";

            //回傳Detail Object
            return new DetailClass[]
            {};
        }
    }
}
