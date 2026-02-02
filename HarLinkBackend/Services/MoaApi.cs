using Microsoft.AspNetCore.Mvc.RazorPages;
using Newtonsoft.Json;
using System.Net;
using System.Text;
using HarLink.Models;

namespace HarLink.Services
{
    /// <summary>
    /// 農業資料開放平台API
    /// </summary>
    public static class MoaApi
    {
        static string api_key = "5Q423GG86522W24CJTJC78BFOCW63X";
        /// <summary>
        /// 疫情新聞-植物疫情 API_PLANT_EPIDEMIC
        /// </summary>        
        public static PlantEpidemicTypeMoaResponseModel GetPlantEpidemicType(string year, string month, int page)
        {
            string responseStr = string.Empty;
            string url = @"https://data.moa.gov.tw/api/v1/PlantEpidemicType/?Year=" + year + "&Month=" + month + "&api_key=" + api_key;
            if (page != 0) {
                url += "&Page=" + page;
            }

            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.Method = "GET";
            using (WebResponse response = request.GetResponse())
            {
                using (StreamReader reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                {
                    responseStr = reader.ReadToEnd();
                }
            }

            PlantEpidemicTypeMoaResponseModel data = JsonConvert.DeserializeObject<PlantEpidemicTypeMoaResponseModel>(responseStr);
            return data;
        }

        /// <summary>
        /// 市場行情-農產品交易行情 API_VEGETABLE_QUOTES API_VEGETABLE_MARKET
        /// </summary>        
        public static AgriProductsTransTypeMoaResponseModel GetAgriProductsTransType(DateTime start, DateTime end, int page)
        {
            string responseStr = string.Empty;
            string Start_time = MoaApi.ConvertDateTimeToDateString(start);
            string End_time = MoaApi.ConvertDateTimeToDateString(end);

            string url = @"https://data.moa.gov.tw/api/v1/AgriProductsTransType/?Start_time=" + Start_time + "&End_time=" + End_time + "&api_key=" + api_key;
            if (page != 0)
            {
                url += "&Page=" + page;
            }

            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.Method = "GET";
            using (WebResponse response = request.GetResponse())
            {
                using (StreamReader reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                {
                    responseStr = reader.ReadToEnd();
                }
            }

            AgriProductsTransTypeMoaResponseModel data = JsonConvert.DeserializeObject<AgriProductsTransTypeMoaResponseModel>(responseStr);
            return data;
        }

        /// <summary>
        /// 全臺縣市鄉鎮對照表-台灣地區氣象測站資料 [API_WEATHER_STATION]
        /// </summary>        
        public static List<TaiwanMeteorologicalStationInformationTypeMoaModel> GetTaiwanMeteorologicalStationInformationType()
        {
            string responseStr = string.Empty;

            string url = @"https://data.moa.gov.tw/api/v1/TaiwanMeteorologicalStationInformationType/";
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.Method = "GET";
            using (WebResponse response = request.GetResponse())
            {
                using (StreamReader reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                {
                    responseStr = reader.ReadToEnd();
                }
            }

            TaiwanMeteorologicalStationInformationTypeMoaResponseModel data = JsonConvert.DeserializeObject<TaiwanMeteorologicalStationInformationTypeMoaResponseModel>(responseStr);
            return data.Data;
        }

        /// <summary>
        /// 鄉鎮市區天氣預報-自動氣象站 [API_WEATHER_DATA]
        /// </summary>        
        public static List<AutoWeatherStationTypeMoaModel> GetAutoWeatherStationType(DateTime start, DateTime end, int page)
        {
            string responseStr = string.Empty;
            string Start_time = start.ToString("yyyy/MM/dd HH:mm");
            string End_time = end.ToString("yyyy/MM/dd HH:mm");

            string url = @"https://data.moa.gov.tw/api/v1/AutoWeatherStationType/?Start_time=" + Start_time + "&End_time=" + End_time + "&api_key=" + api_key;
            if (page != 0)
            {
                url += "&Page=" + page;
            }
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.Method = "GET";
            using (WebResponse response = request.GetResponse())
            {
                using (StreamReader reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                {
                    responseStr = reader.ReadToEnd();
                }
            }

            AutoWeatherStationTypeMoaResponseModel data = JsonConvert.DeserializeObject<AutoWeatherStationTypeMoaResponseModel>(responseStr);
            return data.Data;
        }

        /// <summary>
        /// DateTime 轉化成 字串"YYY.MM.dd"
        /// </summary>        
        private static string ConvertDateTimeToDateString(DateTime date)
        {
            string dateStr = string.Empty;
            dateStr = (date.Year - 1911).ToString().PadRight(3, '0') + date.ToString(".MM.dd");
            return dateStr;
        }
    }
}
