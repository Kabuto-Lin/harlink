using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;
using System.Diagnostics.Metrics;
using System.Drawing;
using System.Net;
using System.Text;
using System.Xml.Linq;
using static HarLink.Services.LandSectionServiceController;
using static iTextSharp.text.pdf.events.IndexEvents;

namespace HarLink.Controllers
{
    /// <summary>
    /// 程式名稱: GIS串接
    /// 系統代號: GIS
    /// 作    者: SHENG LUN
    /// 異動記錄:
    /// Date         PG          Memo
    /// ----------   ----------  -------------------------
    /// </summary>
    [Route("api/[controller]")]
    [ApiController]
    public class GISController : Controller
    {
        protected readonly IConfiguration _configuration;

        public GISController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        //經緯度查地段號
        [HttpGet]
        [Route("GetLandLocation")]
        public ActionResult GetLandLocation([FromQuery] string geo)
        {
            //傳入參數 geo(經緯度，格式longitude + "," + latitude)
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            //正式主機TOKEN
            string coagis = _configuration["Coagis"];
            //測試主機TOKEN
            string newmap = _configuration["Newmap"];
            //農試所(GIS正式主機)
            String html_webKey = "https://coagis.colife.org.tw/arcgis/rest/services/CadastralMap/CadastralMap_Tiled_113Apr/MapServer/1/query?Geometry=" + geo + "&GeometryType=esriGeometryPoint&inSR=4326&OutFields=縣市,鄉鎮,段,小段,宗地母號,宗地子號&ReturnGeometry=false&token=" + coagis + "&f=json";
            //農試所(GIS測試主機)
            String html1_webKey = "https://newmap.moa.gov.tw/arcgissec/rest/services/CadastralMap/CadastralMap_Tiled_113Apr/MapServer/1/query?Geometry=" + geo + "&GeometryType=esriGeometryPoint&inSR=4326&OutFields=縣市,鄉鎮,段,小段,宗地母號,宗地子號&ReturnGeometry=false&token=" + newmap + "&f=json";


            WebResponse response;
            HttpWebRequest request;
            request = (HttpWebRequest)WebRequest.Create(html_webKey);
            request.Referer = "https://kiscropweb.ksi.com.tw/";
            request.Method = "GET";
            request.ContentType = "application/x-www-form-urlencoded";
            string responseStr = "";
            string City, Country, Sec, L_Sec, M_No, C_No, Land_Section = "", Land_Numbers = "";
            try
            {
                using (response = request.GetResponse())
                {
                    using (StreamReader sr = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                    {
                        responseStr = sr.ReadToEnd();
                    }
                    var check1 = responseStr[2].ToString();
                    if (check1 == "e")
                    {
                        request = (HttpWebRequest)WebRequest.Create(html1_webKey);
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
                    JObject jobject = JObject.Parse(responseStr);
                    City = jobject.Last.First[0].First.First["縣市"].ToString();
                    Country = jobject.Last.First[0].First.First["鄉鎮"].ToString();
                    Sec = jobject.Last.First[0].First.First["段"].ToString();
                    L_Sec = jobject.Last.First[0].First.First["小段"].ToString();
                    M_No = jobject.Last.First[0].First.First["宗地母號"].ToString();
                    C_No = jobject.Last.First[0].First.First["宗地子號"].ToString();
                    if (L_Sec != "")
                    {
                        Land_Section = Sec + "段" + L_Sec + "小段";
                    }
                    else
                    {
                        Land_Section = Sec + "段";
                    }
                    if (C_No != "")
                    {
                        Land_Numbers = M_No + "-" + C_No;
                    }
                    else
                    {
                        Land_Numbers = M_No;
                    }
                }
                return Json(new { SUCCESS = true, MSG = "", CITY = City, COUNTRY = Country, LAND_SECTION = Land_Section, LAND_NUMBERS = Land_Numbers });
            }
            catch (Exception ex)
            {
                return Json(new { SUCCESS = false, MSG = "連線失敗，無法取得地段號，" + ex.ToString(), CITY = "", COUNTRY = "", LAND_SECTION = "", LAND_NUMBERS = "" });
            }
        }

        //地段號查詢座標
        [HttpGet]
        [Route("GetGeo")]
        public ActionResult GetGeo([FromQuery] string LandLocation)
        {

            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            //正式主機TOKEN
            string coagis = _configuration["Coagis"];
            //測試主機TOKEN
            string newmap = _configuration["Newmap"];
            //農試所(正式台GIS正式主機)
            String html_webKey = "https://coagis.colife.org.tw/arcgis/rest/services/CadastralMap/SOE/MapServer/exts/CoaRESTSOE/NLandAddressToPolygon?NLandAddress="+LandLocation+"&SpatialRefOutput=4326&token="+coagis+"&f=json";
            //農試所(測試台GIS正式主機)
            String html2_webKey = "https://newmap.moa.gov.tw/arcgissec/rest/services/CadastralMap/SOE/MapServer/exts/CoaRESTSOE/NLandAddressToPolygon?NLandAddress=" + LandLocation + "&SpatialRefOutput=4326&token=" + newmap + "&f=json";

            WebResponse response;
            HttpWebRequest request;
            request = (HttpWebRequest)WebRequest.Create(html_webKey);
            request.Referer = "https://kiscropweb.ksi.com.tw/";
            request.Method = "GET";
            request.ContentType = "application/x-www-form-urlencoded";
            string responseStr;
            string X_Min = "", X_Max = "", Y_Min = "", Y_Max = "", X_Avg = "", Y_Avg = "";
            try
            {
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
                        return Json(new { SUCCESS = false, MSG = "查無段小段", GEO = "", LON = "", LAT = "" });
                    }
                    else
                    {
                        X_Avg = ((decimal.Parse(X_Min) + decimal.Parse(X_Max)) / 2).ToString();
                        Y_Avg = ((decimal.Parse(Y_Min) + decimal.Parse(Y_Max)) / 2).ToString();
                        //傳入參數 geo(經緯度，格式longitude + "," + latitude)
                        return Json(new { SUCCESS = true, MSG = "", GEO = X_Avg + "," + Y_Avg, LON = X_Avg, LAT = Y_Avg });
                    }

                }
            }
            catch (Exception ex)
            {
                return Json(new { SUCCESS = false, MSG = "連線失敗，無法取得座標，" + ex.ToString(), GEO = "", LON = "", LAT = "" });
            }
        }

