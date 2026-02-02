using HarLink.App_Libs;
using HarLink.Areas.aga.Models;
using HarLink.Config;
using HarLink.Services;
using isRock.LineBot;
using KSIKernel_Core;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using Microsoft.Reporting.Map.WebForms.BingMaps;
using Newtonsoft.Json.Linq;
using OfficeOpenXml;
using Org.BouncyCastle.Asn1.Ocsp;
using System.Collections;
using System.Data;
using System.Data.Common;
using System.Data.SqlClient;
using System.Net;
using System.Security.Cryptography.X509Certificates;
using System.ServiceModel.Channels;
using System.Text;
using System.Xml.Linq;
using static HarLink.Controllers.agb.AGB003FController;
using static HarLink.Models.EaftModel;

namespace HarLink.Controllers.agb
{
    /// <summary>
    /// 程式名稱: 農地維護
    /// 系統代號: AGB003F
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class AGB003FController : MasterApiController, IApiController.MD
    {
        private IHttpContextAccessor _httpContextAccessor;
        protected readonly IConfiguration _configuration;
        public AGB003FController(IHttpContextAccessor httpContextAccessor, IConfiguration configuration) : base(httpContextAccessor, "AGB003FController")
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

            this.masterClass.opData.Tables.Add(agbModel.GET_CITY_DL("CITY_DL", "Y"));

            if (!this.masterClass.opData.Tables.Contains("FAMER_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FAMERNO_DL("FAMER_DL", user.CMP, "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("FARMLAND_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_FARMLAND_DL("FARMLAND_DL", user.CMP, "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("TOWN_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_TOWN_DL("TOWN_DL", "", "Y"));
            }
            if (!this.masterClass.opData.Tables.Contains("SECTION_DL"))
            {
                this.masterClass.opData.Tables.Add(agbModel.GET_SECTION_DL("SECTION_DL", "", "Y"));
            }
        }

        [HttpPost]
        [Route("Import")]
        public async Task<IActionResult> Import([FromForm] List<IFormFile> file)
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "Import");

            // Check if the request contains multipart/form-data.
            if (!Request.HasFormContentType)
            {
                return StatusCode(StatusCodes.Status415UnsupportedMediaType);
            }

            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);

            try
            {
                DBController dBController = new DBController();
                Hashtable hashtable = new Hashtable();
                using var stream = new MemoryStream();
                await file[0].CopyToAsync(stream);
                using var package = new ExcelPackage(stream);
                var worksheet = package.Workbook.Worksheets[0]; // 第 1 張工作表

                var rowCount = worksheet.Dimension.Rows;
                var colCount = worksheet.Dimension.Columns;

                string connectionString = dBController.ConnStr;
                using (SqlConnection sqlConnection = new SqlConnection(connectionString))
                {
                    sqlConnection.Open();
                    using (var sqlTransaction = sqlConnection.BeginTransaction(IsolationLevel.ReadCommitted))
                    {
                        for (int row = 2; row <= rowCount; row++)
                        {
                            SeqNumService seqNumService = new SeqNumService();
                            var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbfarmlandm", "flm_landid", "", "").FirstOrDefault().Value;
                            int flm_landid = int.Parse(result.ToString());
                            int col = 1;
                            string flm_farmid = worksheet.Cells[row, col++].Text;
                            string flm_landname = worksheet.Cells[row, col++].Text;
                            string flm_cityid = worksheet.Cells[row, col++].Text.Replace("台", "臺");
                            string flm_countryid = worksheet.Cells[row, col++].Text.Replace("台", "臺");
                            string flm_section = worksheet.Cells[row, col++].Text.Replace("台", "臺");
                            string flm_landno = worksheet.Cells[row, col++].Text;
                            string flm_famerno = worksheet.Cells[row, col++].Text;
                            string flm_culturearea = worksheet.Cells[row, col++].Text;
                            string LandLocation = flm_cityid + flm_countryid + flm_section + flm_landno;
                            string LandAddress = flm_cityid + flm_countryid + flm_section + flm_landno;

                            DataTable FARM_DL = agbModel.GET_FARM_DL("FARM_DL", user.CMP, "");
                            foreach (DataRow _row in FARM_DL.Rows)
                            {
                                _row["DESC"].ToString();
                                if (_row["DESC"].ToString() == flm_farmid)
                                {
                                    flm_farmid = _row["KEY"].ToString();
                                    break;
                                }
                            }

                            DataTable CITY_DL = agbModel.GET_CITY_DL("CITY_DL", "");
                            foreach (DataRow _row in CITY_DL.Rows)
                            {
                                _row["DESC"].ToString();
                                if (_row["DESC"].ToString() == flm_cityid)
                                {
                                    flm_cityid = _row["KEY"].ToString();
                                    break;
                                }
                            }

                            DataTable TOWN_DL = agbModel.GET_TOWN_DL("TOWN_DL", flm_cityid, "");
                            foreach (DataRow _row in TOWN_DL.Rows)
                            {
                                _row["DESC"].ToString();
                                if (_row["DESC"].ToString() == flm_countryid)
                                {
                                    flm_countryid = _row["KEY"].ToString();
                                    break;
                                }
                            }

                            DataTable SECTION_DL = agbModel.GET_SECTION_DL("SECTION_DL", flm_countryid, "");
                            foreach (DataRow _row in SECTION_DL.Rows)
                            {
                                _row["DESC"].ToString();
                                if (_row["DESC"].ToString() == flm_section)
                                {
                                    flm_section = _row["KEY"].ToString();
                                    break;
                                }
                            }

                            DataTable USER_DL = agbModel.GET_USER_DL("USER_DL", user.CMP, "");
                            foreach (DataRow _row in USER_DL.Rows)
                            {
                                _row["DESC"].ToString();
                                if (_row["DESC"].ToString() == flm_famerno)
                                {
                                    flm_famerno = _row["KEY"].ToString();
                                    break;
                                }
                            }

                            Geo geo = GetGeo(LandLocation);
                            List<Polygon> polygons = GetLocationRing(LandAddress);

                            try
                            {
                                string upSql = @" 
                                    INSERT INTO [agbfarmlandm]
                                            ([flm_cmp]
                                            ,[flm_farmid]
                                            ,[flm_landid]
                                            ,[flm_landname]
                                            ,[flm_famerno]
                                            ,[flm_cityid]
                                            ,[flm_countryid]
                                            ,[flm_section]
                                            ,[flm_landno]
                                            ,[flm_culturearea]
                                            ,[flm_lon]
                                            ,[flm_lat]
                                            ,[flm_displayyn]
                                            ,[crt_no]
                                            ,[crt_date]
                                            ,[crt_ip])
                                        VALUES
                                            (@flm_cmp
                                            ,@flm_farmid
                                            ,@flm_landid
                                            ,@flm_landname
                                            ,@flm_famerno
                                            ,@flm_cityid
                                            ,@flm_countryid
                                            ,@flm_section
                                            ,@flm_landno
                                            ,@flm_culturearea
                                            ,@flm_lon
                                            ,@flm_lat
                                            ,@flm_displayyn
                                            ,@crt_no
                                            ,@crt_date
                                            ,@crt_ip)
                                    ";
                                hashtable.Clear();
                                int.TryParse(flm_farmid, out int _flm_farmid);
                                hashtable.Add("@flm_cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                                hashtable.Add("@flm_farmid", new StructureSQLParameter(_flm_farmid, SqlDbType.Int));
                                hashtable.Add("@flm_landid", new StructureSQLParameter(flm_landid, SqlDbType.Int));
                                hashtable.Add("@flm_landname", new StructureSQLParameter(flm_landname, SqlDbType.NVarChar));
                                hashtable.Add("@flm_famerno", new StructureSQLParameter(flm_famerno, SqlDbType.NVarChar));
                                hashtable.Add("@flm_cityid", new StructureSQLParameter(flm_cityid, SqlDbType.NVarChar));
                                hashtable.Add("@flm_countryid", new StructureSQLParameter(flm_countryid, SqlDbType.NVarChar));
                                hashtable.Add("@flm_section", new StructureSQLParameter(flm_section, SqlDbType.NVarChar));
                                hashtable.Add("@flm_landno", new StructureSQLParameter(flm_landno, SqlDbType.NVarChar));
                                hashtable.Add("@flm_culturearea", new StructureSQLParameter(flm_culturearea, SqlDbType.NVarChar));
                                hashtable.Add("@flm_lon", new StructureSQLParameter(geo.lon, SqlDbType.Decimal));
                                hashtable.Add("@flm_lat", new StructureSQLParameter(geo.lat, SqlDbType.Decimal));
                                hashtable.Add("@flm_displayyn", new StructureSQLParameter("Y", SqlDbType.NVarChar));
                                hashtable.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                                hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                var ipAddress = GetHttpContextIP();
                                hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
                                int upResult = dBController.DbExecuteNonQuery(upSql, hashtable, sqlConnection, sqlTransaction);

                                string sql = @"
                                    DELETE FROM agbfarmlandd
                                        WHERE fld_cmp = @cmp AND fld_landid = @landid";
                                hashtable.Clear();
                                hashtable.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                                hashtable.Add("@landid", new StructureSQLParameter(flm_landid, SqlDbType.Int));
                                int effent = dBController.DbExecuteNonQuery(sql, hashtable, sqlConnection, sqlTransaction);
                                int i = 0;
                                foreach (Polygon polygon in polygons)
                                {
                                    if (i == 0)
                                    {
                                        i++;
                                        continue;
                                    }
                                    i++;
                                    sql = @"
                                        INSERT INTO agbfarmlandd
                                               (fld_cmp
                                               ,fld_landid
                                               ,fld_lon
                                               ,fld_lat
                                               ,crt_no
                                               ,crt_date
                                               ,crt_ip
                                               ,fld_sort)
                                         VALUES
                                               (@cmp
                                               ,@landid
                                               ,@lon
                                               ,@lat
                                               ,@crt_no
                                               ,@crt_date
                                               ,@crt_ip
                                               ,@sort)";
                                    hashtable.Clear();
                                    hashtable.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                                    hashtable.Add("@landid", new StructureSQLParameter(flm_landid, SqlDbType.Int));
                                    Decimal.TryParse(polygon.lon, out Decimal lng);
                                    Decimal.TryParse(polygon.lat, out Decimal lat);
                                    hashtable.Add("@lon", new StructureSQLParameter(lng, SqlDbType.Decimal));
                                    hashtable.Add("@lat", new StructureSQLParameter(lat, SqlDbType.Decimal));
                                    hashtable.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                                    hashtable.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                    hashtable.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
                                    hashtable.Add("@sort", new StructureSQLParameter(i, SqlDbType.Int));
                                    int effent1 = dBController.DbExecuteNonQuery(sql, hashtable, sqlConnection, sqlTransaction);
                                }
                            }
                            catch (Exception ex)
                            {
                                sqlTransaction.Rollback();
                                return Ok(new { message = "第" + (row - 1) + "筆資料錯誤，請重新匯入。" });
                            }
                        }

                        sqlTransaction.Commit();
                    }
                }
                return Ok(new { message = "" });
            }
            catch (System.Exception e)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
        }

        public class Geo
        {
            public decimal lon { set; get; }
            public decimal lat { set; get; }
            public Geo() 
            {
                lon = 0.0m;
                lat = 0.0m;
            }
        }

        public Geo GetGeo(string LandLocation)
        {
            Geo geo = new Geo();
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            //正式主機TOKEN
            string coagis = _configuration["Coagis"];
            //測試主機TOKEN
            string newmap = _configuration["Newmap"];
            //農試所(正式台GIS正式主機)
            String html_webKey = "https://coagis.colife.org.tw/arcgis/rest/services/CadastralMap/SOE/MapServer/exts/CoaRESTSOE/NLandAddressToPolygon?NLandAddress=" + LandLocation + "&SpatialRefOutput=4326&token=" + coagis + "&f=json";
            //農試所(測試台GIS正式主機)
            String html2_webKey = "https://newmap.moa.gov.tw/arcgissec/rest/services/CadastralMap/SOE/MapServer/exts/CoaRESTSOE/NLandAddressToPolygon?NLandAddress=" + LandLocation + "&SpatialRefOutput=4326&token=" + newmap + "&f=json";

            WebResponse response;
            HttpWebRequest request;
            request = (HttpWebRequest)WebRequest.Create(html_webKey);
            request.Referer = "https://kiscropweb.ksi.com.tw/";
            request.Method = "GET";
            request.ContentType = "application/x-www-form-urlencoded";
            string responseStr;
            string X_Min = "", X_Max = "", Y_Min = "", Y_Max = "";
            decimal X_Avg = 0.0m, Y_Avg = 0.0m;

            using (response = request.GetResponse())
            {
                using (StreamReader sr = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                {
                    responseStr = sr.ReadToEnd();
                }
                var check1 = responseStr[2].ToString();
                if (check1 == "e")
                {
                    request = (HttpWebRequest)WebRequest.Create(html2_webKey);
                    request.Referer = "https://kiscropweb.ksi.com.tw/";
                    request.Method = "GET";
                    request.ContentType = "application/x-www-form-urlencoded";
                    using (response = request.GetResponse())
                    {
                        using (StreamReader sr = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                        {
                            responseStr = sr.ReadToEnd();
                        }
                    }
                }
                var check2 = responseStr[2].ToString();
                if (check2 != "e")
                {
                    JObject jobject = JObject.Parse(responseStr);
                    X_Min = jobject.First.First.ToString();
                    X_Max = jobject.First.Next.Next.First.ToString();
                    Y_Min = jobject.First.Next.First.ToString();
                    Y_Max = jobject.First.Next.Next.Next.First.ToString();
                }
                if (X_Min == "")
                {
                }
                else
                {
                    geo.lon = ((decimal.Parse(X_Min) + decimal.Parse(X_Max)) / 2);
                    geo.lat = ((decimal.Parse(Y_Min) + decimal.Parse(Y_Max)) / 2);
                }
            }
            return geo;
        }

        public string GetLandAddress(string LandAddress)
        {

            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            //正式主機TOKEN
            string coagis = _configuration["Coagis"];
            //農試所(正式台GIS正式主機)
            String html_webKey = "https://coagis.colife.org.tw/arcgis/rest/services/CadastralMap/SOE/MapServer/exts/CoaRESTSOE/LandAddressQuery?CodeVersion=&LandAddress=" + LandAddress + "&token=" + coagis + "&f=json";

            WebResponse response;
            HttpWebRequest request;
            request = (HttpWebRequest)WebRequest.Create(html_webKey);
            request.Referer = "https://kiscropweb.ksi.com.tw/";
            request.Method = "GET";
            request.ContentType = "application/x-www-form-urlencoded";
            string responseStr;
            try
            {
                using (response = request.GetResponse())
                {
                    using (StreamReader sr = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                    {
                        responseStr = sr.ReadToEnd();
                    }
                    JObject jobject = JObject.Parse(responseStr);
                    string Land14Code = jobject["Land14Code"].ToString();
                    string _LandAddress = jobject["LandAddress"].ToString();
                    string LandStatus = jobject["LandStatus"].ToString();
                    string ExeLog = jobject["ExeLog"].ToString();
                    string Status = jobject["Status"].ToString();

                    if (Status.ToUpper() != "TRUE")
                    {
                        return "";
                    }
                    else
                    {
                        return _LandAddress;
                    }
                }
            }
            catch (Exception ex)
            {
                return "";
            }
        }

        public class Polygon
        {
            public string lon { set; get; }
            public string lat { set; get; }
            public Polygon()
            {
                lon = "";
                lat = "";
            }
        }

        public List<Polygon> GetLocationRing(string LandAddress)
        {
            List<Polygon> polygons = new List<Polygon>();
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            //正式主機TOKEN
            string token = _configuration["Ring"];
            //農試所(正式台GIS正式主機)
            String html_webKey = "https://coagis.colife.org.tw/arcgis/rest/services/CadastralMap/SOE/MapServer/exts/CoaRESTSOE/LandAddressToLocation_ring?LandVersion=" +
                "&SpatialRefZone=" + "本島" +
                "&SpatialRefOutput=" + "4326" +
                "&CodeVersion=" +
                "&LandAddress=" + GetLandAddress(LandAddress) +
                "&LargeLandNo=" +
                "&token=" + token +
                "&f=json";

            WebResponse response;
            HttpWebRequest request;
            request = (HttpWebRequest)WebRequest.Create(html_webKey);
            request.Referer = "https://facility.ksi.com.tw/";
            request.Method = "GET";
            request.ContentType = "application/x-www-form-urlencoded";
            string responseStr;
            try
            {
                using (response = request.GetResponse())
                {
                    using (StreamReader sr = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                    {
                        responseStr = sr.ReadToEnd();
                    }
                    List<Object> Results = new List<Object>();

                    JObject jobject = JObject.Parse(responseStr);
                    string Status = jobject["Status"]?.ToString();

                    if (Status.ToUpper() != "TRUE")
                    {
                        return polygons;
                    }
                    else
                    {
                        string ReturnDescription = jobject["ReturnDescription"]?.ToString();

                        JArray ReturnResults = (JArray)jobject["ReturnResult"];
                        foreach (JObject ReturnResult in ReturnResults)
                        {
                            string ReturnPolygonStr = ReturnResult["ReturnPolygon"]?.ToString();
                            JObject ReturnPolygon = JObject.Parse(ReturnPolygonStr);
                            JArray rings = (JArray)ReturnPolygon["rings"];
                            foreach (JArray subArray in rings)
                            {
                                foreach (JArray coordinates in subArray)
                                {
                                    string lon = coordinates[0].ToString();
                                    string lat = coordinates[1].ToString();
                                    polygons.Add(new Polygon { lon = lon, lat = lat });
                                }
                            }
                            string Return14SecNo = ReturnResult["Return14SecNo"]?.ToString();
                            string ReturnCenterX = ReturnResult["ReturnCenterX"]?.ToString();
                            string ReturnCenterY = ReturnResult["ReturnCenterY"]?.ToString();
                            string ReturnLandAddress = ReturnResult["ReturnLandAddress"]?.ToString();
                            string ReturnLargeLandNo = ReturnResult["ReturnLargeLandNo"]?.ToString();
                        }

                        return polygons;
                    }
                }
            }
            catch (Exception ex)
            {
                return new List<Polygon>();
            }
        }


        [HttpGet]
        [Route("GET_AGTTAFTFARMLANDD")]
        public IActionResult GET_AGTTAFTFARMLANDD([FromQuery] string TAFTLANDID)
        {
            this.Searched += l_Master_Searched;

            this.Searching += l_Master_Searching; //加入查詢條件
            this.Initialing += l_Master_Initialing; //加入下拉元件

            DBController l_dbc = new DBController();
            DataTable l_dt = new DataTable();
            Hashtable l_ht = new Hashtable();
            string sql = @" 
                SELECT tfld_landregionno,--田區編碼
                    tfld_regionname,--田區預設名稱
                    tfld_regionarea,--田區面積，可以打負數，履歷是以公頃為單位，帶到畫面上來要*1000，例如0.069100公頃帶到畫面要帶691平方公尺
                    tfld_flandno--主檔農地編號，隸屬於哪個農地
                    FROM agttaftfarmlandd--履歷田區表
                    WHERE tfld_flandno=@flandno --帶入主檔的農地編碼，測試可以用147727
                ";

            l_ht.Clear();
            l_ht.Add("@flandno", new StructureSQLParameter(TAFTLANDID, SqlDbType.NVarChar));
            l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "AGTTAFTFARMLANDD";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }
        [HttpGet]
        [Route("DL")]
        public IActionResult DL([FromQuery] string FARM_ID, [FromQuery] string CITY_ID, [FromQuery] string TOWN_ID)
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
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTFARMER_DL("TAFTFARMER_DL", CLASSSERNO, "Y"));
                this.masterClass.opData.Tables.Add(agbModel.GET_TAFTFARMLAND_DL("TAFTFARMLAND_DL", CLASSSERNO, "Y"));
            }

            if (!string.IsNullOrEmpty(CITY_ID))
            {
                if (!this.masterClass.opData.Tables.Contains("TOWN_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_TOWN_DL("TOWN_DL", CITY_ID, "Y"));
                }
            }

            if (!string.IsNullOrEmpty(TOWN_ID))
            {
                if (!this.masterClass.opData.Tables.Contains("SECTION_DL"))
                {
                    this.masterClass.opData.Tables.Add(agbModel.GET_SECTION_DL("SECTION_DL", TOWN_ID, "Y"));
                }
            }

            return this.doInitResult();
        }

        [HttpGet]
        [Route("Polygons")]
        public IActionResult Polygons([FromQuery] string LAND_ID)
        {
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            DBController l_dbc = new DBController();
            DataTable l_dt = new DataTable();
            Hashtable l_ht = new Hashtable();
            string sql = @"
                select m.* 
                    from AGBFARMLANDD m 
                    where 1=1 
                    and FLD_CMP = @FLD_CMP 
                    and FLD_LANDID = @FLD_LANDID 
                    order by FLD_SORT ";
            l_ht.Clear();
            l_ht.Add("@FLD_CMP", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
            l_ht.Add("@FLD_LANDID", new StructureSQLParameter(LAND_ID, SqlDbType.NVarChar));
            l_dt = l_dbc.FillDataTable(sql, l_ht);
            l_dt.TableName = "Polygons";
            this.masterClass.opData.Tables.Add(l_dt);

            return this.doInitResult();
        }

        //遮罩程式須加
        void l_Master_Searched(object sender, SearchedEventArgs e)
        {
            ApplyPersonalDataMaskOnDataTable(e.masterData, "AGB003F", UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO);
        }
        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            string l_SQL = @"
                select DISTINCT flm.*, bf.BF_FARMNAME as FLM_FARMNAME, fer.FER_FARMERNAME as FLM_FARMERNAME
                    , city.CITYNAME as FLM_CITYNAME, town.TOWNNAME as FLM_COUNTRYNAME, section.sectstr as FLM_SECTIONNAME  
                    from AGBFARMLANDM flm 
                    left outer join AGBFARM bf on flm.FLM_FARMID=bf.BF_FARMID AND flm.FLM_CMP=bf.BF_CMP 
                    left outer join AGBFARMER fer on flm.FLM_FAMERNO=fer.FER_FARMERNO AND flm.FLM_CMP=fer.FER_CMP 
                    left outer join AGACITY city on flm.FLM_CITYID=city.CITYID1
                    left outer join AGATOWN town on flm.FLM_COUNTRYID=town.TOWNID1 AND flm.FLM_CITYID=town.CITYID1
                    left outer join AGASECTION section on flm.FLM_SECTION=section.sectcode AND flm.FLM_COUNTRYID=section.TOWNID1 AND flm.FLM_CITYID=section.CITYID1
                    where 1=1 
                    order by flm.CRT_DATE DESC ";
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "AGBFARMLANDM",
                isNoDataFirstLoad = false, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[3] { "FLM_CMP", "FLM_FARMID", "FLM_LANDID" },
                notNullField = new string[5] { "FLM_CMP", "FLM_FARMID", "FLM_LANDID", "FLM_LANDNAME", "FLM_FAMERNO" },//不可空白欄位
                noEditButInsertField = new string[3] { "FLM_CMP", "FLM_FARMID", "FLM_LANDID" },//不可編輯,但可新增欄位
                noEditField = new string[4] { "UPD_NO", "UPD_DATE", "CRT_NO", "CRT_DATE" }, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "農地維護表",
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
                e.newRow["FLM_CMP"] = user.CMP;
                SeqNumService seqNumService = new SeqNumService();
                var result = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbfarmlandm", "flm_landid", "", "").FirstOrDefault().Value;
                int flm_landid = int.Parse(result.ToString());
                e.newRow["FLM_LANDID"] = flm_landid;
                string _FLM_TAFTLANDID = "0";
                if (e.newRow.ContainsKey("FLM_TAFTLANDID") && e.newRow["FLM_TAFTLANDID"] != null)
                {
                    _FLM_TAFTLANDID = e.newRow["FLM_TAFTLANDID"].ToString();
                }
                if (_FLM_TAFTLANDID != "0")
                {
                    e.newRow["FLM_TAFTLANDID"] = _FLM_TAFTLANDID;
                }
                else
                {
                    e.newRow["FLM_TAFTLANDID"] = null;
                }

                string _FLM_LANDNO = "";
                if (e.newRow.ContainsKey("FLM_LANDNO1") && e.newRow["FLM_LANDNO1"] != null)
                {
                    _FLM_LANDNO = e.newRow["FLM_LANDNO1"].ToString();
                }
                if (e.newRow.ContainsKey("FLM_LANDNO2") && e.newRow["FLM_LANDNO2"] != null)
                {
                    _FLM_LANDNO += "-" + e.newRow["FLM_LANDNO2"].ToString();
                }
                e.newRow["FLM_LANDNO"] = _FLM_LANDNO;

                if (e.newRow["FLM_FAMERNO"] == null)
                {
                    e.newRow["FLM_FAMERNO"] = "";
                }
                if (e.newRow["FLM_DISPLAYYN"] != null && e.newRow["FLM_DISPLAYYN"].ToString()!.Equals("True"))
                {
                    e.newRow["FLM_DISPLAYYN"] = "Y";
                }
                else
                {
                    e.newRow["FLM_DISPLAYYN"] = "N";
                }

                foreach (var detail in e.details)
                {
                    foreach (var item in detail.rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["FLR_CMP"] = user.CMP;
                            item.newRow["FLR_FARMID"] = e.newRow["FLM_FARMID"];
                            item.newRow["FLR_LANDID"] = flm_landid;
                            var result1 = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbfarmlandregion2", "flr_regionid", "", "").FirstOrDefault().Value;
                            int flr_regionid = int.Parse(result1.ToString());
                            item.newRow["FLR_REGIONID"] = flr_regionid;
                        }
                    }
                }

                if (e.newRow.ContainsKey("FLM_POLYGONS") && e.newRow["FLM_POLYGONS"] != null)
                {
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();
                    DbConnection sqlConnection = l_dbc.NewConnection();
                    DbTransaction trans = sqlConnection.BeginTransaction();
                    JArray rings = JArray.Parse(e.newRow["FLM_POLYGONS"].ToString()!);

                    try
                    {
                        string sql = @"
                            DELETE FROM agbfarmlandd
                                WHERE fld_cmp = @cmp AND fld_landid = @landid";
                        l_ht.Clear();
                        l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                        l_ht.Add("@landid", new StructureSQLParameter(flm_landid, SqlDbType.Int));
                        int effent = l_dbc.DbExecuteNonQuery(sql, l_ht, sqlConnection, trans);
                        int i = 0;
                        foreach (JObject ring in rings)
                        {
                            if (i == 0)
                            {
                                i++;
                                continue;
                            }
                            i++;
                            sql = @"
                                INSERT INTO agbfarmlandd
                                       (fld_cmp
                                       ,fld_landid
                                       ,fld_lon
                                       ,fld_lat
                                       ,crt_no
                                       ,crt_date
                                       ,crt_ip
                                       ,fld_sort)
                                 VALUES
                                       (@cmp
                                       ,@landid
                                       ,@lon
                                       ,@lat
                                       ,@crt_no
                                       ,@crt_date
                                       ,@crt_ip
                                       ,@sort)";
                            l_ht.Clear();
                            l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                            l_ht.Add("@landid", new StructureSQLParameter(flm_landid, SqlDbType.Int));
                            Decimal.TryParse(ring["lng"].ToString(), out Decimal lng);
                            Decimal.TryParse(ring["lat"].ToString(), out Decimal lat);
                            l_ht.Add("@lon", new StructureSQLParameter(lng, SqlDbType.Decimal));
                            l_ht.Add("@lat", new StructureSQLParameter(lat, SqlDbType.Decimal));
                            l_ht.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                            l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                            var ipAddress = GetHttpContextIP();
                            l_ht.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
                            l_ht.Add("@sort", new StructureSQLParameter(i, SqlDbType.Int));
                            int effent1 = l_dbc.DbExecuteNonQuery(sql, l_ht, sqlConnection, trans);
                        }
                        trans.Commit();
                    }
                    catch (Exception ex)
                    {
                        trans.Rollback();
                    }
                }
            }
            if (e.status == enStatus.Edit)
            {
                UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
                e.newRow["FLM_CMP"] = user.CMP;
                SeqNumService seqNumService = new SeqNumService();
                int flm_landid = int.Parse(e.newRow["FLM_LANDID"].ToString());
                e.newRow["FLM_LANDID"] = flm_landid;

                string _FLM_TAFTLANDID = "0";
                if (e.newRow.ContainsKey("FLM_TAFTLANDID") && e.newRow["FLM_TAFTLANDID"] != null)
                {
                    _FLM_TAFTLANDID = e.newRow["FLM_TAFTLANDID"].ToString();
                }
                if (_FLM_TAFTLANDID != "0")
                {
                    e.newRow["FLM_TAFTLANDID"] = _FLM_TAFTLANDID;
                }
                else
                {
                    e.newRow["FLM_TAFTLANDID"] = null;
                }

                string _FLM_LANDNO = "";
                if (e.newRow.ContainsKey("FLM_LANDNO1") && e.newRow["FLM_LANDNO1"] != null)
                {
                    _FLM_LANDNO = e.newRow["FLM_LANDNO1"].ToString();
                }
                if (e.newRow.ContainsKey("FLM_LANDNO2") && e.newRow["FLM_LANDNO2"] != null)
                {
                    _FLM_LANDNO += "-" + e.newRow["FLM_LANDNO2"].ToString();
                }
                e.newRow["FLM_LANDNO"] = _FLM_LANDNO;

                if (e.newRow["FLM_DISPLAYYN"] != null && e.newRow["FLM_DISPLAYYN"].ToString()!.Equals("True"))
                {
                    e.newRow["FLM_DISPLAYYN"] = "Y";
                }
                else
                {
                    e.newRow["FLM_DISPLAYYN"] = "N";
                }

                foreach (var detail in e.details)
                {
                    foreach (var item in detail.rows)
                    {
                        if (item.newRow != null)
                        {
                            item.newRow["FLR_CMP"] = user.CMP;
                            item.newRow["FLR_FARMID"] = e.newRow["FLM_FARMID"];
                            item.newRow["FLR_LANDID"] = e.newRow["FLM_LANDID"];
                            var result1 = seqNumService.getSeqNum("SP_SYS_SEQ", "ksi", "AGB", "agbfarmlandregion2", "flr_regionid", "", "").FirstOrDefault().Value;
                            int flr_regionid = int.Parse(result1.ToString());
                            item.newRow["FLR_REGIONID"] = flr_regionid;
                        }
                    }
                }

                if (e.newRow.ContainsKey("FLM_POLYGONS") && e.newRow["FLM_POLYGONS"] != null)
                {
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();
                    DbConnection sqlConnection = l_dbc.NewConnection();
                    DbTransaction trans = sqlConnection.BeginTransaction();
                    JArray rings = JArray.Parse(e.newRow["FLM_POLYGONS"].ToString()!);

                    try
                    {
                        string sql = @"
                            DELETE FROM agbfarmlandd
                                WHERE fld_cmp = @cmp AND fld_landid = @landid";
                        l_ht.Clear();
                        l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                        l_ht.Add("@landid", new StructureSQLParameter(flm_landid, SqlDbType.Int));
                        int effent = l_dbc.DbExecuteNonQuery(sql, l_ht, sqlConnection, trans);
                        int i = 0;
                        foreach (JObject ring in rings)
                        {
                            if (i == 0)
                            {
                                i++;
                                continue;
                            }
                            i++;
                            sql = @"
                                INSERT INTO agbfarmlandd
                                       (fld_cmp
                                       ,fld_landid
                                       ,fld_lon
                                       ,fld_lat
                                       ,crt_no
                                       ,crt_date
                                       ,crt_ip
                                       ,fld_sort)
                                 VALUES
                                       (@cmp
                                       ,@landid
                                       ,@lon
                                       ,@lat
                                       ,@crt_no
                                       ,@crt_date
                                       ,@crt_ip
                                       ,@sort)";
                            l_ht.Clear();
                            l_ht.Add("@cmp", new StructureSQLParameter(user.CMP, SqlDbType.NVarChar));
                            l_ht.Add("@landid", new StructureSQLParameter(flm_landid, SqlDbType.Int));
                            Decimal.TryParse(ring["lng"].ToString(), out Decimal lng);
                            Decimal.TryParse(ring["lat"].ToString(), out Decimal lat);
                            l_ht.Add("@lon", new StructureSQLParameter(lng, SqlDbType.Decimal));
                            l_ht.Add("@lat", new StructureSQLParameter(lat, SqlDbType.Decimal));
                            l_ht.Add("@crt_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
                            l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                            var ipAddress = GetHttpContextIP();
                            l_ht.Add("@crt_ip", new StructureSQLParameter(string.IsNullOrEmpty(ipAddress) ? "" : ipAddress.ToString()!, SqlDbType.NVarChar));
                            l_ht.Add("@sort", new StructureSQLParameter(i, SqlDbType.Int));
                            int effent1 = l_dbc.DbExecuteNonQuery(sql, l_ht, sqlConnection, trans);
                        }
                        trans.Commit();
                    }
                    catch (Exception ex)
                    {
                        trans.Rollback();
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
                select isNull(Max(FLM_LANDID),0)+1
                from AGBFARMLANDM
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
            public string FLM_CMP { get; set; }
            //農場名稱
            public string FLM_FARMID { get; set; }
            //農地名稱
            public string FLM_LANDID { get; set; }
            //負責人
            public string FLM_FAMERNO { get; set; }

        }

        //查詢事件，組SQL
        void l_Master_Searching(object sender, SearchingEventArgs e)
        {
            SearchClass l_Search = (SearchClass)e.SearchData;
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);
            l_Search.FLM_CMP = user.CMP;
            string l_SQL = "";
            //公司代碼
            if (!string.IsNullOrEmpty(l_Search.FLM_CMP))
            {
                l_SQL = l_SQL + " AND (IsNull(flm.FLM_CMP,'') = @FLM_CMP)";
                e.ht.Add("@FLM_CMP", new StructureSQLParameter(l_Search.FLM_CMP, SqlDbType.NVarChar));
            }
            //農場名稱
            if (!string.IsNullOrEmpty(l_Search.FLM_FARMID))
            {
                int.TryParse(l_Search.FLM_FARMID, out int FLM_FARMID);
                l_SQL = l_SQL + " AND flm.FLM_FARMID = @FLM_FARMID ";
                e.ht.Add("@FLM_FARMID", new StructureSQLParameter(FLM_FARMID, SqlDbType.Int));
            }
            //農地名稱
            if (!string.IsNullOrEmpty(l_Search.FLM_LANDID))
            {
                int.TryParse(l_Search.FLM_LANDID, out int FLM_LANDID);
                l_SQL = l_SQL + " AND flm.FLM_LANDID = @FLM_LANDID ";
                e.ht.Add("@FLM_LANDID", new StructureSQLParameter(FLM_LANDID, SqlDbType.Int));
            }
            //負責人
            if (!string.IsNullOrEmpty(l_Search.FLM_FAMERNO))
            {
                l_SQL = l_SQL + " AND flm.FLM_FAMERNO = @FLM_FAMERNO ";
                e.ht.Add("@FLM_FAMERNO", new StructureSQLParameter(l_Search.FLM_FAMERNO, SqlDbType.NVarChar));
            }
            e.MasterSQL = e.MasterSQL.Replace("1=1", "1=1 " + l_SQL);
        }

        //回傳Details的定義
        public DetailClass[] getDetails()
        {
            //Detail SQL
            string l_SQL_D = @"
                select m.* 
                    from AGBFARMLANDREGIOND2 m 
                    where 1=1 
                    and FLR_CMP = @FLR_CMP 
                    and FLR_FARMID = @FLR_FARMID 
                    and FLR_LANDID = @FLR_LANDID 
                    order by CRT_DATE DESC ";

            //回傳Detail Object
            return new DetailClass[]
            {
                //Detail 1
                new DetailClass()
                {
                    tableName = "AGBFARMLANDREGIOND2",
                    sQL = l_SQL_D.ToString(),
                    keyField = new string[] { "FLR_CMP", "FLR_FARMID", "FLR_LANDID" , "FLR_REGIONID" },
                    linkKey_M = new string[] { "FLM_CMP", "FLM_FARMID", "FLM_LANDID" },
                    linkKey = new string[] { "FLR_CMP", "FLR_FARMID", "FLR_LANDID" },
                    notNullField = new string[5] { "FLR_CMP", "FLR_FARMID", "FLR_LANDID", "FLR_REGIONID", "FLR_REGIONNAME" },//不可空白欄位
                    noEditButInsertField = new string[2] { "FLR_CMP", "FLR_LANDID" },//不可編輯,但可新增欄位
                    noEditField = new string[4] { "UPD_NO","UPD_DATE", "CRT_NO", "CRT_DATE" },//不可編輯欄位
                    noCopyField = null,//不可複製欄位
                    OpenKeySQL = "OPEN SYMMETRIC KEY AES256key DECRYPTION BY CERTIFICATE [Cert] ",
                    CloseKeySQL = "CLOSE ALL SYMMETRIC KEYS ",
                },
            };
        }
    }
}
