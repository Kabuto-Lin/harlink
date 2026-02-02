using Newtonsoft.Json;
using System.Net;
using System.Text;
using HarLink.Models;

namespace HarLink.Services
{
    public class CwaApi
    {
        public static dynamic GetData(string api_name)
        {
            string responseStr = string.Empty;
            string url = @"https://opendata.cwa.gov.tw/api/v1/rest/datastore/" + api_name + "?Authorization=CWB-5D609D26-DB63-462F-81BA-BEB8F3F7B2DA&elementName=T,RH,PoP6h,WS,WD";
            HttpWebRequest request = (HttpWebRequest)WebRequest.Create(url);
            request.Method = "GET";
            using (WebResponse response = request.GetResponse())
            {
                using (StreamReader reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
                {
                    responseStr = reader.ReadToEnd();
                }
            }
            dynamic data = JsonConvert.DeserializeObject(responseStr);

            return data;
        }
    }
}
