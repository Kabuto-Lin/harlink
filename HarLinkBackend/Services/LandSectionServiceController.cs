using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Data;
using System.Data.Common;
using System.Threading.Tasks;
using System.Net.Http;
using System.Data.SqlClient; // 引入 SqlBulkCopy
using System.Xml.Linq;
using HarLink.Config;
using KSIKernel_Core.Database;
using System;
using static HarLink.Services.LandSectionServiceController;

namespace HarLink.Services
{
    [Route("api/Services")]
    [ApiController]
    public class LandSectionServiceController : ControllerBase
    {


        DBController l_dbc = new DBController("UseDB");
        HttpClient httpClient = new HttpClient();


        // 根據縣市、鄉鎮資料，從API抓取地段資料並批次寫入DB
        [HttpPost("fetch-and-save")]
        public async Task<IActionResult> FetchAndSaveLandSectionsAsync()
        {
            DbConnection conn = l_dbc.NewConnection();

            // DbTransaction trans = conn.BeginTransaction();
            using (var trans = conn.BeginTransaction())
            {
                try
                {
                    // Step 1: 刪除原有資料
                    string deleteStr = "DELETE FROM agasection";  // 修改為小寫表名
                    var deleteCmd = conn.CreateCommand();
                    deleteCmd.Transaction = trans;
                    deleteCmd.CommandText = deleteStr;
                    deleteCmd.ExecuteNonQuery();

                    // Step 2: 從API獲取資料並構建要插入的資料
                    List<Agacity> cities = GetCities(conn);  // 獲取縣市資料
                    List<Agatown> towns = GetTowns(conn);    // 獲取鄉鎮資料

                    DataTable data1 = new DataTable();
                    data1.Columns.Add("cityid1", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("cityid2", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("townid1", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("townid2", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("officestr", typeof(string));  // 保留原API欄位名稱
                    data1.Columns.Add("sectcode", typeof(string));  // 保留原API欄位名稱
                    data1.Columns.Add("sectstr", typeof(string));  // 保留原API欄位名稱
                    data1.Columns.Add("crt_no", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("crt_date", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("crt_ip", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("upd_no", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("upd_date", typeof(string));  // 小寫欄位名稱
                    data1.Columns.Add("upd_ip", typeof(string));  // 小寫欄位名稱

                    // Step 3: 使用 HttpClient 呼叫 API 並處理回應
                    foreach (var city in cities)
                    {
                        // 使用 LINQ 過濾出符合條件的 towns
                        var filteredTowns = towns.Where(town => town.CityId1 == city.CityId1).ToList();

                        foreach (var town in filteredTowns)
                        {
                          
                                var landSections = await GetLandSectionsAsync(city.CityId1, town.TownId1);

                            if (landSections.Any())  // 如果 landSections 中有任何元素
                            {
                                // 不為空，執行相關邏輯
                                string date = DateTime.Now.ToString("yyyy/MM/dd HH:mm:ss");
                                // 獲取客戶端的IP地址 (示例，具體方法視你的應用環境而定)
                                // Step 4: 填充 DataTable
                                foreach (var landSection in landSections)
                                {
                                    DataRow dr = data1.NewRow();
                                    dr["cityid1"] = city.CityId1;  // 小寫欄位名稱
                                    dr["cityid2"] = city.CityId2;  // 小寫欄位名稱
                                    dr["townid1"] = town.TownId1;  // 小寫欄位名稱
                                    dr["townid2"] = town.TownId2;  // 小寫欄位名稱
                                    dr["officestr"] = landSection.OfficeStr;  // 保留原API欄位名稱
                                    dr["sectcode"] = landSection.SectCode;  // 保留原API欄位名稱
                                    dr["sectstr"] = landSection.SectStr;  // 保留原API欄位名稱
                                    dr["crt_no"] = "API";  // 小寫欄位名稱
                                    dr["crt_date"] = date;  // 小寫欄位名稱
                                    dr["crt_ip"] = "::1";  // 小寫欄位名稱
                                    dr["upd_no"] = "API";  // 小寫欄位名稱
                                    dr["upd_date"] = date;  // 小寫欄位名稱
                                    dr["upd_ip"] = "::1";  // 小寫欄位名稱
                                    data1.Rows.Add(dr);
                                }
                            }
                            else
                            {
                                // 為空，執行處理
                            }
                            
                       
                            
                        }
                    }

                    // Step 5: 使用 SqlBulkCopy 批次新增資料
                    using (var objbulk = new SqlBulkCopy((SqlConnection)conn, SqlBulkCopyOptions.Default, trans as SqlTransaction))
                    {
                        objbulk.DestinationTableName = "agasection";  // 小寫表名
                        objbulk.ColumnMappings.Add("cityid1", "cityid1");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("cityid2", "cityid2");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("townid1", "townid1");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("townid2", "townid2");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("officestr", "officestr");  // 保留原API欄位名稱
                        objbulk.ColumnMappings.Add("sectcode", "sectcode");  // 保留原API欄位名稱
                        objbulk.ColumnMappings.Add("sectstr", "sectstr");  // 保留原API欄位名稱
                        objbulk.ColumnMappings.Add("crt_no", "crt_no");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("crt_date", "crt_date");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("crt_ip", "crt_ip");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("upd_no", "upd_no");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("upd_date", "upd_date");  // 小寫欄位名稱
                        objbulk.ColumnMappings.Add("upd_ip", "upd_ip");  // 小寫欄位名稱

                        objbulk.WriteToServer(data1); // 寫入資料
                    }

                    // Step 6: 提交交易
                    trans.Commit();
                    return Ok("資料已成功儲存！");
                }
                catch (Exception e)
                {
                    // 若發生錯誤，回滾交易
                    trans.Rollback();
                    return BadRequest($"請求發生錯誤: {e.Message}");
                }
            }
        }

        // 獲取地段資料
        public async Task<List<LandSection>> GetLandSectionsAsync(string cityCode, string townCode)
        {
            string url = $"https://api.nlsc.gov.tw/other/ListLandSection/{cityCode}/{townCode}";
            var response = await httpClient.GetStringAsync(url);
            if (string.IsNullOrEmpty(response))
            {
                // 處理空響應
                var landSections = new List<LandSection>();
                return landSections;

            }
            else
            {
                var landSections = DeserializeLandSections(response);
                return landSections;

            }

        }

        // 解析XML回應
        private List<LandSection> DeserializeLandSections(string xml)
        {
            var xDoc = XDocument.Parse(xml);
            var sections = xDoc.Descendants("sectItem")
                .Select(x => new LandSection
                {
                    Office = x.Element("office")?.Value,
                    OfficeStr = x.Element("officestr")?.Value,
                    SectCode = x.Element("sectcode")?.Value,
                    SectStr = x.Element("sectstr")?.Value
                }).ToList();

            return sections;
        }

        // 獲取縣市資料
        public List<Agacity> GetCities(DbConnection conn)
        {
            var cities = new List<Agacity>();

            string query = "SELECT cityid1, cityid2, cityname FROM agacity"; // 假設這是 SQL 查詢語句

            if (conn.State != System.Data.ConnectionState.Open)
            {
                conn.Open(); // 開啟連接
            }

            var command = conn.CreateCommand();
            //command.Transaction = trans;
            command.CommandText = query;
            using (var reader = command.ExecuteReader())
            {
                while (reader.Read())
                {
                    cities.Add(new Agacity
                    {
                        CityId1 = reader["cityid1"].ToString(),
                        CityId2 = reader["cityid2"].ToString(),
                        CityName = reader["cityname"].ToString()
                    });
                }
            }

            return cities;
        }

        // 獲取鄉鎮資料
        public List<Agatown> GetTowns(DbConnection conn)
        {
            var towns = new List<Agatown>();

            string query = "SELECT townid1, cityid1, townid2, cityid2, townname FROM agatown"; // 假設這是 SQL 查詢語句

            if (conn.State != System.Data.ConnectionState.Open)
            {
                conn.Open(); // 開啟連接
            }

            var command = conn.CreateCommand();
            //command.Transaction = trans;
            command.CommandText = query;
            using (var reader = command.ExecuteReader())
            {
                while (reader.Read())
                {
                    towns.Add(new Agatown
                    {
                        TownId1 = reader["townid1"].ToString(),
                        CityId1 = reader["cityid1"].ToString(),
                        TownId2 = reader["townid2"].ToString(),
                        CityId2 = reader["cityid2"].ToString(),
                        TownName = reader["townname"].ToString()
                    });
                }
            }

            return towns;
        }

        // 模型：Agacity
        public class Agacity
        {
            public string CityId1 { get; set; }
            public string CityId2 { get; set; }
            public string CityName { get; set; }
        }

        // 模型：Agatown
        public class Agatown
        {
            public string TownId1 { get; set; }
            public string CityId1 { get; set; }
            public string TownId2 { get; set; }
            public string CityId2 { get; set; }
            public string TownName { get; set; }
        }

        // 模型：LandSection
        public class LandSection
        {
            public string Office { get; set; }
            public string OfficeStr { get; set; }  // 保留API欄位名稱
            public string SectCode { get; set; }  // 保留原API欄位名稱
            public string SectStr { get; set; }  // 保留原API欄位名稱
        }
    }
}