        //座標查詢地籍址
        [HttpGet]
        [Route("GetLandAddress")]
        public ActionResult GetLandAddress([FromQuery] string LandAddress)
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
                        return Json(new { SUCCESS = false, MSG = "查無資料" + responseStr, Land14Code = "", LandAddress = "", LandStatus = "" });
                    }
                    else
                    {
                        return Json(new { SUCCESS = true, MSG = "", Land14Code = Land14Code, LandAddress = _LandAddress, LandStatus = LandStatus });
                    }
                }
            }
            catch (Exception ex)
            {
                return Json(new { SUCCESS = false, MSG = "連線失敗，座標查詢地籍址，" + ex.ToString(), Land14Code = "", LandAddress = "", LandStatus = "" });
            }
        }

        //地籍址查多邊形座標
        [HttpGet]
        [Route("GetLocationRing")]
        public ActionResult GetLocationRing([FromQuery] string SpatialRefZone, [FromQuery] string SpatialRefOutput, [FromQuery] string LandAddress)
        {

            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            //正式主機TOKEN
            string token = _configuration["Ring"];
            //農試所(正式台GIS正式主機)
            String html_webKey = "https://coagis.colife.org.tw/arcgis/rest/services/CadastralMap/SOE/MapServer/exts/CoaRESTSOE/LandAddressToLocation_ring?LandVersion=" +
                "&SpatialRefZone=" + SpatialRefZone + 
                "&SpatialRefOutput=" + SpatialRefOutput + 
                "&CodeVersion=" +
                "&LandAddress=" + LandAddress +
                "&LargeLandNo=" + 
                "&token=" + token +
                "&f=json";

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
                    List<Object> Results = new List<Object>();
                    List<Object> Polygons = new List<Object>();

                    JObject jobject = JObject.Parse(responseStr);
                    string Status = jobject["Status"]?.ToString();

                    if (Status.ToUpper() != "TRUE")
                    {
                        return Json(new { SUCCESS = false, MSG = "查無資料" + responseStr, DESCRIPTION = "", RESULT = new List<Object>()});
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
                                    Polygons.Add(new { lon, lat });
                                }
                            }
                            string Return14SecNo = ReturnResult["Return14SecNo"]?.ToString();
                            string ReturnCenterX = ReturnResult["ReturnCenterX"]?.ToString();
                            string ReturnCenterY = ReturnResult["ReturnCenterY"]?.ToString();
                            string ReturnLandAddress = ReturnResult["ReturnLandAddress"]?.ToString();
                            string ReturnLargeLandNo = ReturnResult["ReturnLargeLandNo"]?.ToString();

                            Results.Add(new { POLYGONS = Polygons, SECNO14 = Return14SecNo, CENTERX = ReturnCenterX, CENTERY = ReturnCenterY, LANDADDRES = ReturnLandAddress, LARGELANDNO = ReturnLargeLandNo });
                        }

                        return Json(new { SUCCESS = true, MSG = "", DESCRIPTION = ReturnDescription, RESULT = Results});
                    }
                }
            }
            catch (Exception ex)
            {
                return Json(new { SUCCESS = false, MSG = "連線失敗，座標查詢多邊形座標，" + ex.ToString(), Land14Code = "", LandAddress = "", LandStatus = "" });
            }
        }
    }
}
