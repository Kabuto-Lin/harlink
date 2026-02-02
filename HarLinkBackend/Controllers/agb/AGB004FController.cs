using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.Collections;
using System.Data;

namespace HarLink.Controllers.agb
{
    /// <summary>
    /// 程式名稱: 常用作物及品種
    /// 系統代號: AGB004F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGB004FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        public AGB004FController(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "AGB004FController")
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

            this.masterClass.opData.Tables.Add(agbModel.GET_CROP_DL("CROPID_DL", "Y"));

            //if (!this.masterClass.opData.Tables.Contains("BREED_DL"))
            //{
            //    this.masterClass.opData.Tables.Add(agbModel.GET_BREED_DL("BREED_DL", "", "Y"));
            //}
            //if (!this.masterClass.opData.Tables.Contains("TAFTBREED_DL"))
            //{
            //    this.masterClass.opData.Tables.Add(agbModel.GET_TAFTBREED_DL("TAFTBREED_DL", "", "", "Y"));
            //}
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID, [FromQuery]string CROP_ID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            if (!string.IsNullOrEmpty(CROP_ID))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_BREED_DL("BREED_DL", CROP_ID, "Y"));
            }

            if (!string.IsNullOrEmpty(FARM_ID))
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                if (!string.IsNullOrEmpty(CROP_ID))
                {
                    int.TryParse(FARM_ID, out int _FARM_ID);
                    Hashtable a_HT = new Hashtable {
                        {
                            "@BF_CMP",
                            new StructureSQLParameter(user.CMP, SqlDbType.NVarChar)
                        },
                        {
                            "@BF_FARMID",
                            new StructureSQLParameter(_FARM_ID, SqlDbType.Int)
                        }
                    };
                    string sql = @"
                        SELECT BF_CLASSSERNO
                        FROM AGBFARM WHERE BF_CMP=@BF_CMP AND BF_FARMID=@BF_FARMID;
                    ";
                    DataTable opData = getOpData("FARM", sql, a_HT);
                    string CLASSSERNO = string.Empty;
                    if (opData != null && opData.Rows.Count > 0)
                    {
                        CLASSSERNO = opData.Rows[0]["BF_CLASSSERNO"].ToString();
                    }
                    this.masterClass.opData.Tables.Add(agbModel.GET_TAFTBREED_DL("TAFTBREED_DL", CROP_ID, CLASSSERNO, "Y"));
                }

                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, FARM_ID, "Y"));
            }

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGB004F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select bc.*, bf.BF_FARMNAME as BC_FARMNAME 
                    from AGBCROP bc
                    left outer join AGBFARM bf on bc.BC_FARMID=bf.BF_FARMID and bc_cmp=bf_cmp
                    where 1=1 
                    order by bc.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGBCROP",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[3] { "BC_CMP", "BC_FARMID", "BC_CROPID" },
                notNullField = new string[4] { "BC_CMP", "BC_FARMID", "BC_CROPID", "BC_CROPNAME" },//不可空白欄位
                noEditButInsertField = new string[3] { "BC_CMP", "BC_FARMID", "BC_CROPID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "常用作物表",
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
                e.newRow["BC_CMP"] = user.CMP;

                Hashtable a_HT = new Hashtable {
                {
                    "@BC_CROPID",
                    new StructureSQLParameter(e.newRow["BC_CROPID"], SqlDbType.NVarChar)
                } };
                string sql = @"
                    SELECT AC_CROPID, AC_CROPNAME
                    FROM AGACROP WHERE AC_CROPID=@BC_CROPID;
                ";
                DataTable opData = getOpData("CROP", sql, a_HT);
                if (opData != null && opData.Rows.Count > 0)
                {
                    e.newRow["BC_CROPNAME"] = opData.Rows[0]["AC_CROPNAME"].ToString();
                }

                SeqNumService seqNumService = new SeqNumService();
                foreach (var detail in e.details) {
                    foreach (var item in detail.rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["BCB_CMP"] = user.CMP;
                            item.newRow["BCB_FARMID"] = e.newRow["BC_FARMID"];
                            item.newRow["BCB_CROPID"] = e.newRow["BC_CROPID"];
                            if (item.newRow["BCB_BREEDID"] == null || string.IsNullOrEmpty(item.newRow["BCB_BREEDID"].ToString()))
                            {
                                var cw_detailno = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbcropbreed", "fbre_breedid", "O", "").FirstOrDefault().Value;
                                item.newRow["BCB_BREEDID"] = cw_detailno;
                            }
                            if (item.newRow["BCB_DELYN"] != null && item.newRow["BCB_DELYN"].ToString()!.Equals("True"))
                            {
                                item.newRow["BCB_DELYN"] = "Y";
                                item.newRow["BCB_DELDATE"] = DateTime.Now;
                            }
                            else
                            {
                                item.newRow["BCB_DELYN"] = "N";
                            }
                        }
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["BC_CMP"] = user.CMP;

                Hashtable a_HT = new Hashtable {
                {
                    "@BC_CROPID",
                    new StructureSQLParameter(e.newRow["BC_CROPID"], SqlDbType.NVarChar)
                } };
                string sql = @"
                    SELECT AC_CROPID, AC_CROPNAME
                    FROM AGACROP WHERE AC_CROPID=@BC_CROPID;
                ";
                DataTable opData = getOpData("CROP", sql, a_HT);
                if (opData != null && opData.Rows.Count > 0)
                {
                    e.newRow["BC_CROPNAME"] = opData.Rows[0]["AC_CROPNAME"].ToString();
                }

                SeqNumService seqNumService = new SeqNumService();
                foreach (var detail in e.details)
                {
                    foreach (var item in detail.rows)
                    {
                        if (item.newRow != null) 
                        {
                            item.newRow["BCB_CMP"] = user.CMP;
                            item.newRow["BCB_FARMID"] = e.newRow["BC_FARMID"];
                            item.newRow["BCB_CROPID"] = e.newRow["BC_CROPID"];
                            if (item.newRow["BCB_BREEDID"] == null || string.IsNullOrEmpty(item.newRow["BCB_BREEDID"].ToString()))
                            {
                                //SELECT*
                                //FROM SYS_SEQSET
                                //WHERE 1 = 1
                                var cw_detailno = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbcropbreed", "fbre_breedid", "O", "").FirstOrDefault().Value;
                                item.newRow["BCB_BREEDID"] = cw_detailno;
                            }
                            if (item.newRow["BCB_DELYN"] != null && item.newRow["BCB_DELYN"].ToString()!.Equals("True"))
                            {
                                item.newRow["BCB_DELYN"] = "Y";
                                item.newRow["BCB_DELDATE"] = DateTime.Now;
                            }
                            else
                            {
                                item.newRow["BCB_DELYN"] = "N";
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
            public string BC_CMP { get; set; }
            //作物名稱
            public string BC_CROPID { get; set; }
            //農場名稱
            public string BC_FARMID { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.BC_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.BC_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(bc.BC_CMP,'') = @BC_CMP)";
                e.ht.Add("@BC_CMP", new StructureSQLParameter(l_Search.BC_CMP, SqlDbType.NVarChar));
            }
            //作物名稱
            if (!string.IsNullOrEmpty(l_Search.BC_CROPID))
            {
                int.TryParse(l_Search.BC_CROPID, out int BC_CROPID);
                l_SQL = l_SQL + " AND bc.BC_CROPID = @BC_CROPID ";
                e.ht.Add("@BC_CROPID", new StructureSQLParameter(BC_CROPID, SqlDbType.Int));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.BC_FARMID))
            {
                int.TryParse(l_Search.BC_FARMID, out int BC_FARMID);
                l_SQL = l_SQL + " AND bc.BC_FARMID = @BC_FARMID ";
                e.ht.Add("@BC_FARMID", new StructureSQLParameter(BC_FARMID, SqlDbType.Int));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select bcb.*, bc.BC_CROPNAME as BCB_CROPNAME 
                    from AGBCROPBREED bcb 
                    left join AGBCROP bc on bcb.BCB_CROPID=bc.BC_CROPID and bcb.BCB_CMP=bc.BC_CMP and bcb.BCB_FARMID=bc.BC_FARMID
                    where 1=1 
                    and BCB_CMP = @BCB_CMP 
                    and BCB_FARMID = @BCB_FARMID 
                    and BCB_CROPID = @BCB_CROPID 
                    order by CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[1]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGBCROPBREED",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[4] { "BCB_CMP", "BCB_FARMID", "BCB_CROPID", "BCB_BREEDID" },
                    linkKey_M = new string[3] { "BC_CMP", "BC_CROPID", "BC_FARMID" },
                    linkKey = new string[3] { "BCB_CMP", "BCB_CROPID", "BCB_FARMID" },
                    notNullField = new string[4] { "BCB_CMP", "BCB_FARMID", "BCB_CROPID", "BCB_BREEDID" },//不可空白欄位
                    noEditButInsertField = new string[4] { "BCB_CMP", "BCB_FARMID", "BCB_CROPID", "BCB_BREEDID" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                }
            };
        }
    }
}
