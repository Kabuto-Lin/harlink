namespace HarLink.Models
{
    public class PlantEpidemicTypeMoaResponseModel
    {
        public string RS {  get; set; }
        public List<PlantEpidemicTypeMoaModel> Data { get; set; }
        public bool Next { get; set; }
    }

    public class PlantEpidemicTypeMoaModel
    {
        public string Subject { get; set; }
        public string Body { get; set; }
        public string Prescription { get; set; }
        public string City { get; set; }
        public string PlantName { get; set; }
        public string PubDate { get; set; }
        public string Issue { get; set; }
    }

    public class AgriProductsTransTypeMoaResponseModel
    {
        public string RS { get; set; }
        public List<AgriProductsTransTypeMoaModel> Data { get; set; }
        public bool Next { get; set; }
    }

    public class AgriProductsTransTypeMoaModel
    {
        public string TransDate { get; set; }
        public string CropCode { get; set; }
        public string CropName { get; set; }
        public string MarketCode { get; set; }
        public string MarketName { get; set; }
        public decimal Upper_Price { get; set; }
        public decimal Middle_Price { get; set; }
        public decimal Lower_Price { get; set; }
        public decimal Avg_Price { get; set; }
        public decimal Trans_Quantity { get; set; }
    }

    public class TaiwanMeteorologicalStationInformationTypeMoaResponseModel
    {
        public string RS { get; set; }
        public List<TaiwanMeteorologicalStationInformationTypeMoaModel> Data { get; set; }
        public bool Next { get; set; }
    }

    public class TaiwanMeteorologicalStationInformationTypeMoaModel
    {
        public string Station_name { get; set; }
        public string Station_ID { get; set; }
        public decimal Station_Latitude { get; set; }
        public decimal Station_Longitude { get; set; }
        public string CITY { get; set; }
        public string CITY_SN { get; set; }
        public string TOWN { get; set; }
        public string TOWN_SN { get; set; }
    }

    public class AutoWeatherStationTypeMoaResponseModel
    {
        public string RS { get; set; }
        public List<AutoWeatherStationTypeMoaModel> Data { get; set; }
        public bool Next { get; set; }
    }

    public class AutoWeatherStationTypeMoaModel
    {
        public string Station_name { get; set; }
        public string Station_ID { get; set; }
        public DateTime TIME { get; set; }
        public decimal Station_Latitude { get; set; }
        public decimal Station_Longitude { get; set; }
        public string ELEV { get; set; }
        public string WDIR { get; set; }
        public string WDSD { get; set; }
        public string TEMP { get; set; }
        public string HUMD { get; set; }
        public string PRES { get; set; }
        public string SUN { get; set; }
        public string H_24R { get; set; }
        public string H_FX { get; set; }
        public string H_XD { get; set; }
        public string H_FXT { get; set; }
        public string D_TX { get; set; }
        public string D_TXT { get; set; }
        public string D_TN { get; set; }
        public string D_TNT { get; set; }
        public string CITY { get; set; }
        public string CITY_SN { get; set; }
        public string TOWN { get; set; }
        public string TOWN_SN { get; set; }
    }
}
