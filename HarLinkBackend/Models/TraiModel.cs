using Newtonsoft.Json;

namespace HarLink.Models
{
    public class TraiStationResponseModel
    {
        [JsonProperty("error-code")]
        public int ErrorCode { get; set; }
        [JsonProperty("data")]
        public List<TraiStationModel> Data { get; set; }
        [JsonProperty("error-message")]
        public string ErrorMessage { get; set; }
        [JsonProperty("response_time")]
        public decimal ResponseTime { get; set; }
    }

    public class TraiStationModel
    {
        public string County { get; set; }
        public string Town { get; set; }
        public string Address { get; set; }
        public string Latitude { get; set; }
        [JsonProperty("station_name")]
        public string StationName { get; set; }
        [JsonProperty("id")]
        public string Id { get; set; }
        public string Longitude { get; set; }
        public string Altitude { get; set; }
    }

    public class TraiMonitorResponseModel
    {
        [JsonProperty("error-code")]
        public int ErrorCode { get; set; }
        [JsonProperty("data")]
        public List<TraiMonitorModel> Data { get; set; }
        [JsonProperty("error-message")]
        public string ErrorMessage { get; set; }
        [JsonProperty("response_time")]
        public decimal ResponseTime { get; set; }
    }

    public class TraiMonitorModel
    {
        [JsonProperty("value")]
        public decimal Value { get; set; }
        [JsonProperty("station")]
        public string Station { get; set; }
        [JsonProperty("obstime")]
        public DateTime Obstime { get; set; }
        [JsonProperty("param")]
        public string Param { get; set; }
    }
}
 