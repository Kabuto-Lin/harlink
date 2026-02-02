using System.Collections;
using System.Data;
using Hangfire.MemoryStorage.Database;
using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Services;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace HarLink.Controllers.agh
{
    /// <summary>
    /// 程式名稱: 產銷履歷介接
    /// 系統代號: AGH001F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGH001FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        private IConfiguration _configuration;
        private string _token;
        public AGH001FController(IHttpContextAccessor httpContextAccessor, IConfiguration configuration) : base(httpContextAccessor, "AGH001FController")
        {
            _httpContextAccessor = httpContextAccessor;
            _configuration = configuration;
            _token = _configuration["EaftWebServiceSettings:Authorization"].ToString();
        }

        [HttpGet]
        [Route("Init")]
        public IActionResult Init()
        {
            //遮罩程式須加
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            try
            {
                return this.doInitResult();
            }
            catch (System.Exception e)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
        }
        void l_Master_Initialing(object sender, EventArgs e)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            this.masterClass.opData.Tables.Add(aghModel.GET_CLASS_DL("CLASS_DL", user.CMP, "Y"));
            this.masterClass.opData.Tables.Add(aghModel.GET_FARMER_DL("FARMER_DL", user.CMP, "Y"));
            this.masterClass.opData.Tables.Add(aghModel.GET_CROP_DL("CROP_DL", user.CMP, "Y"));
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string famerno)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            this.masterClass.opData.Tables.Add(aghModel.GET_RESUME_DL("RESUME_DL", user.CMP, famerno, "Y"));

            return this.doInitResult();
        }

        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGH001F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }

        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
            SELECT * from 
                (SELECT '001' AS TAF_NO, '組織資料' AS TAF_NAME, 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftclass) AS TAF_COUNT, 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftclass a JOIN agbfarm b ON a.tc_classserno = b.bf_classserno) AS TAF_COUNT2
                UNION
                SELECT '002', '組織成員資料', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftfarmer), 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftfarmer a JOIN agbfarmer b ON a.tf_farmerno = b.fer_taftfarmerno)
                UNION
                SELECT '003', '農場資料', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftfarmlandm), 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftfarmlandm a JOIN agbfarmlandm b ON a.tflm_landno = b.flm_taftlandid)
                UNION
                SELECT '004', '作物資料', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftcrop), 
                    '不須對應'
                UNION
                SELECT '005', '品種資料', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftbreed), 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftbreed a JOIN agbcropbreed b ON a.tbe_breedno = b.bcb_taftbreedno)
                UNION
                SELECT '006', '肥料資料', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftbrand), 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftbrand a JOIN agbbrand b ON a.tba_brandno = b.bra_brandno)
                UNION
                SELECT '007', '病蟲害防治資料', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftpestproduct), 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftpestproduct a JOIN agbfarm b ON a.tpp_classserno = b.bf_classserno)
                UNION
                SELECT '008', '病蟲害防治對象', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftpathogen), 
                    '不須對應'
                UNION
                SELECT '009', '其他資材', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftotherproduct), 
                    '不須對應'
                UNION
                SELECT '010', '作業內容下載', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftopoperation), 
                    '不須對應'
                UNION
                SELECT '011', '栽培批次下載', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftresumem), 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftresumem) 
                UNION
                SELECT '012', '履歷紀錄下載', 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftresumedrecordm), 
                    (SELECT CONVERT(varchar(20), COUNT(1)) FROM agttaftresumedrecordm) 
                ) 
                AS TAF_DATA
                where 1=1 
                order by TAF_NO ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[] { },
                notNullField = new string[] { },//不可空白欄位
                noEditButInsertField = new string[] { },//不可編輯,但可新增欄位
                noEditField = new string[] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "產銷履歷介接表",
                OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                encryptKeyName = "AES256key"
            };
        }

        [HttpGet]
        [Route("GetClass")]
        public IActionResult GetClass()
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.* FROM AGTTAFTCLASS A
                    JOIN AGBFARM B ON A.tc_classserno = B.bf_classserno
                    WHERE 1=1 AND B.bf_cmp = @CMP;";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Class";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetFarmer")]
        public IActionResult GetFarmer([FromQuery] string classno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.* FROM AGTTAFTFARMER A
                    JOIN AGBFARM B ON A.TF_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(classno) && int.TryParse(classno, out int _classno))
            {
                sqlS = sqlS + " AND B.BF_CLASSSERNO = @classno";
                l_ht.Add("@classno", new StructureSQLParameter(_classno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Farmer";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetLand")]
        public IActionResult GetLand([FromQuery] string classno, [FromQuery] string farmerno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.* FROM AGTTAFTFARMLANDM A
                    JOIN AGBFARM B ON A.TFLM_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(classno) && int.TryParse(classno, out int _classno))
            {
                sqlS = sqlS + " AND B.BF_CLASSSERNO = @classno";
                l_ht.Add("@classno", new StructureSQLParameter(_classno, SqlDbType.Int));
            }
            if (!string.IsNullOrEmpty(farmerno) && int.TryParse(farmerno, out int _farmerno))
            {
                sqlS = sqlS + " AND TFLM_FARMERNO = @farmerno";
                l_ht.Add("@farmerno", new StructureSQLParameter(_farmerno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Land";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetCrop")]
        public IActionResult GetCrop([FromQuery] string classno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.* FROM AGTTAFTCROP A
                    JOIN AGBFARM B ON A.TCR_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(classno) && int.TryParse(classno, out int _classno))
            {
                sqlS = sqlS + " AND B.BF_CLASSSERNO = @classno";
                l_ht.Add("@classno", new StructureSQLParameter(_classno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Crop";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetBreed")]
        public IActionResult GetBreed([FromQuery] string classno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.*, B.TCR_CROPNAME AS TBE_CROPNAME FROM AGTTAFTBREED A 
                    JOIN AGTTAFTCROP B ON B.TCR_CROPID = A.TBE_CROPID
                    JOIN AGBFARM C ON B.TCR_CLASSSERNO = C.BF_CLASSSERNO
                    WHERE 1=1 AND C.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(classno) && int.TryParse(classno, out int _classno))
            {
                sqlS = sqlS + " AND C.BF_CLASSSERNO = @classno";
                l_ht.Add("@classno", new StructureSQLParameter(_classno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Breed";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetBrand")]
        public IActionResult GetBrand([FromQuery] string classno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.* FROM AGTTAFTBRAND A
                    JOIN AGBFARM B ON A.TBA_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(classno) && int.TryParse(classno, out int _classno))
            {
                sqlS = sqlS + " AND B.BF_CLASSSERNO = @classno";
                l_ht.Add("@classno", new StructureSQLParameter(_classno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Brand";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetPest")]
        public IActionResult GetPest([FromQuery] string classno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.* FROM AGTTAFTPESTPRODUCT A
                    JOIN AGBFARM B ON A.TPP_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(classno) && int.TryParse(classno, out int _classno))
            {
                sqlS = sqlS + " AND B.BF_CLASSSERNO = @classno";
                l_ht.Add("@classno", new StructureSQLParameter(_classno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Pest";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetPathogen")]
        public IActionResult GetPathogen([FromQuery] string classno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.* FROM AGTTAFTPATHOGEN A
                    JOIN AGBFARM B ON A.TP_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(classno) && int.TryParse(classno, out int _classno))
            {
                sqlS = sqlS + " AND B.BF_CLASSSERNO = @classno";
                l_ht.Add("@classno", new StructureSQLParameter(_classno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Pathogen";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetOtherproduct")]
        public IActionResult GetOtherproduct([FromQuery] string classno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.* FROM AGTTAFTOTHERPRODUCT A
                    JOIN AGBFARM B ON A.TOP_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(classno) && int.TryParse(classno, out int _classno))
            {
                sqlS = sqlS + " AND B.BF_CLASSSERNO = @classno";
                l_ht.Add("@classno", new StructureSQLParameter(_classno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Otherproduct";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetOpoperation")]
        public IActionResult GetOpoperation([FromQuery] string cropid)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT A.*, B.TCR_CROPNAME AS TT_CROPNAME FROM AGTTAFTOPOPERATION A 
                    JOIN AGTTAFTCROP B ON B.TCR_CROPID = A.TT_CROPID
                    JOIN AGBFARM C ON B.TCR_CLASSSERNO = C.BF_CLASSSERNO
                    WHERE 1=1 AND C.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(cropid))
            {
                sqlS = sqlS + " AND A.TT_CROPID = @cropid";
                l_ht.Add("@cropid", new StructureSQLParameter(cropid, SqlDbType.NVarChar));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Opoperation";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetResumed")]
        public IActionResult GetResumed([FromQuery] string farmerno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT A.* FROM AGTTAFTRESUMEM A
                    JOIN AGTTAFTFARMER B ON B.TF_FARMERNO = A.TRM_FARMERNO
                    JOIN AGBFARM C ON B.TF_CLASSSERNO = C.BF_CLASSSERNO
                    WHERE 1=1 AND C.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(farmerno) && int.TryParse(farmerno, out int _farmerno))
            {
                sqlS = sqlS + " AND A.TRM_FARMERNO = @farmerno";
                l_ht.Add("@farmerno", new StructureSQLParameter(_farmerno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Resumed";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        [HttpGet]
        [Route("GetResumedrecord")]
        public IActionResult GetResumedrecord([FromQuery] string farmerno, [FromQuery] string resumeno)
        {
            this.Searching += l_Master_Searching; //加入查詢條件

            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT A.* FROM AGTTAFTRESUMEDRECORDM A
                    JOIN AGTTAFTRESUMEM B ON B.TRM_RESUMENO = A.TRR_RESUMENO
                    JOIN AGTTAFTFARMER C ON C.TF_FARMERNO = B.TRM_FARMERNO
                    JOIN AGBFARM D ON C.TF_CLASSSERNO = D.BF_CLASSSERNO
                    WHERE 1=1 AND D.BF_CMP = @CMP";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            if (!string.IsNullOrEmpty(farmerno) && int.TryParse(farmerno, out int _farmerno))
            {
                sqlS = sqlS + " AND B.TRM_FARMERNO = @farmerno";
                l_ht.Add("@farmerno", new StructureSQLParameter(_farmerno, SqlDbType.Int));
            }
            if (!string.IsNullOrEmpty(resumeno) && int.TryParse(resumeno, out int _resumeno))
            {
                sqlS = sqlS + " AND A.TRR_RESUMENO = @resumeno";
                l_ht.Add("@resumeno", new StructureSQLParameter(_resumeno, SqlDbType.Int));
            }
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            dt.TableName = "Resumedrecord";
            this.masterClass.opData.Tables.Add(dt);
            return this.doInitResult();
        }

        private List<int> GetClassno()
        {
            List<int> classnos = new List<int>();
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT BF_CLASSSERNO FROM AGBFARM 
                    WHERE 1=1 AND BF_CMP = @CMP;";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            foreach (DataRow dr in dt.Rows)
            {
                int.TryParse(dr[0]?.ToString(), out int classno);
                if (classno > 0)
                {
                    classnos.Add(classno);
                }
            }
            return classnos;
        }

        private List<string> GetCropid()
        {
            List<string> cropids = new List<string>();
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT TCR_CROPID FROM AGTTAFTCROP A
                    JOIN AGBFARM B ON A.TCR_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND B.BF_CMP = @CMP;";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            foreach (DataRow dr in dt.Rows)
            {
                int.TryParse(dr[0]?.ToString(), out int cropid);
                if (dr[0] != null && string.IsNullOrEmpty(dr[0]?.ToString()))
                {
                    cropids.Add(dr[0]?.ToString());
                }
            }
            return cropids;
        }

        class Resume
        {
            public int resumeno { get; set; }
            public int classserno { get; set; }
        }

        private List<Resume> GetResume(int farmerno)
        {
            List<Resume> resumes = new List<Resume>();
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT TRM_RESUMENO, TRM_CLASSSERNO FROM AGTTAFTRESUMEM A 
                    WHERE 1=1 AND A.TRM_FARMERNO = @FARMERNO;";

            l_ht.Clear();
            l_ht.Add("@FARMERNO", new StructureSQLParameter(farmerno, SqlDbType.Int));
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            foreach (DataRow dr in dt.Rows)
            {
                int.TryParse(dr[0]?.ToString(), out int resumeno);
                int.TryParse(dr[0]?.ToString(), out int classserno);
                if (classserno > 0 && resumeno > 0)
                {
                    resumes.Add(new Resume(){ classserno = classserno, resumeno = resumeno });
                }                
            }
            return resumes;
        }

        private List<Resume> GetResume2(int resumeno)
        {
            List<Resume> resumes = new List<Resume>();
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT TRM_RESUMENO, TRM_CLASSSERNO FROM AGTTAFTRESUMEM A 
                    WHERE 1=1 AND A.TRM_RESUMENO = @RESUMENO;";

            l_ht.Clear();
            l_ht.Add("@RESUMENO", new StructureSQLParameter(resumeno, SqlDbType.Int));
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            foreach (DataRow dr in dt.Rows)
            {
                int.TryParse(dr[0]?.ToString(), out int classserno);
                if (classserno > 0 && resumeno > 0)
                {
                    resumes.Add(new Resume() { classserno = classserno, resumeno = resumeno });
                }
            }
            return resumes;
        }

        private List<int> GetFarmerno()
        {
            List<int> farmernos = new List<int>();
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlS = @" 
                SELECT DISTINCT TF_FARMERNO FROM AGTTAFTFARMER A JOIN AGBFARM B ON A.TF_CLASSSERNO = B.BF_CLASSSERNO
                    WHERE 1=1 AND BF_CMP = @CMP;";

            l_ht.Clear();
            l_ht.Add("@CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);
            foreach (DataRow dr in dt.Rows)
            {
                int.TryParse(dr[0]?.ToString(), out int farmerno);
                if (farmerno > 0)
                {
                    farmernos.Add(farmerno);
                }
            }
            return farmernos;
        }

        [HttpGet]
        [Route("DownloadClass")]
        public IActionResult DownloadClass()
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;

            data = EaftProgram.GetClass(_token, user.PNO, GetHttpContextIP());

            foreach (int _classno in GetClassno())
            {
                data = EaftProgram.GetFarmer(_token, _classno, user.PNO, GetHttpContextIP());
            }

            foreach (int _farmerno in GetFarmerno())
            {
                foreach (int _classno in GetClassno())
                {
                    data = EaftProgram.GetFarmPlace(_farmerno, _classno, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadFarmer")]
        public IActionResult DownloadFarmer([FromQuery] string classno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (classno != null && classno != "" && classno != "0")
            {
                int.TryParse(classno, out int _classno);
                if (_classno > 0)
                {
                    data = EaftProgram.GetFarmer(_token, _classno, user.PNO, GetHttpContextIP());
                }
            }
            else
            {
                foreach (int _classno in GetClassno())
                {
                    data = EaftProgram.GetFarmer(_token, _classno, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadLand")]
        public IActionResult DownloadLand([FromQuery] string farmerno, [FromQuery] string classno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (farmerno != null && farmerno != "" && farmerno != "0")
            {
                int.TryParse(farmerno, out int _farmerno);
                if (_farmerno > 0)
                {
                    foreach (int _classno in GetClassno())
                    {
                        data = EaftProgram.GetFarmPlace(_farmerno, _classno, user.PNO, GetHttpContextIP());
                    }
                }
            }
            else
            {
                foreach (int _farmerno in GetFarmerno())
                {
                    foreach (int _classno in GetClassno())
                    {
                        data = EaftProgram.GetFarmPlace(_farmerno, _classno, user.PNO, GetHttpContextIP());
                    }
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadCrop")]
        public IActionResult DownloadCrop([FromQuery] string classno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (classno != null && classno != "" && classno != "0")
            {
                int.TryParse(classno, out int _classno);
                if (_classno > 0)
                {
                    data = EaftProgram.GetCrop(_classno, user.PNO, GetHttpContextIP());
                }
            }
            else
            {
                foreach (int _classno in GetClassno())
                {
                    data = EaftProgram.GetCrop(_classno, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadBreed")]
        public IActionResult DownloadBreed([FromQuery] string classno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (classno != null && classno != "" && classno != "0")
            {
                int.TryParse(classno, out int _classno);
                if (_classno > 0)
                {
                    data = EaftProgram.GetBreed(_classno, user.PNO, GetHttpContextIP());
                }
            }
            else
            {
                foreach (int _classno in GetClassno())
                {
                    data = EaftProgram.GetBreed(_classno, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadBrand")]
        public IActionResult DownloadBrand([FromQuery] string classno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (classno != null && classno != "" && classno != "0")
            {
                int.TryParse(classno, out int _classno);
                if (_classno > 0)
                {
                    data = EaftProgram.GetFert(_classno, user.PNO, GetHttpContextIP());
                }
            }
            else
            {
                foreach (int _classno in GetClassno())
                {
                    data = EaftProgram.GetFert(_classno, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadPest")]
        public IActionResult DownloadPest([FromQuery] string classno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (classno != null && classno != "" && classno != "0")
            {
                int.TryParse(classno, out int _classno);
                if (_classno > 0)
                {
                    data = EaftProgram.GetPest(_classno, user.PNO, GetHttpContextIP());
                }
            }
            else
            {
                foreach (int _classno in GetClassno())
                {
                    data = EaftProgram.GetPest(_classno, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadPathogen")]
        public IActionResult DownloadPathogen([FromQuery] string classno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (classno != null && classno != "" && classno != "0")
            {
                int.TryParse(classno, out int _classno);
                if (_classno > 0)
                {
                    data = EaftProgram.GetPathogen(_classno, false, user.PNO, GetHttpContextIP());
                }
            }
            else
            {
                foreach (int _classno in GetClassno())
                {
                    data = EaftProgram.GetPathogen(_classno, false, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadOtherproduct")]
        public IActionResult DownloadOtherproduct([FromQuery] string classno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (classno != null && classno != "" && classno != "0")
            {
                int.TryParse(classno, out int _classno);
                if (_classno > 0)
                {
                    data = EaftProgram.GetOtherProduct(_classno, user.PNO, GetHttpContextIP());
                }
            }
            else
            {
                foreach (int _classno in GetClassno())
                {
                    data = EaftProgram.GetOtherProduct(_classno, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadOpoperation")]
        public IActionResult DownloadOpoperation([FromQuery] string cropid)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (cropid != null && cropid != "" && cropid != "0")
            {
                data = EaftProgram.GetWork(cropid, user.PNO, GetHttpContextIP());
            }
            else
            {
                foreach (string _cropid in GetCropid())
                {
                    data = EaftProgram.GetWork(_cropid, user.PNO, GetHttpContextIP());
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadResumed")]
        public IActionResult DownloadResumed([FromQuery] string farmerno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            int year = DateTime.Now.Year - 1911;
            if (farmerno != null && farmerno != "" && farmerno != "0")
            {
                int.TryParse(farmerno, out int _farmerno);
                if (_farmerno > 0)
                {
                    data = EaftProgram.GetResume(_token, year, _farmerno, 0, user.PNO, GetHttpContextIP(), user.CMP);
                }
            }
            else
            {
                foreach (int _farmerno in GetFarmerno())
                {
                    data = EaftProgram.GetResume(_token, year, _farmerno, 0, user.PNO, GetHttpContextIP(), user.CMP);
                }
            }
            return Ok(data);
        }

        [HttpGet]
        [Route("DownloadResumedrecord")]
        public IActionResult DownloadResumedrecord([FromQuery] string farmerno, [FromQuery] string resumeno)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            object data = null;
            if (resumeno != null && resumeno != "" && resumeno != "0")
            {
                int.TryParse(resumeno, out int _resumeno);
                if (_resumeno > 0) 
                {
                    foreach (var _resume in GetResume2(_resumeno))
                    {
                        data = EaftProgram.GetResumeRecord(_resume.resumeno, _resume.classserno, user.PNO, GetHttpContextIP(), user.CMP);
                    }
                }
            }
            else if (farmerno != null && farmerno != "" && farmerno != "0")
            {
                int.TryParse(farmerno, out int _farmerno);
                if (_farmerno > 0)
                {
                    foreach (var _resume in GetResume(_farmerno))
                    {
                        data = EaftProgram.GetResumeRecord(_resume.resumeno, _resume.classserno, user.PNO, GetHttpContextIP(), user.CMP);
                    }
                }
            }
            else
            {
                foreach (int _farmerno in GetFarmerno())
                {
                    foreach (var _resume in GetResume(_farmerno))
                    {
                        data = EaftProgram.GetResumeRecord(_resume.resumeno, _resume.classserno, user.PNO, GetHttpContextIP(), user.CMP);
                    }
                }
            }
            return Ok(data);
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
        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            string l_SQL = "";
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail1 SQL
            string l_SQL_D = @"";

            //回傳Detail Object
            return new DetailClass[]
            {
            };
        }
    }
}
