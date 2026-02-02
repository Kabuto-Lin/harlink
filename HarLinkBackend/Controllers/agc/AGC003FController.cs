using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core.Database;
using KSIKernel_Core;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Runtime.ConstrainedExecution;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using System.Collections;
using static iTextSharp.text.pdf.AcroFields;
using System.Xml.Linq;
using System.Xml.Serialization;
using static HarLink.Controllers.agb.AGB003FController;
using System.Data.SqlClient;
using HarLink.Config;
using Microsoft.CodeAnalysis;
using Microsoft.OpenApi.Models;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace HarLink.Controllers.agc
{
    /// <summary>
    /// 程式名稱: 栽培批次維護
    /// 系統代號: AGC003F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGC003FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        private IConfiguration _configuration;
        private string _token;
        public AGC003FController(IHttpContextAccessor httpContextAccessor, IConfiguration configuration) : base(httpContextAccessor, "AGC003FController")
        {
            _configuration = configuration;
            _token = _configuration["EaftWebServiceSettings:Authorization"].ToString();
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

            this.masterClass.opData.Tables.Add(agbModel.GET_FAMERNO_DL("FAMERNO_DL", user.CMP, "Y"));
            if (!this.masterClass.opData.Tables.Contains("CROP_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("FAMER_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FAMERNO_DL("FAMER_DL", user.CMP, "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("FARMLAND_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, "", "Y"));
            }

            this.addOpDataWithCom("BATCH_STATUS_DL", "BATCH_STATUS", '1', "Y");
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID, [FromQuery] string FAMERNO_NO, [FromQuery] string CROP_ID)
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

            if (!string.IsNullOrEmpty(FAMERNO_NO))
            {
                Hashtable a_HT = new Hashtable {
                        {
                            "@FER_CMP",
                            new StructureSQLParameter(user.CMP, SqlDbType.NVarChar)
                        },
                        {
                            "@FER_FARMERNO",
                            new StructureSQLParameter(FAMERNO_NO, SqlDbType.NVarChar)
                        }
                    };
                string sql = @"
                        SELECT FER_FARMID
                        FROM AGBFARMER WHERE FER_CMP=@FER_CMP AND FER_FARMERNO=@FER_FARMERNO;
                    ";
                DataTable opData = getOpData("FARMER", sql, a_HT);
                string FARMID = string.Empty;
                if (opData != null && opData.Rows.Count > 0)
                {
                    FARMID = opData.Rows[0]["FER_FARMID"].ToString();
                }
                if (!this.masterClass.opData.Tables.Contains("CROP_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_FARM_CROP_DL("CROP_DL", user.CMP, FARMID, "Y"));
                }
                if (!this.masterClass.opData.Tables.Contains("FARMLAND_DL"))
                {
                    if (agbModel.IsAdmin(user) || agbModel.IsFarmermanager(user, FARMID))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, FARMID, FAMERNO_NO, "Y"));
                    }
                    else
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, FARMID, user.FARMERNO, "Y"));
                    }
                }

                if (!string.IsNullOrEmpty(CROP_ID))
                {
                    if (!this.masterClass.opData.Tables.Contains("BREED_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_CROP_BREED_DL("BREED_DL", user.CMP, FARMID, CROP_ID, "Y"));
                    }
                    if (!this.masterClass.opData.Tables.Contains("OPERATIONSCHEDULNO_DL"))
                    {
                        this.masterClass.opData.Tables.Add(agbModel.GET_OPERATIONSCHEDULNO_DL("OPERATIONSCHEDULNO_DL", user.CMP, FARMID, CROP_ID, "Y"));
                    }
                }
            }

            if (!string.IsNullOrEmpty(CROP_ID))
            {
                if (!this.masterClass.opData.Tables.Contains("PERIOD_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_PERIOD_DL("PERIOD_DL", CROP_ID, "Y"));
                }
            }

            return this.doInitResult();
        }
        [HttpGet]
        [Route("LAND")]
        public IActionResult LAND([FromQuery] string LAND_ID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            if (!string.IsNullOrEmpty(LAND_ID))
            {
                DBController l_dbc = new DBController();
                Hashtable l_ht = new Hashtable();
                string sql = @"
                    SELECT DISTINCT STRING_AGG(ISNULL(D.FLR_REGIONNAME, ''), ', ') AS CBL_REGIONNAME, FLM.FLM_LANDID, FLM.FLM_LANDNAME, FLM.FLM_SECTION, S.SECTSTR, FLM.FLM_LANDNO, FLM.FLM_CULTUREAREA
                    FROM AGBFARMLANDM FLM 
                    LEFT OUTER JOIN AGASECTION S ON FLM.FLM_SECTION=S.SECTCODE AND FLM.FLM_CITYID=S.CITYID1 AND FLM.FLM_COUNTRYID=S.TOWNID1
                    LEFT OUTER JOIN AGBFARMLANDREGIOND2 D ON FLM.FLM_LANDID=D.FLR_LANDID
                    WHERE 1=1
                    AND FLM.FLM_LANDID = @FLM_LANDID
                    GROUP BY 
	                    S.SECTSTR,
                        FLM.FLM_LANDID,
                        FLM.FLM_LANDNAME,
                        FLM.FLM_SECTION,
                        FLM.FLM_LANDNO,
                        FLM.FLM_CULTUREAREA";
                l_ht.Clear();
                l_ht.Add("@FLM_LANDID", new StructureSQLParameter(LAND_ID, SqlDbType.NVarChar));
                DataTable l_dt = l_dbc.FillDataTable(sql, l_ht);
                l_dt.TableName = "LAND";
                this.masterClass.opData.Tables.Add(l_dt);
            }

            return this.doInitResult();
        }
        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGC003F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select distinct cbm.* 
                    , bf.BF_FARMNAME as CBM_FARMNAME 
                    , fer.FER_FARMERNAME as CBM_FARMERNAME 
                    , flm.FLM_LANDNAME as CBM_LANDNAME 
                    , bc.BC_CROPNAME as CBM_CROPNAME 
                    , bcb.BCB_BREEDNAME as CBM_BREEDNAME 
                    , wsm.WSM_WORKSCHEDULENAME as CBM_WORKSCHEDULENAME 
                    , ap.AP_PERIODNAME as CBM_TAFTSUBPRODUCTNAME 
                    , sysc.code_txt as CBM_BATCHSTATUSNAME 
                    from AGCCROPBATCHM cbm 
                    left outer join AGBFARM bf on cbm.CBM_FARMID=bf.BF_FARMID AND cbm.CBM_CMP=bf.BF_CMP 
                    left outer join AGBCROP bc on cbm.CBM_CROPID=bc.BC_CROPID AND cbm.CBM_CMP=bc.BC_CMP 
                    left outer join AGCCROPBATCHLANDREGIONDD cbatlr on cbm.CBM_CROPBATCHNO=cbatlr.CBATLR_CROPBATCHNO AND cbm.CBM_CMP=cbatlr.CBATLR_CMP 
                    left outer join AGBFARMLANDM flm on cbatlr.CBATLR_LANDID=flm.FLM_LANDID AND cbm.CBM_CMP=flm.FLM_CMP 
                    left outer join AGBFARMER fer on cbm.CBM_FARMERNO=fer.FER_FARMERNO AND cbm.CBM_CMP=fer.FER_CMP 
                    left outer join AGBCROPBREED bcb on cbm.CBM_BREEDID=bcb.BCB_BREEDID AND cbm.CBM_CMP=bcb.BCB_CMP 
                    left outer join AGCWORKSCHEDULEM wsm on cbm.CBM_WORKSCHEDULNO=wsm.WSM_WORKSCHEDULENO AND cbm.CBM_CMP=wsm.WSM_CMP 
                    left outer join AGAPERIOD ap on cbm.CBM_TAFTSUBPRODUCTCODE=ap.AP_PERIODID  
                    left outer join SYSCOMMI sysc on cbm.CBM_BATCHSTATUS=sysc.CODE_NO AND sysc.COMM_NO='BATCH_STATUS' 
                    where 1=1 
                    order by cbm.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGCCROPBATCHM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { "CBM_CMP", "CBM_CROPBATCHNO", "CBM_FARMID", "CBM_CROPID" },
                notNullField = new string[] { "CBM_CMP", "CBM_CROPBATCHNO", "CBM_FARMID", "CBM_CROPID", "CBM_CROPBATCHNAME", "CBM_BREEDID" },//不可空白欄位
                noEditButInsertField = new string[] { "CBM_CMP", "CBM_CROPBATCHNO", "CBM_FARMID", "CBM_CROPID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "批次栽培工作表",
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
                var ipAddress = GetHttpContextIP();
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["CBM_CMP"] = user.CMP;
                int CROPBATCHNO = Decimal.ToInt32(getNewID());
                e.newRow["CBM_CROPBATCHNO"] = CROPBATCHNO;

                string FARMID = string.Empty;
                if (e.newRow["CBM_FARMERNO"] != null && e.newRow["CBM_FARMERNO"] != DBNull.Value)
                {
                    Hashtable a_HT = new Hashtable {
                        {
                            "@FER_CMP",
                            new StructureSQLParameter(user.CMP, SqlDbType.NVarChar)
                        },
                        {
                            "@FER_FARMERNO",
                            new StructureSQLParameter(e.newRow["CBM_FARMERNO"], SqlDbType.NVarChar)
                        }
                    };
                    string sql = @"
                        SELECT FER_FARMID
                        FROM AGBFARMER WHERE FER_CMP=@FER_CMP AND FER_FARMERNO=@FER_FARMERNO;
                    ";
                    DataTable opData = getOpData("FARMER", sql, a_HT);
                    if (opData != null && opData.Rows.Count > 0)
                    {
                        FARMID = opData.Rows[0]["FER_FARMID"].ToString();
                        int.TryParse(FARMID, out int _FARMID);
                        e.newRow["CBM_FARMID"] = _FARMID;
                    }
                }
                if (e.newRow["CBM_TAFTSUBPRODUCTCODE"] != null && e.newRow["CBM_TAFTSUBPRODUCTCODE"].ToString() == "")
                {
                    e.newRow["CBM_TAFTSUBPRODUCTCODE"] = null;
                }
                else
                {
                    string CBM_TAFTSUBPRODUCTCODE = e.newRow["CBM_TAFTSUBPRODUCTCODE"].ToString();
                    int.TryParse(CBM_TAFTSUBPRODUCTCODE, out int _CBM_TAFTSUBPRODUCTCODE);
                    e.newRow["CBM_TAFTSUBPRODUCTCODE"] = _CBM_TAFTSUBPRODUCTCODE;
                }

                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CBL_CMP"] = user.CMP;
                        item.newRow["CBL_FARMID"] = e.newRow["CBM_FARMID"];
                        item.newRow["CBL_CROPID"] = e.newRow["CBM_CROPID"];
                        item.newRow["CBL_CROPBATCHNO"] = CROPBATCHNO;

                        if (item.newRow["CBL_PLACECROPAREA"] != null)
                        {
                            string CBL_PLACECROPAREA = item.newRow["CBL_PLACECROPAREA"].ToString();
                            int.TryParse(CBL_PLACECROPAREA, out int _CBL_PLACECROPAREA);
                            item.newRow["CBL_PLACECROPAREA"] = _CBL_PLACECROPAREA;
                        }
                    }
                }


                if (e.newRow["CBM_WORKSCHEDULNO"] != null && e.newRow["CBM_WORKSCHEDULNO"] != DBNull.Value)
                {
                    DateTime CBM_BEGINDATE = DateTime.Now;
                    if (!DateTime.TryParse(e.newRow["CBM_BEGINDATE"].ToString(), out CBM_BEGINDATE))
                    {
                        CBM_BEGINDATE = DateTime.Now;
                    }
                    DataTable dt1 = agbModel.GET_ITEMNO("itemno", e.newRow["CBM_CROPID"].ToString(), e.newRow["CBM_BREEDID"].ToString());
                    string itemno = dt1.Rows.Count > 0 ? dt1.Rows[0]["CWP_ITEMNO"].ToString() : "";

                    foreach (var item in e.details[0].rows)
                    {
                        if (item.newRow != null)
                        {
                            DataTable dtSTATION = agbModel.GET_STATION("STATION", user.CMP, item.newRow["CBL_LANDID"].ToString());
                            string wd_stno = dtSTATION.Rows.Count > 0 ? dtSTATION.Rows[0]["WS_STNO"].ToString() : "";

                            DataTable dtGDD_D = agbModel.GET_TARGET_GDD_D(
                                "GDD_D", CBM_BEGINDATE, wd_stno, "", user.CMP, e.newRow["CBM_FARMID"].ToString(),
                                e.newRow["CBM_CROPID"].ToString(), e.newRow["CBM_WORKSCHEDULNO"].ToString(), e.newRow["CBM_BREEDID"].ToString(), itemno);

                            foreach (DataRow drGDD_D in dtGDD_D.Rows)
                            {
                                DBController dBController = new DBController();
                                Hashtable hashtable = new Hashtable();
                                string sql = @"
                                    INSERT INTO [agfcropbatchoperationm]
                                            ([cbo_cmp]
                                            ,[cbo_farmid]
                                            ,[cbo_cropbatchno]
                                            ,[cbo_batchoperationno]
                                            ,[cbo_landid]
                                            ,[cbo_farmerno]
                                            ,[cbo_operationtypeid]
                                            ,[cbo_operationid]
                                            ,[cbo_estimateddate]
                                            ,[cbo_operationstatus]
                                            ,[cbo_cancelyn]
                                            ,[crt_no]
                                            ,[crt_date]
                                            ,[crt_ip])
                                        VALUES
                                            (@cbo_cmp
                                           ,@cbo_farmid
                                           ,@cbo_cropbatchno
                                            ,( select isNull(Max(cbo_batchoperationno),0)+1 from agfcropbatchoperationm)
                                           ,@cbo_landid
                                           ,@cbo_farmerno
                                           ,@cbo_operationtypeid
                                           ,@cbo_operationid
                                           ,@cbo_estimateddate
                                           ,'00'
                                           ,'N'
                                            ,@crt_no
                                            ,@crt_date
                                            ,@crt_ip)";
                                hashtable.Clear();
                                hashtable.Add("@cbo_cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                                int.TryParse(e.newRow["CBM_FARMID"].ToString(), out int _FARMID);
                                hashtable.Add("@cbo_farmid", new StructureSQLParameter(_FARMID, SqlDbType.Int));
                                hashtable.Add("@cbo_cropbatchno", new StructureSQLParameter(CROPBATCHNO, SqlDbType.Decimal));
                                int.TryParse(item.newRow["CBL_LANDID"].ToString(), out int _LANDID);
                                hashtable.Add("@cbo_landid", new StructureSQLParameter(_LANDID, SqlDbType.Int));
                                hashtable.Add("@cbo_farmerno", new StructureSQLParameter(e.newRow["CBM_FARMERNO"].ToString(), SqlDbType.NVarChar));
                                hashtable.Add("@cbo_operationtypeid", new StructureSQLParameter(drGDD_D["WSO_OPERATIONTYPEID"].ToString(), SqlDbType.NVarChar));
                                hashtable.Add("@cbo_operationid", new StructureSQLParameter(drGDD_D["WSO_OPERATIONID"].ToString(), SqlDbType.NVarChar));
                                DateTime EstOperationDate = DateTime.Now;
                                if (!DateTime.TryParse(drGDD_D["ESTOPERATIONDATE"].ToString(), out EstOperationDate))
                                {
                                    EstOperationDate = DateTime.Now;
                                }
                                hashtable.Add("@cbo_estimateddate", new StructureSQLParameter(EstOperationDate, SqlDbType.DateTime));
                                hashtable.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
                                int effent1 = dBController.DbExecuteNonQuery(sql, hashtable);
                            }
                        }
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["CBM_CMP"] = user.CMP;
                int.TryParse(e.newRow["CBM_CROPBATCHNO"].ToString(), out int CROPBATCHNO);
                string FARMID = string.Empty;
                if (e.newRow["CBM_FARMERNO"] != null && e.newRow["CBM_FARMERNO"] != DBNull.Value)
                {
                    Hashtable a_HT = new Hashtable {
                        {
                            "@FER_CMP",
                            new StructureSQLParameter(user.CMP, SqlDbType.NVarChar)
                        },
                        {
                            "@FER_FARMERNO",
                            new StructureSQLParameter(e.newRow["CBM_FARMERNO"], SqlDbType.NVarChar)
                        }
                    };
                    string sql = @"
                        SELECT FER_FARMID
                        FROM AGBFARMER WHERE FER_CMP=@FER_CMP AND FER_FARMERNO=@FER_FARMERNO;
                    ";
                    DataTable opData = getOpData("FARMER", sql, a_HT);
                    if (opData != null && opData.Rows.Count > 0)
                    {
                        FARMID = opData.Rows[0]["FER_FARMID"].ToString();
                        int.TryParse(FARMID, out int _FARMID);
                        e.newRow["CBM_FARMID"] = _FARMID;
                    }
                }
                if (e.newRow["CBM_TAFTSUBPRODUCTCODE"] != null && e.newRow["CBM_TAFTSUBPRODUCTCODE"] == "")
                {
                    e.newRow["CBM_TAFTSUBPRODUCTCODE"] = null;
                }
                else
                {
                    string CBM_TAFTSUBPRODUCTCODE = e.newRow["CBM_TAFTSUBPRODUCTCODE"].ToString();
                    int.TryParse(CBM_TAFTSUBPRODUCTCODE, out int _CBM_TAFTSUBPRODUCTCODE);
                    e.newRow["CBM_TAFTSUBPRODUCTCODE"] = _CBM_TAFTSUBPRODUCTCODE;
                }

                foreach (var item in e.details[0].rows)
                {
                    if (item.newRow != null)
                    {
                        item.newRow["CBL_CMP"] = user.CMP;
                        item.newRow["CBL_FARMID"] = e.newRow["CBM_FARMID"];
                        item.newRow["CBL_CROPID"] = e.newRow["CBM_CROPID"];
                        item.newRow["CBL_CROPBATCHNO"] = CROPBATCHNO;
                        if (item.newRow["CBL_PLACECROPAREA"] != null)
                        {
                            string CBL_PLACECROPAREA = item.newRow["CBL_PLACECROPAREA"].ToString();
                            int.TryParse(CBL_PLACECROPAREA, out int _CBL_PLACECROPAREA);
                            item.newRow["CBL_PLACECROPAREA"] = _CBL_PLACECROPAREA;
                        }
                    }
                }
            }
            if (e.status == enStatus.Delete)
            {
            }
        }
        public decimal getNewID()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CBM_CROPBATCHNO),0)+1
                from AGCCROPBATCHM
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        public decimal getNewBATCHOPERATIONNO()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CBM_BATCHOPERATIONNO),0)+1
                from AGFCROPBATCHOPERATIONM
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        public decimal getNewBATCHOPOPERATIONDNO()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CBATLR_BATCHOPOPERATIONDNO),0)+1
                from AGFCROPBATCHOPERATIONMATERIALD
            ";
            return dbc.DbExecuteScalar_Dec(sql, new System.Collections.Hashtable());
        }
        public decimal getNewPICTURENO()
        {
            DBController dbc = new DBController();
            string sql = @"
                select isNull(Max(CBOI_PICTURENO),0)+1
                from AGFCROPBATCHOPERATIONIMGD3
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


        [HttpPost]
        [Route("Upload")]
        public IActionResult Upload([FromBody] DeltaMD a_dr)
        {
            this.Posting += l_Master_Posting;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            EaftProgram.UploadTGAPSave(_token, _configuration["WebUrl:BackendRoot"].ToString(), user.FARMERNO, a_dr);
            return this.doGetDetailResult(a_dr);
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
            public string CBM_CMP { get; set; }
            //農場名稱
            public string CBM_FARMID { get; set; }
            //作物名稱
            public string CBM_CROPID { get; set; }
            //組織成員
            public string CBM_FARMERNO { get; set; }
            //計畫狀態
            public string CBM_BATCHSTATUS { get; set; }
            //地號
            public string CBM_LANDNAME { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.CBM_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.CBM_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(cbm.CBM_CMP,'') = @CBM_CMP)";
                e.ht.Add("@CBM_CMP", new StructureSQLParameter(l_Search.CBM_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.CBM_FARMID))
            {
                int.TryParse(l_Search.CBM_FARMID, out int CBM_FARMID);
                l_SQL = l_SQL + " AND cbm.CBM_FARMID = @CBM_FARMID ";
                e.ht.Add("@CBM_FARMID", new StructureSQLParameter(CBM_FARMID, SqlDbType.Int));
            }
            //作物名稱
            if (!string.IsNullOrEmpty(l_Search.CBM_CROPID))
            {
                l_SQL = l_SQL + " AND cbm.CBM_CROPID = @CBM_CROPID ";
                e.ht.Add("@CBM_CROPID", new StructureSQLParameter(l_Search.CBM_CROPID, SqlDbType.NVarChar));
            }
            //組織成員
            if (!string.IsNullOrEmpty(l_Search.CBM_FARMERNO))
            {
                l_SQL = l_SQL + " AND cbm.CBM_FARMERNO = @CBM_FARMERNO ";
                e.ht.Add("@CBM_FARMERNO", new StructureSQLParameter(l_Search.CBM_FARMERNO, SqlDbType.NVarChar));
            }
            //計畫狀態
            if (!string.IsNullOrEmpty(l_Search.CBM_BATCHSTATUS))
            {
                l_SQL = l_SQL + " AND cbm.CBM_BATCHSTATUS = @CBM_BATCHSTATUS ";
                e.ht.Add("@CBM_BATCHSTATUS", new StructureSQLParameter(l_Search.CBM_BATCHSTATUS, SqlDbType.NVarChar));
            }
            //地號
            if (!string.IsNullOrEmpty(l_Search.CBM_LANDNAME))
            {
                l_SQL = l_SQL + " AND fer.FLM_LANDNAME = @CBM_LANDNAME ";
                e.ht.Add("@CBM_LANDNAME", new StructureSQLParameter(l_Search.CBM_LANDNAME, SqlDbType.NVarChar));
            }
            
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL 
            string l_SQL_D = @" 
                SELECT distinct M.*, FLM.FLM_LANDNAME, FLM.FLM_SECTION, S.SECTSTR, FLM.FLM_LANDNO, FLM.FLM_CULTUREAREA
                FROM AGCCROPBATCHLANDD M 
                LEFT OUTER JOIN AGBFARMLANDM FLM ON M.CBL_LANDID=FLM.FLM_LANDID AND M.CBL_CMP=FLM.FLM_CMP 
                LEFT OUTER JOIN AGASECTION S ON FLM.FLM_SECTION=S.SECTCODE AND FLM.FLM_CITYID=S.CITYID1 AND FLM.FLM_COUNTRYID=S.TOWNID1
                LEFT OUTER JOIN AGBFARMLANDREGIOND2 D ON FLM.FLM_LANDID=D.FLR_LANDID
                WHERE 1=1
                AND M.CBL_CROPBATCHNO = @CBL_CROPBATCHNO 
                ORDER BY M.CRT_DATE DESC ";

            //Detail2 SQL 
            string l_SQL_D2 = @" 
                SELECT M.*
                FROM AGCCROPBATCHLANDREGIONDD M 
                WHERE 1=1
                AND M.CBATLR_CROPBATCHNO = @CBATLR_CROPBATCHNO 
                ORDER BY M.CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
		        //Detail 1
		        new DetailClass()
                {
                    tableName = "AGCCROPBATCHLANDD",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "CBL_CMP", "CBL_FARMID", "CBL_CROPID", "CBL_CROPBATCHNO", "CBL_LANDID"},
                    linkKey_M = new string[] { "CBM_CROPBATCHNO" },
                    linkKey = new string[] { "CBL_CROPBATCHNO" },
                    notNullField = new string[] { "CBL_CMP", "CBL_FARMID", "CBL_CROPID", "CBL_CROPBATCHNO", "CBL_LANDID"},//不可空白欄位
			        noEditButInsertField = new string[] { "CBL_CMP", "CBL_FARMID", "CBL_CROPID", "CBL_CROPBATCHNO", "CBL_LANDID"}, //不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        },
                //Detail 2
		        new DetailClass()
                {
                    tableName = "AGCCROPBATCHLANDREGIONDD",
                    sQL = l_SQL_D2.ToString(),
                    keyField = new string[] { "CBATLR_CMP", "CBATLR_FARMID", "CBATLR_CROPID", "CBATLR_CROPBATCHNO", "CBATLR_LANDID", "CBATLR_REGIONNO"},
                    linkKey_M = new string[] { "CBM_CROPBATCHNO" },
                    linkKey = new string[] { "CBATLR_CROPBATCHNO" },
                    notNullField = new string[] { "CBATLR_CMP", "CBATLR_FARMID", "CBATLR_CROPID", "CBATLR_CROPBATCHNO", "CBATLR_LANDID", "CBATLR_REGIONNO", "CBATLR_REGIONNAME", "CBATLR_REGIONAREA" },//不可空白欄位
			        noEditButInsertField = new string[] { "CBATLR_CMP", "CBATLR_FARMID", "CBATLR_CROPID", "CBATLR_CROPBATCHNO", "CBATLR_LANDID", "CBATLR_REGIONNO" },//不可編輯,但可新增欄位
			        noEditField = new string[] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
			        noCopyField = null,//不可複製欄位
		        },
            };
        }
    }
}
