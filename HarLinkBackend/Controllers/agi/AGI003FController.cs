using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core.Database;
using KSIKernel_Core;
using Microsoft.AspNetCore.Mvc;
using System.Collections;
using System.Data;

namespace HarLink.Controllers.agi
{
    /// <summary>
    /// 程式名稱: 稻熱病農地群組設定(含通知)
    /// 系統代號: AGI003F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGI003FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGI003FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGI003FController")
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
        [Route("ALERT")]
        public IActionResult ALERT([FromQuery] string BLAST_ID)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            Hashtable l_ht2 = new Hashtable();
            string sql_s = @" 
                -- 從 aginoticemsg 表選擇並將值存入變數
                SELECT 
                    firsttxt,
                    sectxt,
                    prevent
                FROM aginoticemsg;";

            l_ht.Clear();
            DataTable l_dt = l_dbc.FillDataTable(sql_s, l_ht);

            var ipAddress = GetHttpContextIP();

            string sql_sss = @" 
                SELECT 
                    M.rbgm_cmp,
                    M.rbgm_farmid,
                    M.rbgm_blastid,  -- 這裡對應到 sysnotice 的 alertid
                    D.rbgd_recorduser, 
                    CASE 
                        WHEN D.rbgd_parlandflag = 'Y' THEN 
                            STRING_AGG(ISNULL(L.flm_landname, ''), ', ') + ' ' + @firsttxt + ' ' + @prevent  -- 如果 rbgd_parlandflag 是 Y
                        ELSE
                            STRING_AGG(ISNULL(L.flm_landname, ''), ', ') + ' ' + @sectxt + ' ' + @prevent  -- 如果 rbgd_parlandflag 是 N
                    END AS rbgd_landid_list
                FROM 
                    [HarLink].[dbo].[agiriceblastgroupd] D
                LEFT JOIN 
                    [HarLink].[dbo].[agiriceblastgroupm] M 
                    ON D.rbgd_blastid = M.rbgm_blastid
                LEFT JOIN 
                    [HarLink].[dbo].[agbfarmlandm] L 
                    ON L.flm_landid = D.rbgd_landid
                WHERE 
                    M.rbgm_blastid = @rbgm_blastid -- 在這裡加入過濾條件，抓勾選的警告筆數
                    AND M.rbgm_cmp = @cmp
                GROUP BY 
                    M.rbgm_cmp, 
                    M.rbgm_farmid,
                    M.rbgm_blastid,  -- 需要在 GROUP BY 中包括 M 的欄位
                    D.rbgd_recorduser, 
                    D.rbgd_parlandflag
                ORDER BY 
                    D.rbgd_recorduser; 
                ";

            int result = 0;
            l_ht.Clear();
            l_ht.Add("@noticeid", new StructureSQLParameter(getNewId(), SqlDbType.Int));
            l_ht.Add("@rbgm_blastid", new StructureSQLParameter(BLAST_ID, SqlDbType.NVarChar));
            l_ht.Add("@firsttxt", new StructureSQLParameter(l_dt.Rows[0]["FIRSTTXT"].ToString(), SqlDbType.NVarChar));
            l_ht.Add("@sectxt", new StructureSQLParameter(l_dt.Rows[0]["SECTXT"].ToString(), SqlDbType.NVarChar));
            l_ht.Add("@prevent", new StructureSQLParameter(l_dt.Rows[0]["PREVENT"].ToString(), SqlDbType.NVarChar));
            l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            l_ht.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
            l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
            l_ht.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
            DataTable l_dt_sss = l_dbc.FillDataTable(sql_sss, l_ht);

