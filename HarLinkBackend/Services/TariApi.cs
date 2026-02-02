using Newtonsoft.Json;
using System.Net;
using HarLink.Models;
using static System.Collections.Specialized.BitVector32;

namespace HarLink.Services
{
    /// <summary>
    /// 農業氣象資料介接API
    /// </summary>
    public static class TariApi
    {
        private static readonly string account = "tagrplatform";

        /// <summary>
        /// 測站站台介接
        /// </summary>        
        public static List<TraiStationModel> GetStations(string[]? stations)
        {
            string responseStr = string.Empty;
            string url = @"https://disaster.tari.gov.tw/API/TAGRkey/getkey/?account=" + TariApi.account + "&password=" + TariApi.account;
            CookieContainer cookieContainer = new CookieContainer();
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.Method = "GET";
            request.CookieContainer = cookieContainer;
            using (HttpWebResponse response = (HttpWebResponse)request.GetResponse())
            {

            }

            string paramStr = string.Empty;
            if (stations != null)
            {
                foreach (string station in stations)
                {
                    if (string.IsNullOrEmpty(paramStr))
                    {
                        paramStr = station;
                    }
                    else
                    {
                        paramStr = paramStr + "," + station;
                    }
                }
            }

            if (!string.IsNullOrEmpty(paramStr))
            {
                paramStr = "?station=" + paramStr;
            }

            string apiUrl = @"https://disaster.tari.gov.tw/API/Station/get_station_list/" + paramStr;
            HttpWebRequest apiRequest = (HttpWebRequest)WebRequest.Create(apiUrl);
            apiRequest.Method = "GET";
            apiRequest.CookieContainer = cookieContainer;
            using (HttpWebResponse apiResponse = (HttpWebResponse)apiRequest.GetResponse())
            {
                using (var reader = new StreamReader(apiResponse.GetResponseStream()))
                {
                    responseStr = reader.ReadToEnd();
                }
            }

            TraiStationResponseModel data = JsonConvert.DeserializeObject<TraiStationResponseModel>(responseStr);
            return data.Data;
        }

        /// <summary>
        /// 測站觀測資料介接
        /// </summary>        
        public static List<TraiMonitorModel> GetMonitors(string[] stations, string startTime, string endTime, string mimeType, string dataScale, string timeScale)
        {
            string responseStr = string.Empty;
            string url = @"https://disaster.tari.gov.tw/API/TAGRkey/getkey/?account=" + TariApi.account + "&password=" + TariApi.account;
            CookieContainer cookieContainer = new CookieContainer();
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.Method = "GET";
            request.CookieContainer = cookieContainer;
            using (HttpWebResponse response = (HttpWebResponse)request.GetResponse())
            {

            }

            string paramStr = string.Empty;
            foreach (string station in stations)
            {
                if (string.IsNullOrEmpty(paramStr))
                {
                    paramStr = station;
                }
                else
                {
                    paramStr = paramStr + "," + station;
                }
            }

            if (!string.IsNullOrEmpty(paramStr))
            {
                paramStr = "?station=" + paramStr;
            }

            paramStr = paramStr + "&param=tx,rh,ws,wd,wsmax,wdmax,wsgust,wdgust,precp,precphour,sunshine,globlrad";

            


            if (!string.IsNullOrEmpty(startTime))
            {
                paramStr = paramStr + "&start_time=" + startTime;
            }

            if (!string.IsNullOrEmpty(endTime))
            {
                paramStr = paramStr + "&end_time=" + endTime;
            }

            if (!string.IsNullOrEmpty(mimeType))
            {
                paramStr = paramStr + "&mime_type=" + mimeType;
            }

            if (!string.IsNullOrEmpty(dataScale))
            {
                paramStr = paramStr + "&data_scale=" + dataScale;
            }

            if (!string.IsNullOrEmpty(timeScale))
            {
                paramStr = paramStr + "&time_scale=" + timeScale;
            }

            //?station=B2E89&param=precp,tx&start_time=2017-11-01-23&end_time=2017-11-02-00&data_scale=cwb&time_scale=hour
            string apiUrl = @"https://disaster.tari.gov.tw/API/Station/get_monitor_data/" + paramStr;
            HttpWebRequest apiRequest = (HttpWebRequest)WebRequest.Create(apiUrl);
            apiRequest.Method = "GET";
            apiRequest.CookieContainer = cookieContainer;
            using (HttpWebResponse apiResponse = (HttpWebResponse)apiRequest.GetResponse())
            {
                using (var reader = new StreamReader(apiResponse.GetResponseStream()))
                {
                    responseStr = reader.ReadToEnd();
                }
            }

            TraiMonitorResponseModel data = JsonConvert.DeserializeObject<TraiMonitorResponseModel>(responseStr);
            return data.Data;
        }

    }
}