            foreach (DataRow dr in l_dt_sss.Rows)
            {
                string sql = @" 
                INSERT INTO [HarLink].[dbo].[sysnotice] 
                (
                    [cmp], 
                    [farmid], 
                    [noticeid], --資料庫自動取號
                    [alertid], 
                    [alertkind], 
                    [farmerno], 
                    [noticetitle], 
                    [noticemessage],  -- 插入動態生成的訊息
                    [readyn], 
                    [crt_no], 
                    [crt_date], 
                    [crt_ip]
                )
                VALUES (
                    @cmp,
                    @rbgm_farmid,
                    @noticeid,
                    @rbgm_blastid,
                    '1',
                    @rbgd_recorduser, 
                    '葉稻熱病預警通知',
                    @rbgd_landid_list,
                    'n',
                    @crt_no, 
                    @crt_date, 
                    @crt_ip);";
                l_ht.Clear();
                l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                l_ht.Add("@rbgm_farmid", new StructureSQLParameter(dr["RBGM_FARMID"].ToString(), SqlDbType.NVarChar));
                l_ht.Add("@noticeid", new StructureSQLParameter(getNewId(), SqlDbType.Int));
                l_ht.Add("@rbgm_blastid", new StructureSQLParameter(BLAST_ID, SqlDbType.NVarChar));
                l_ht.Add("@rbgd_recorduser", new StructureSQLParameter(dr["RBGD_RECORDUSER"].ToString(), SqlDbType.NVarChar));
                l_ht.Add("@rbgd_landid_list", new StructureSQLParameter(dr["RBGD_LANDID_LIST"].ToString(), SqlDbType.NVarChar));
                l_ht.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                l_ht.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));



                string sql_ss = @"
                SELECT 
                    *
                FROM 
                    agiriceblastalert
                WHERE [rba_blastid] IN (
                    SELECT 
                        M.rbgm_blastid
                    FROM 
                        agiriceblastgroupd D
                    LEFT JOIN 
                        agiriceblastgroupm M 
                        ON D.rbgd_blastid = M.rbgm_blastid
                    GROUP BY 
                        M.rbgm_blastid,  -- 必須將這個欄位加入 GROUP BY
                        D.rbgd_recorduser
                ) AND [rba_recorduser] IN (
                    SELECT 
                        D.rbgd_recorduser
                    FROM 
                        agiriceblastgroupd D
                    LEFT JOIN 
                        agiriceblastgroupm M 
                        ON D.rbgd_blastid = M.rbgm_blastid
                    GROUP BY 
                        M.rbgm_blastid,  -- 必須將這個欄位加入 GROUP BY
                        D.rbgd_recorduser
                );";

                l_ht2.Clear();
                l_ht2.Add("@rbgm_blastid", new StructureSQLParameter(BLAST_ID, SqlDbType.NVarChar));
                l_ht2.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                DataTable l_dt_ss = l_dbc.FillDataTable(sql_ss, l_ht2);
                if (!(l_dt_ss.Rows.Count > 0))
                {
                    sql += @"
                    -- 插入 agiriceblastalert 表
                    INSERT INTO agiriceblastalert
                    (
                        [rba_blastid], 
                        [rba_recorduser], 
                        [rba_recorddate], 
                        [rba_msg], 
                        [rba_readyn], 
                        [crt_no], 
                        [crt_date], 
                        [crt_ip]
                    )
                    SELECT 
                        M.rbgm_blastid,  -- 從 sysnotice 使用相同的 blastid
                        D.rbgd_recorduser, 
                        GETDATE(),  -- 當前日期作為記錄日期
                        '葉稻熱病預警通知：' + 
                        -- 使用 CASE WHEN 來拼接 Y 和 N 的訊息
                        COALESCE(
                            STRING_AGG(CASE WHEN D.rbgd_parlandflag = 'y' THEN D.rbgd_landid + ' ' + @firsttxt + ' ' + @prevent END, ', '), 
                            ''
                        ) +
                        COALESCE(
                            STRING_AGG(CASE WHEN D.rbgd_parlandflag = 'n' THEN D.rbgd_landid + ' ' + @sectxt END, ', '), 
                            ''
                        ) AS rba_msg,
                        'n',  -- 設置 rba_readyn 為 'n'，表示未讀取
                        @crt_no, 
                        @crt_date, 
                        @crt_ip
                    FROM 
                        agiriceblastgroupd D
                    LEFT JOIN 
                        agiriceblastgroupm M 
                        ON D.rbgd_blastid = M.rbgm_blastid
                    WHERE 
                        M.rbgm_blastid = @rbgm_blastid  -- 在這裡加入過濾條件
                        AND M.rbgm_cmp = @cmp
                    GROUP BY 
                        M.rbgm_blastid,  -- 必須將這個欄位加入 GROUP BY
                        D.rbgd_recorduser
                    ORDER BY 
                        D.rbgd_recorduser;";

                }
                result += l_dbc.DbExecuteNonQuery(sql, l_ht);
            }

            return Ok(result);
        }
        public decimal getNewId()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(noticeid),0)+1
                from sysnotice
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGI003F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct rbgm.*
                    , bf.BF_FARMNAME as RBGM_FARMNAME
                    from AGIRICEBLASTGROUPM rbgm 
                    left outer join AGBFARM bf on rbgm.RBGM_FARMID=bf.BF_FARMID AND rbgm.RBGM_CMP=bf.BF_CMP 
                    where 1=1 
                    order by rbgm.RBGM_BLASTID ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGIRICEBLASTGROUPM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "RBGM_BLASTID" },
                notNullField = new string[] { "RBGM_BLASTID" },//不可空白欄位
                noEditButInsertField = new string[] { "RBGM_CMP", "RBGM_FARMID", "RBGM_PLANID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "稻熱病農地群組設定表",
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
                e.newRow["RBGM_CMP"] = user.CMP; 
                var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGI", "agiriceblastgroupm", "rbgm_blastid", "", "").FirstOrDefault().Value;
                int rbgm_blastid = int.Parse(result.ToString());
                e.newRow["RBGM_BLASTID"] = rbgm_blastid;
                if (e.newRow["RBGM_PREFLYDATE"] != null && e.newRow["RBGM_PREFLYDATE"].ToString()!.Equals(""))
                {
                    e.newRow["RBGM_PREFLYDATE"] = null;
                }
                if (e.newRow["RBGM_FLYDATE"] != null && e.newRow["RBGM_FLYDATE"].ToString()!.Equals(""))
                {
                    e.newRow["RBGM_FLYDATE"] = null;
                }

                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["RBGD_CMP"] = user.CMP;
                        item.newRow["RBGD_BLASTID"] = rbgm_blastid;
                        if (item.newRow["RBGD_PARLANDFLAG"] != null && item.newRow["RBGD_PARLANDFLAG"].ToString()!.Equals("True"))
                        {
                            item.newRow["RBGD_PARLANDFLAG"] = "Y";
                        }
                        else
                        {
                            item.newRow["RBGD_PARLANDFLAG"] = "N";
                        }
                        if (item.newRow["RBGD_LANDID"] != null && !item.newRow["RBGD_LANDID"].ToString()!.Equals(""))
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
                            int.TryParse(e.newRow["RBGM_FARMID"].ToString(), out int _farmid);
                            l_ht.Add("@FLM_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
                            int.TryParse(item.newRow["RBGD_LANDID"].ToString(), out int _landid);
                            l_ht.Add("@FLM_LANDID", new StructureSQLParameter(_landid, SqlDbType.Int));
                            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);

                            if (l_dt != null && l_dt.Rows.Count > 0)
                            {
                                item.newRow["RBGD_RECORDUSER"] = l_dt.Rows[0]["FLM_FAMERNO"].ToString();
                            }
                        }
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                e.newRow["RBGM_CMP"] = user.CMP;
                int rbgm_blastid = 0;
                if (e.newRow["RBGM_BLASTID"] != null && e.newRow["RBGM_BLASTID"] != DBNull.Value && e.newRow["RBGM_BLASTID"].ToString() != "")
                {
                    rbgm_blastid = int.Parse(e.newRow["RBGM_BLASTID"].ToString());
                }
                else
                {
                    var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGI", "agiriceblastgroupm", "rbgm_blastid", "", "").FirstOrDefault().Value;
                    rbgm_blastid = int.Parse(result.ToString());
                    e.newRow["RBGM_BLASTID"] = rbgm_blastid;
                }

                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["RBGD_CMP"] = user.CMP;
                        item.newRow["RBGD_BLASTID"] = rbgm_blastid;
                        if (item.newRow["RBGD_PARLANDFLAG"] != null && item.newRow["RBGD_PARLANDFLAG"].ToString()!.Equals("True"))
                        {
                            item.newRow["RBGD_PARLANDFLAG"] = "Y";
                        }
                        else
                        {
                            item.newRow["RBGD_PARLANDFLAG"] = "N";
                        }
                        if (item.newRow["RBGD_LANDID"] != null && !item.newRow["RBGD_LANDID"].ToString()!.Equals(""))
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
                            int.TryParse(e.newRow["RBGM_FARMID"].ToString(), out int _farmid);
                            l_ht.Add("@FLM_FARMID", new StructureSQLParameter(_farmid, SqlDbType.Int));
                            int.TryParse(item.newRow["RBGD_LANDID"].ToString(), out int _landid);
                            l_ht.Add("@FLM_LANDID", new StructureSQLParameter(_landid, SqlDbType.Int));
                            DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);

                            if (l_dt != null && l_dt.Rows.Count > 0)
                            {
                                item.newRow["RBGD_RECORDUSER"] = l_dt.Rows[0]["FLM_FAMERNO"].ToString();
                            }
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
            public string RBGM_CMP { get; set; }
            //農場名稱
            public string RBGM_FARMID { get; set; }
            //預計飛行日期
            public DateTime? RBGM_PREFLYDATES { get; set; }
            //預計飛行日期
            public DateTime? RBGM_PREFLYDATEE { get; set; }
            //飛行日期
            public DateTime? RBGM_FLYDATES { get; set; }
            //飛行日期
            public DateTime? RBGM_FLYDATEE { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.RBGM_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.RBGM_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(rbgm.RBGM_CMP,'') = @RBGM_CMP)";
                e.ht.Add("@RBGM_CMP", new StructureSQLParameter(l_Search.RBGM_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.RBGM_FARMID))
            {
                int.TryParse(l_Search.RBGM_FARMID, out int RBGM_FARMID);
                l_SQL = l_SQL + " AND (IsNull(rbgm.RBGM_FARMID,'') = @RBGM_FARMID ";
                e.ht.Add("@RBGM_FARMID", new StructureSQLParameter(RBGM_FARMID, SqlDbType.Int));
            }
            //預計飛行日期
            if (l_Search.RBGM_PREFLYDATES != null)
            {
                l_SQL = l_SQL + " AND rbgm.RBGM_PREFLYDATE >= @RBGM_PREFLYDATES ";
                e.ht.Add("@RBGM_PREFLYDATES", new StructureSQLParameter(l_Search.RBGM_PREFLYDATES, SqlDbType.DateTime));
            }
            if (l_Search.RBGM_PREFLYDATEE != null)
            {
                l_SQL = l_SQL + " AND rbgm.RBGM_PREFLYDATE <= @RBGM_PREFLYDATEE ";
                e.ht.Add("@RBGM_PREFLYDATEE", new StructureSQLParameter(l_Search.RBGM_PREFLYDATEE, SqlDbType.DateTime));
            }
            //飛行日期
            if (l_Search.RBGM_FLYDATES != null)
            {
                l_SQL = l_SQL + " AND rbgm.RBGM_FLYDATE >= @RBGM_FLYDATES ";
                e.ht.Add("@RBGM_FLYDATES", new StructureSQLParameter(l_Search.RBGM_FLYDATES, SqlDbType.DateTime));
            }
            if (l_Search.RBGM_FLYDATEE != null)
            {
                l_SQL = l_SQL + " AND rbgm.RBGM_FLYDATE <= @RBGM_FLYDATEE ";
                e.ht.Add("@RBGM_FLYDATEE", new StructureSQLParameter(l_Search.RBGM_FLYDATEE, SqlDbType.DateTime));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL
            string l_SQL_D = @" 
                SELECT M.*
                FROM AGIRICEBLASTGROUPD M 
                WHERE 1=1
                AND M.RBGD_BLASTID = @RBGD_BLASTID 
                ORDER BY M.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
		        //Detail 1
		        new DetailClass()
                {
                    tableName = "AGIRICEBLASTGROUPD",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "RBGD_CMP", "RBGD_BLASTID", "RBGD_RECORDUSER", "RBGD_LANDID"},
                    linkKey_M = new string[] { "RBGM_BLASTID" },
                    linkKey = new string[] { "RBGD_BLASTID"},
                    notNullField = new string[] { },//不可空白欄位
			        noEditButInsertField = null,//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        }
            };
        }
    }
}
