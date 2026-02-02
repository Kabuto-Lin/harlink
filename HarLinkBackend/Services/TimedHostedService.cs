using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Globalization;
using Newtonsoft.Json;
using Service1_tx;
using KSIKernel_Core.Database;
using Microsoft.ReportingServices.ReportProcessing.ReportObjectModel;
using System.Collections;
using System.Data;
using HarLink.Models;
using Microsoft.AspNetCore.Mvc;
using Hangfire.MemoryStorage.Database;

namespace HarLink.Services
{
    public class TimedHostedService : IHostedService, IDisposable
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<TimedHostedService> _logger;
        private Timer _aimsInsectTimer;
        private Timer _aimsFarmTimer;
        private Timer _aimsUseRangeTimer;
        private Timer _aimsLicenceTimer;
        private Timer _moaPlantEpidemicTypeTimer;
        private Timer _moaAgriProductsTransTypeTimer;
        private Timer _cwaWeatherTimer;
        private Timer _traiStationsTimer;
        private Timer _traiMonitorsTimer;

        public TimedHostedService(
            IServiceProvider serviceProvider,
            ILogger<TimedHostedService> logger)
        {
            _logger = logger;
            _serviceProvider = serviceProvider;
        }

        public Task StartAsync(CancellationToken cancellationToken)
        {
            _logger.LogInformation("自動排程開始");

            DateTime date = DateTime.Now;

            _aimsInsectTimer = new Timer(DoAimsInsectWork, null, TimeSpan.Zero, TimeSpan.FromHours(1));
            _aimsFarmTimer = new Timer(DoAimsFarmWork, null, TimeSpan.Zero, TimeSpan.FromHours(1));
            _aimsUseRangeTimer = new Timer(DoAimsUseRangeWork, null, TimeSpan.Zero, TimeSpan.FromHours(1));
            _aimsLicenceTimer = new Timer(DoAimsLicenceWork, null, TimeSpan.Zero, TimeSpan.FromHours(1));
            _moaPlantEpidemicTypeTimer = new Timer(DoMoaPlantEpidemicTypeWork, null, TimeSpan.Zero, TimeSpan.FromHours(1));
            _moaAgriProductsTransTypeTimer = new Timer(DoMoaAgriProductsTransTypeWork, null, TimeSpan.Zero, TimeSpan.FromHours(1)); 
            _cwaWeatherTimer = new Timer(DoCwaWeatherWork, null, TimeSpan.Zero, TimeSpan.FromHours(1));
            _traiStationsTimer = new Timer(DoTraiStationsWork, null, TimeSpan.Zero, TimeSpan.FromHours(1));
            _traiMonitorsTimer = new Timer(DoTraiMonitorsWork, null, TimeSpan.Zero, TimeSpan.FromHours(1));

            return Task.CompletedTask;
        }

        public Task StopAsync(CancellationToken cancellationToken)
        {
            _logger.LogInformation("Timed Hosted Service is stopping.");

            _aimsInsectTimer.Change(Timeout.Infinite, 0);
            _aimsFarmTimer.Change(Timeout.Infinite, 0);
            _aimsUseRangeTimer.Change(Timeout.Infinite, 0);
            _aimsLicenceTimer.Change(Timeout.Infinite, 0);
            _moaPlantEpidemicTypeTimer.Change(Timeout.Infinite, 0);
            _moaAgriProductsTransTypeTimer.Change(Timeout.Infinite, 0);
            _cwaWeatherTimer.Change(Timeout.Infinite, 0);
            _traiStationsTimer.Change(Timeout.Infinite, 0);
            _traiMonitorsTimer.Change(Timeout.Infinite, 0);

            return Task.CompletedTask;
        }

        public void Dispose()
        {
            _aimsInsectTimer.Dispose();
            _aimsFarmTimer.Dispose();
            _aimsUseRangeTimer.Dispose();
            _aimsLicenceTimer.Dispose();
            _moaPlantEpidemicTypeTimer.Dispose();
            _moaAgriProductsTransTypeTimer.Dispose();
            _cwaWeatherTimer.Dispose();
            _traiStationsTimer.Dispose();
            _traiMonitorsTimer.Dispose();
        }

        /// <summary>
        /// 取得初始延遲時間
        /// </summary>
        /// <param name="hour"></param>
        /// <param name="minute"></param>
        /// <param name="second"></param>
        /// <returns></returns>
        private TimeSpan GetInitialDelay(int hour, int minute, int second)
        {
            DateTime now = DateTime.Now;
            DateTime scheduledTime = new DateTime(now.Year, now.Month, now.Day, hour, minute, second);
            // 如果現在時間已經過了設定時間，則排程為明天
            if (now > scheduledTime)
            {
                scheduledTime = scheduledTime.AddDays(1);
            }
            // 計算初始延遲時間
            TimeSpan initialDelay = scheduledTime - now;

            return initialDelay;
        }

        /// <summary>
        /// 取得初始延遲時間
        /// </summary>
        /// <param name="hour"></param>
        /// <param name="minute"></param>
        /// <param name="second"></param>
        /// <returns></returns>
        private TimeSpan GetInitialDelay(int second)
        {
            DateTime now = DateTime.Now;
            DateTime scheduledTime = new DateTime(now.Year, now.Month, now.Day, now.Hour, now.Minute, second);
            // 如果現在時間已經過了設定時間，則排程為10分鐘後
            if (now > scheduledTime)
            {
                int mins = 10 - (now.Minute % 10);
                scheduledTime = scheduledTime.AddMinutes(10 + mins);
            }
            // 計算初始延遲時間
            TimeSpan initialDelay = scheduledTime - now;

            return initialDelay;
        }

        /// <summary>
        /// 防檢局農藥-病蟲害資料
        /// </summary>
        private async void DoAimsInsectWork(object state)
        {
            try
            {
                _logger.LogInformation("執行【防檢局農藥-病蟲害資料】");
                int TimpStamp = Convert.ToInt32((DateTime.Now.AddHours(-8) - new DateTime(1970, 1, 1, 0, 0, 0)).TotalSeconds);
                TaiwanCalendar taiwanCalendar = new TaiwanCalendar();

                string StartDate = string.Format("{0}{1}{2}",
                    taiwanCalendar.GetYear(DateTime.Now.AddYears(-10)),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Month),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Day));

                string EndDate = string.Format("{0}{1}{2}",
                    taiwanCalendar.GetYear(DateTime.Now.AddYears(0)),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Month),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Day));

                string key = StartDate + EndDate + "tari" + TimpStamp.ToString() + "hyweb";
                string LoginID = "tari";
                byte[] b = Encoding.Default.GetBytes(key);
                b = new MD5CryptoServiceProvider().ComputeHash(b);
                string s_key = "";
                for (int i = 0; i < b.Length; i++)
                {
                    s_key += b[i].ToString("x").PadLeft(2, '0');
                }

                ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
                ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
                Service1_txSoapClient aimsService = new Service1_txSoapClient(Service1_txSoapClient.EndpointConfiguration.Service1_txSoap);
                GetInsectIDResponse insects = aimsService.GetInsectIDAsync(StartDate, EndDate, LoginID, TimpStamp, s_key).GetAwaiter().GetResult();

                string jsonStr = insects.Body.GetInsectIDResult;

                if (jsonStr != "")
                {
                    var datas = JsonConvert.DeserializeObject<List<API_INSECT_ID_NEWModel>>(jsonStr.Replace("(", "").Replace(")", "").Replace("'\'", ""));
                    foreach (var data in datas)
                    {
                        DBController l_dbc = new DBController();
                        Hashtable l_ht = new Hashtable();

                        l_ht.Clear();
                        l_ht.Add("@ai_tab401", new StructureSQLParameter(data.TAB401, SqlDbType.NVarChar));
                        l_ht.Add("@ai_tab4011", new StructureSQLParameter(data.TAB401_1, SqlDbType.NVarChar));
                        l_ht.Add("@ai_tab402", new StructureSQLParameter(data.TAB402, SqlDbType.NVarChar));
                        l_ht.Add("@ai_tab403", new StructureSQLParameter(data.TAB403, SqlDbType.NVarChar));
                        l_ht.Add("@ai_tab404", new StructureSQLParameter(data.TAB404, SqlDbType.NVarChar));
                        l_ht.Add("@ai_tab405", new StructureSQLParameter(data.TAB405, SqlDbType.NVarChar));
                        l_ht.Add("@ai_tab406", new StructureSQLParameter(data.TAB406, SqlDbType.NVarChar));
                        l_ht.Add("@ai_tab407", new StructureSQLParameter(data.TAB407, SqlDbType.NVarChar));
                        l_ht.Add("@ai_tab408", new StructureSQLParameter(data.TAB408, SqlDbType.NVarChar));
                        try
                        {
                            string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkaphiainsect
                                    WHERE ai_tab401 = @ai_tab401
                                        AND ai_tab4011 = @ai_tab4011
                                        AND ai_tab402 = @ai_tab402
                                        AND ai_tab403 = @ai_tab403 ";

                            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                            if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                            {
                                string sql = @" 
                                 UPDATE agkaphiainsect
                                    SET 
                                        ai_tab404 = @ai_tab404,
                                        ai_tab405 = @ai_tab405,
                                        ai_tab406 = @ai_tab406,
                                        ai_tab407 = @ai_tab407,
                                        ai_tab408 = @ai_tab408,
                                        upd_no = @upd_no,
                                        upd_date = @upd_date,
                                        upd_ip = @upd_ip
                                    WHERE 
                                        ai_tab401 = @ai_tab401
                                        AND ai_tab4011 = @ai_tab4011
                                        AND ai_tab402 = @ai_tab402
                                        AND ai_tab403 = @ai_tab403
                                ";
                                l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                            }
                            else
                            {
                                string sql = @" 
                                INSERT INTO agkaphiainsect
                                       ([ai_tab401]
                                       ,[ai_tab4011]
                                       ,[ai_tab402]
                                       ,[ai_tab403]
                                       ,[ai_tab404]
                                       ,[ai_tab405]
                                       ,[ai_tab406]
                                       ,[ai_tab407]
                                       ,[ai_tab408]
                                       ,[crt_no]
                                       ,[crt_date]
                                       ,[crt_ip])
                                 VALUES
                                       (@ai_tab401
                                       ,@ai_tab4011
                                       ,@ai_tab402
                                       ,@ai_tab403
                                       ,@ai_tab404
                                       ,@ai_tab405
                                       ,@ai_tab406
                                       ,@ai_tab407
                                       ,@ai_tab408
                                       ,@crt_no
                                       ,@crt_date
                                       ,@crt_ip)
                                ";
                                l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                            }
                        }
                        catch (Exception ex)
                        {
                            _logger.LogInformation("執行【防檢局農藥-病蟲害資料】失敗：" + ex.Message);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogInformation("執行【防檢局農藥-病蟲害資料】失敗：" + ex.Message);
            }
        }

        /// <summary>
        /// 防檢局農藥-作物資料
        /// </summary>
        private async void DoAimsFarmWork(object state)
        {
            try
            {
                _logger.LogInformation("執行【防檢局農藥-作物資料】");
                int TimpStamp = Convert.ToInt32((DateTime.Now.AddHours(-8) - new DateTime(1970, 1, 1, 0, 0, 0)).TotalSeconds);
                TaiwanCalendar taiwanCalendar = new TaiwanCalendar();

                string StartDate = string.Format("{0}{1}{2}",
                    taiwanCalendar.GetYear(DateTime.Now.AddYears(-10)),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Month),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Day));

                string EndDate = string.Format("{0}{1}{2}",
                    taiwanCalendar.GetYear(DateTime.Now.AddYears(0)),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Month),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Day));

                string key = StartDate + EndDate + "tari" + TimpStamp.ToString() + "hyweb";
                string LoginID = "tari";
                byte[] b = Encoding.Default.GetBytes(key);
                b = new MD5CryptoServiceProvider().ComputeHash(b);
                string s_key = "";
                for (int i = 0; i < b.Length; i++)
                {
                    s_key += b[i].ToString("x").PadLeft(2, '0');
                }

                ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
                ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
                Service1_txSoapClient aimsService = new Service1_txSoapClient(Service1_txSoapClient.EndpointConfiguration.Service1_txSoap);
                GetFarmIDResponse farms = aimsService.GetFarmIDAsync(StartDate, EndDate, LoginID, TimpStamp, s_key).GetAwaiter().GetResult();

                string jsonStr = farms.Body.GetFarmIDResult;

                if (jsonStr != "")
                {
                    var datas = JsonConvert.DeserializeObject<List<API_FARM_ID_NEWModel>>(jsonStr.Replace("(", "").Replace(")", "").Replace("'\'", ""));
                    foreach (var data in datas)
                    {
                        try
                        {
                            DBController l_dbc = new DBController();
                            Hashtable l_ht = new Hashtable();

                            l_ht.Clear();
                            l_ht.Add("@af_tab301", new StructureSQLParameter(data.TAB301, SqlDbType.NVarChar));
                            l_ht.Add("@af_tab3011", new StructureSQLParameter(data.TAB301_1, SqlDbType.NVarChar));
                            l_ht.Add("@af_tab302", new StructureSQLParameter(data.TAB302, SqlDbType.NVarChar));
                            l_ht.Add("@af_tab303", new StructureSQLParameter(data.TAB303, SqlDbType.NVarChar));
                            l_ht.Add("@af_tab304", new StructureSQLParameter(data.TAB304, SqlDbType.NVarChar));
                            l_ht.Add("@af_tabtab305", new StructureSQLParameter(data.TAB305, SqlDbType.NVarChar));
                            string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkaphiafarm
                                    WHERE
                                        af_tab301 = @af_tab301
                                        AND af_tab3011 = @af_tab3011
                                        AND af_tab302 = @af_tab302
                                        AND af_tab303 = @af_tab303";

                            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                            if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                            {
                                string sql = @" 
                                 UPDATE agkaphiafarm
                                    SET 
                                        af_tab304 = @af_tab304,
                                        af_tabtab305 = @af_tabtab305,
                                        upd_no = @upd_no,
                                        upd_date = @upd_date,
                                        upd_ip = @upd_ip
                                    WHERE 
                                        af_tab301 = @af_tab301
                                        AND af_tab3011 = @af_tab3011
                                        AND af_tab302 = @af_tab302
                                        AND af_tab303 = @af_tab303
                                ";
                                l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                            }
                            else
                            {
                                string sql = @" 
                                    INSERT INTO agkaphiafarm
                                           ([af_tab301]
                                           ,[af_tab3011]
                                           ,[af_tab302]
                                           ,[af_tab303]
                                           ,[af_tab304]
                                           ,[af_tabtab305]
                                           ,[crt_no]
                                           ,[crt_date]
                                           ,[crt_ip])
                                     VALUES
                                           (@af_tab301
                                           ,@af_tab3011
                                           ,@af_tab302
                                           ,@af_tab303
                                           ,@af_tab304
                                           ,@af_tabtab305
                                           ,@crt_no
                                           ,@crt_date
                                           ,@crt_ip)
                                ";
                                l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                            }
                        }
                        catch (Exception ex)
                        {
                            _logger.LogInformation("執行【防檢局農藥-作物資料】失敗：" + ex.Message);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogInformation("執行【防檢局農藥-作物資料】失敗：" + ex.Message);
            }
        }

        /// <summary>
        /// 防檢局農藥-使用範圍
        /// </summary>
        private async void DoAimsUseRangeWork(object state)
        {
            try
            {
                _logger.LogInformation("執行【防檢局農藥-使用範圍】");
                int TimpStamp = Convert.ToInt32((DateTime.Now.AddHours(-8) - new DateTime(1970, 1, 1, 0, 0, 0)).TotalSeconds);
                TaiwanCalendar taiwanCalendar = new TaiwanCalendar();

                string StartDate = string.Format("{0}{1}{2}",
                    taiwanCalendar.GetYear(DateTime.Now.AddYears(-10)),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Month),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Day));

                string EndDate = string.Format("{0}{1}{2}",
                    taiwanCalendar.GetYear(DateTime.Now.AddYears(0)),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Month),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Day));

                string key = StartDate + EndDate + "tari" + TimpStamp.ToString() + "hyweb";
                string LoginID = "tari";
                byte[] b = Encoding.Default.GetBytes(key);
                b = new MD5CryptoServiceProvider().ComputeHash(b);
                string s_key = "";
                for (int i = 0; i < b.Length; i++)
                {
                    s_key += b[i].ToString("x").PadLeft(2, '0');
                }

                ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
                ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
                Service1_txSoapClient aimsService = new Service1_txSoapClient(Service1_txSoapClient.EndpointConfiguration.Service1_txSoap);
                GetUseRangeResponse useRanges = aimsService.GetUseRangeAsync(StartDate, EndDate, LoginID, TimpStamp, s_key).GetAwaiter().GetResult();

                string jsonStr = useRanges.Body.GetUseRangeResult;

                if (jsonStr != "")
                {
                    var datas = JsonConvert.DeserializeObject<List<API_USE_RANGE_NEWModel>>(jsonStr.Replace("(", "").Replace(")", "").Replace("'\'", ""));
                    foreach (var data in datas)
                    {
                        try
                        {
                            DBController l_dbc = new DBController();
                            Hashtable l_ht = new Hashtable();

                            l_ht.Clear();
                            l_ht.Add("@ar_sn", new StructureSQLParameter(data.SN, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab201", new StructureSQLParameter(data.TAB201, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab202", new StructureSQLParameter(data.TAB202, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab203", new StructureSQLParameter(data.TAB203, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab204", new StructureSQLParameter(data.TAB204, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab205", new StructureSQLParameter(data.TAB205, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab206", new StructureSQLParameter(data.TAB206, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab207", new StructureSQLParameter(data.TAB207, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab208", new StructureSQLParameter(data.TAB208, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab209", new StructureSQLParameter(data.TAB209, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab210", new StructureSQLParameter(data.TAB210, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab211", new StructureSQLParameter(data.TAB211, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab212", new StructureSQLParameter(data.TAB212, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab213", new StructureSQLParameter(data.TAB213, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab214", new StructureSQLParameter(data.TAB214, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab215", new StructureSQLParameter(data.TAB215, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab216", new StructureSQLParameter(data.TAB216, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab217", new StructureSQLParameter(data.TAB217, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab218", new StructureSQLParameter(data.TAB218, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab219", new StructureSQLParameter(data.TAB219, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab220", new StructureSQLParameter(data.TAB220, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab221", new StructureSQLParameter(data.TAB221, SqlDbType.NVarChar));
                            l_ht.Add("@ar_tab222", new StructureSQLParameter(data.TAB222, SqlDbType.NVarChar));
                            string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkaphiarange
                                    WHERE
                                        ar_sn = @ar_sn";

                            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                            if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                            {
                                string sql = @" 
                                 UPDATE agkaphiarange
                                    SET 
                                        [ar_tab201] = @ar_tab201
                                        ,[ar_tab202] = @ar_tab202
                                        ,[ar_tab203] = @ar_tab203
                                        ,[ar_tab204] = @ar_tab204
                                        ,[ar_tab205] = @ar_tab205
                                        ,[ar_tab206] = @ar_tab206
                                        ,[ar_tab207] = @ar_tab207
                                        ,[ar_tab208] = @ar_tab208
                                        ,[ar_tab209] = @ar_tab209
                                        ,[ar_tab210] = @ar_tab210
                                        ,[ar_tab211] = @ar_tab211
                                        ,[ar_tab212] = @ar_tab212
                                        ,[ar_tab213] = @ar_tab213
                                        ,[ar_tab214] = @ar_tab214
                                        ,[ar_tab215] = @ar_tab215
                                        ,[ar_tab216] = @ar_tab216
                                        ,[ar_tab217] = @ar_tab217
                                        ,[ar_tab218] = @ar_tab218
                                        ,[ar_tab219] = @ar_tab219
                                        ,[ar_tab220] = @ar_tab220
                                        ,[ar_tab221] = @ar_tab221
                                        ,[ar_tab222] = @ar_tab222
                                        ,upd_no = @upd_no
                                        ,upd_date = @upd_date
                                        ,upd_ip = @upd_ip
                                    WHERE
                                        ar_sn = @ar_sn
                                ";
                                l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                            }
                            else
                            {
                                string sql = @" 
                                INSERT INTO agkaphiarange
                                       ([ar_sn]
                                        ,[ar_tab201]
                                        ,[ar_tab202]
                                        ,[ar_tab203]
                                        ,[ar_tab204]
                                        ,[ar_tab205]
                                        ,[ar_tab206]
                                        ,[ar_tab207]
                                        ,[ar_tab208]
                                        ,[ar_tab209]
                                        ,[ar_tab210]
                                        ,[ar_tab211]
                                        ,[ar_tab212]
                                        ,[ar_tab213]
                                        ,[ar_tab214]
                                        ,[ar_tab215]
                                        ,[ar_tab216]
                                        ,[ar_tab217]
                                        ,[ar_tab218]
                                        ,[ar_tab219]
                                        ,[ar_tab220]
                                        ,[ar_tab221]
                                        ,[ar_tab222]
                                        ,[crt_no]
                                        ,[crt_date]
                                        ,[crt_ip])
                                 VALUES
                                       (@ar_sn
                                        ,@ar_tab201
                                        ,@ar_tab202
                                        ,@ar_tab203
                                        ,@ar_tab204
                                        ,@ar_tab205
                                        ,@ar_tab206
                                        ,@ar_tab207
                                        ,@ar_tab208
                                        ,@ar_tab209
                                        ,@ar_tab210
                                        ,@ar_tab211
                                        ,@ar_tab212
                                        ,@ar_tab213
                                        ,@ar_tab214
                                        ,@ar_tab215
                                        ,@ar_tab216
                                        ,@ar_tab217
                                        ,@ar_tab218
                                        ,@ar_tab219
                                        ,@ar_tab220
                                        ,@ar_tab221
                                        ,@ar_tab222
                                        ,@crt_no
                                        ,@crt_date
                                        ,@crt_ip)
                                ";
                                l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                            }
                        }
                        catch (Exception ex)
                        {
                            _logger.LogInformation("執行【防檢局農藥-使用範圍】失敗：" + ex.Message);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogInformation("執行【防檢局農藥-使用範圍】失敗：" + ex.Message);
            }
        }

        /// <summary>
        /// 防檢局農藥-農藥商品資料
        /// </summary>
        private async void DoAimsLicenceWork(object state)
        {
            try
            {
                _logger.LogInformation("執行【防檢局農藥-農藥商品資料】");
                int TimpStamp = Convert.ToInt32((DateTime.Now.AddHours(-8) - new DateTime(1970, 1, 1, 0, 0, 0)).TotalSeconds);
                TaiwanCalendar taiwanCalendar = new TaiwanCalendar();

                string StartDate = string.Format("{0}{1}{2}",
                    taiwanCalendar.GetYear(DateTime.Now.AddYears(-10)),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Month),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Day));

                string EndDate = string.Format("{0}{1}{2}",
                    taiwanCalendar.GetYear(DateTime.Now.AddYears(0)),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Month),
                    String.Format("{0:00}", DateTime.Now.AddYears(0).Day));

                string key = StartDate + EndDate + "tari" + TimpStamp.ToString() + "hyweb";
                string LoginID = "tari";
                byte[] b = Encoding.Default.GetBytes(key);
                b = new MD5CryptoServiceProvider().ComputeHash(b);
                string s_key = "";
                for (int i = 0; i < b.Length; i++)
                {
                    s_key += b[i].ToString("x").PadLeft(2, '0');
                }

                ServicePointManager.ServerCertificateValidationCallback = delegate { return true; };
                ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
                Service1_txSoapClient aimsService = new Service1_txSoapClient(Service1_txSoapClient.EndpointConfiguration.Service1_txSoap);
                GetLicenceResponse licences = aimsService.GetLicenceAsync(StartDate, EndDate, LoginID, TimpStamp, s_key).GetAwaiter().GetResult();
                
                string jsonStr = licences.Body.GetLicenceResult;

                if (jsonStr != "")
                {
                    var datas = JsonConvert.DeserializeObject<List<API_LICENCE_NEWModel>>(jsonStr.Replace("(", "").Replace(")", "").Replace("'\'", ""));
                    foreach (var data in datas)
                    {
                        try
                        {
                            DBController l_dbc = new DBController();
                            Hashtable l_ht = new Hashtable();

                            l_ht.Clear();
                            l_ht.Add("@al_tab101", new StructureSQLParameter(data.TAB101, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab102", new StructureSQLParameter(data.TAB102, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab103", new StructureSQLParameter(data.TAB103, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab104", new StructureSQLParameter(data.TAB104, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab105", new StructureSQLParameter(data.TAB105, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab106", new StructureSQLParameter(data.TAB106, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab107", new StructureSQLParameter(data.TAB107, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab108", new StructureSQLParameter(data.TAB108, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab109", new StructureSQLParameter(data.TAB109, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab110", new StructureSQLParameter(data.TAB110, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab111", new StructureSQLParameter(data.TAB111, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab112", new StructureSQLParameter(data.TAB112, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab113", new StructureSQLParameter(data.TAB113, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab114", new StructureSQLParameter(data.TAB114, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab115", new StructureSQLParameter(data.TAB115, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab116", new StructureSQLParameter(data.TAB116, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab117", new StructureSQLParameter(data.TAB117, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab118", new StructureSQLParameter(data.TAB118, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab119", new StructureSQLParameter(data.TAB119, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab120", new StructureSQLParameter(data.TAB120, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab121", new StructureSQLParameter(data.TAB121, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab122", new StructureSQLParameter(data.TAB122, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab123", new StructureSQLParameter(data.TAB123, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab124", new StructureSQLParameter(data.TAB124, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab125", new StructureSQLParameter(data.TAB125, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab126", new StructureSQLParameter(data.TAB126, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab127", new StructureSQLParameter(data.TAB127, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab128", new StructureSQLParameter(data.TAB128, SqlDbType.NVarChar));
                            l_ht.Add("@al_tab129", new StructureSQLParameter(data.TAB129, SqlDbType.NVarChar));
                            string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkaphialicence
                                    WHERE
                                        al_tab121 = @al_tab121";

                            DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                            if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                            {
                                string sql = @" 
                                 UPDATE agkaphialicence
                                    SET 
                                        al_tab101 = @al_tab101,
                                        al_tab102 = @al_tab102,
                                        al_tab103 = @al_tab103,
                                        al_tab104 = @al_tab104,
                                        al_tab105 = @al_tab105,
                                        al_tab106 = @al_tab106,
                                        al_tab107 = @al_tab107,
                                        al_tab108 = @al_tab108,
                                        al_tab109 = @al_tab109,
                                        al_tab110 = @al_tab110,
                                        al_tab111 = @al_tab111,
                                        al_tab112 = @al_tab112,
                                        al_tab113 = @al_tab113,
                                        al_tab114 = @al_tab114,
                                        al_tab115 = @al_tab115,
                                        al_tab116 = @al_tab116,
                                        al_tab117 = @al_tab117,
                                        al_tab118 = @al_tab118,
                                        al_tab119 = @al_tab119,
                                        al_tab120 = @al_tab120,
                                        al_tab122 = @al_tab122,
                                        al_tab123 = @al_tab123,
                                        al_tab124 = @al_tab124,
                                        al_tab125 = @al_tab125,
                                        al_tab126 = @al_tab126,
                                        al_tab127 = @al_tab127,
                                        upd_no = @upd_no,
                                        upd_date = @upd_date,
                                        upd_ip = @upd_ip
                                    WHERE
                                        al_tab121 = @al_tab121
                                ";
                                l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                            }
                            else
                            {
                                string sql = @" 
                                INSERT INTO agkaphialicence
                                       ([al_tab101]
                                        ,[al_tab102]
                                        ,[al_tab103]
                                        ,[al_tab104]
                                        ,[al_tab105]
                                        ,[al_tab106]
                                        ,[al_tab107]
                                        ,[al_tab108]
                                        ,[al_tab109]
                                        ,[al_tab110]
                                        ,[al_tab111]
                                        ,[al_tab112]
                                        ,[al_tab113]
                                        ,[al_tab114]
                                        ,[al_tab115]
                                        ,[al_tab116]
                                        ,[al_tab117]
                                        ,[al_tab118]
                                        ,[al_tab119]
                                        ,[al_tab120]
                                        ,[al_tab121]
                                        ,[al_tab122]
                                        ,[al_tab123]
                                        ,[al_tab124]
                                        ,[al_tab125]
                                        ,[al_tab126]
                                        ,[al_tab127]
                                        ,[al_tab128]
                                        ,[al_tab129]
                                        ,[crt_no]
                                        ,[crt_date]
                                        ,[crt_ip])
                                 VALUES
                                       (@al_tab101
                                        ,@al_tab102
                                        ,@al_tab103
                                        ,@al_tab104
                                        ,@al_tab105
                                        ,@al_tab106
                                        ,@al_tab107
                                        ,@al_tab108
                                        ,@al_tab109
                                        ,@al_tab110
                                        ,@al_tab111
                                        ,@al_tab112
                                        ,@al_tab113
                                        ,@al_tab114
                                        ,@al_tab115
                                        ,@al_tab116
                                        ,@al_tab117
                                        ,@al_tab118
                                        ,@al_tab119
                                        ,@al_tab120
                                        ,@al_tab121
                                        ,@al_tab122
                                        ,@al_tab123
                                        ,@al_tab124
                                        ,@al_tab125
                                        ,@al_tab126
                                        ,@al_tab127
                                        ,@al_tab128
                                        ,@al_tab129
                                        ,@crt_no
                                        ,@crt_date
                                        ,@crt_ip)
                                ";
                                l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                            }
                        }
                        catch (Exception ex)
                        {
                            _logger.LogInformation("執行【防檢局農藥-農藥商品資料】失敗：" + ex.Message);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogInformation("執行【防檢局農藥-農藥商品資料】失敗：" + ex.Message);
            }
        }

        /// <summary>
        /// 農業資料開放平台API-疫情新聞
        /// </summary>
        private async void DoMoaPlantEpidemicTypeWork(object state)
        {
            _logger.LogInformation("執行【農業資料開放平台API-疫情新聞】");
            DateTime date = DateTime.Now.Date;
            int page = 0;
            while (true)
            {
                PlantEpidemicTypeMoaResponseModel response = MoaApi.GetPlantEpidemicType(date.Year.ToString(), (date.AddDays(-1).Month).ToString(), page);
                page++;
                foreach (PlantEpidemicTypeMoaModel data in response.Data)
                {
                    try
                    {
                        DBController l_dbc = new DBController();
                        Hashtable l_ht = new Hashtable();

                        l_ht.Clear();
                        l_ht.Add("@ce_subject", new StructureSQLParameter(data.Subject, SqlDbType.NVarChar));
                        l_ht.Add("@ce_pubdate", new StructureSQLParameter(data.PubDate, SqlDbType.NVarChar));
                        l_ht.Add("@ce_issue", new StructureSQLParameter(data.Issue, SqlDbType.NVarChar));
                        l_ht.Add("@ce_epidemicno", new StructureSQLParameter(0, SqlDbType.Int));
                        l_ht.Add("@ce_body", new StructureSQLParameter(data.Body, SqlDbType.NVarChar));
                        l_ht.Add("@ce_prescription", new StructureSQLParameter(data.Prescription, SqlDbType.NVarChar));
                        l_ht.Add("@ce_city", new StructureSQLParameter(data.City, SqlDbType.NVarChar));
                        l_ht.Add("@ce_plantname", new StructureSQLParameter(data.PlantName, SqlDbType.NVarChar));
                        string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkcropepidemic
                                    WHERE
                                     ce_subject = @ce_subject
                                    AND ce_pubdate = @ce_pubdate
                                    AND ce_issue = @ce_issue";

                        DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                        if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                        {
                            string sql = @" 
                                 UPDATE agkcropepidemic
                                    SET 
                                        ce_body = @ce_body,
                                        ce_prescription = @ce_prescription,
                                        ce_city = @ce_city,
                                        ce_plantname = @ce_plantname,
                                        upd_no = @upd_no,
                                        upd_date = @upd_date,
                                        upd_ip = @upd_ip
                                    WHERE
                                     ce_subject = @ce_subject
                                    AND ce_pubdate = @ce_pubdate
                                    AND ce_issue = @ce_issue
                                ";
                            l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                            l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                            l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                            int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                        }
                        else
                        {
                            string sql = @" 
                                INSERT INTO agkcropepidemic
                                       ([ce_subject]
                                        ,[ce_pubdate]
                                        ,[ce_issue]
                                        ,[ce_body]
                                        ,[ce_prescription]
                                        ,[ce_city]
                                        ,[ce_plantname]
                                        ,[crt_no]
                                        ,[crt_date]
                                        ,[crt_ip])
                                 VALUES
                                       (@ce_subject
                                        ,@ce_pubdate
                                        ,@ce_issue
                                        ,@ce_body
                                        ,@ce_prescription
                                        ,@ce_city
                                        ,@ce_plantname
                                        ,@crt_no
                                        ,@crt_date
                                        ,@crt_ip)
                                ";
                            l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                            l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                            l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                            int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogInformation("執行【農業資料開放平台API-疫情新聞】失敗：" + ex.Message);
                    }
                }

                if (!response.Next)
                {
                    break;
                }
            }
        }

        /// <summary>
        /// 農業資料開放平台API-市場行情
        /// </summary>
        private async void DoMoaAgriProductsTransTypeWork(object state)
        {
            _logger.LogInformation("執行【農業資料開放平台API-市場行情】");
            DateTime date = DateTime.Now.Date;
            int page = 0;
            while (true) 
            {
                AgriProductsTransTypeMoaResponseModel response = MoaApi.GetAgriProductsTransType(date.AddDays(-1), date, page);
                page++;
                foreach (AgriProductsTransTypeMoaModel data in response.Data)
                {
                    try
                    {
                        DBController l_dbc = new DBController();
                        Hashtable l_ht = new Hashtable();

                        l_ht.Clear();
                        l_ht.Add("@vm_marketcode", new StructureSQLParameter(data.MarketCode, SqlDbType.NVarChar));
                        l_ht.Add("@vm_marketname", new StructureSQLParameter(data.MarketName, SqlDbType.NVarChar));
                        string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkvegetablemarket
                                    WHERE
                                        vm_marketcode = @vm_marketcode";

                        DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                        if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                        {
                            string sql = @" 
                                 UPDATE agkvegetablemarket
                                    SET 
                                        vm_marketname = @vm_marketname,
                                        upd_no = @upd_no,
                                        upd_date = @upd_date,
                                        upd_ip = @upd_ip
                                    WHERE
                                        vm_marketcode = @vm_marketcode
                                ";
                            l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                            l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                            l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                            int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                        }
                        else
                        {
                            string sql = @" 
                                INSERT INTO agkvegetablemarket
                                       ([vm_marketcode]
                                        ,[vm_marketname]
                                        ,[crt_no]
                                        ,[crt_date]
                                        ,[crt_ip])
                                 VALUES
                                       (@vm_marketcode
                                        ,@vm_marketname
                                        ,@crt_no
                                        ,@crt_date
                                        ,@crt_ip)
                                ";
                            l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                            l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                            l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                            int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogInformation("執行【農業資料開放平台API-市場行情】失敗：" + ex.Message);
                    }


                    try
                    {
                        DBController l_dbc = new DBController();
                        Hashtable l_ht = new Hashtable();

                        l_ht.Clear();
                        l_ht.Add("@vq_marketcode", new StructureSQLParameter(data.MarketCode, SqlDbType.NVarChar));
                        l_ht.Add("@vq_transdate", new StructureSQLParameter(data.TransDate, SqlDbType.NVarChar));
                        l_ht.Add("@vq_cropcode", new StructureSQLParameter(data.CropCode, SqlDbType.NVarChar));
                        l_ht.Add("@vq_cropname", new StructureSQLParameter(data.CropName, SqlDbType.NVarChar));
                        l_ht.Add("@vq_marketname", new StructureSQLParameter(data.MarketName, SqlDbType.NVarChar));
                        l_ht.Add("@vq_upperprice", new StructureSQLParameter(data.Upper_Price, SqlDbType.Decimal));
                        l_ht.Add("@vq_middleprice", new StructureSQLParameter(data.Middle_Price, SqlDbType.Decimal));
                        l_ht.Add("@vq_lowerprice", new StructureSQLParameter(data.Lower_Price, SqlDbType.Decimal));
                        l_ht.Add("@vq_avgprice", new StructureSQLParameter(data.Avg_Price, SqlDbType.Decimal));
                        l_ht.Add("@vq_transquantity", new StructureSQLParameter(data.Trans_Quantity, SqlDbType.Decimal));
                        string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkvegetablequotes
                                    WHERE
                                        vq_marketcode = @vq_marketcode
                                    AND vq_cropcode = @vq_cropcode
                                    AND vq_transdate = @vq_transdate";

                        DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                        if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                        {
                            string sql = @" 
                                 UPDATE agkvegetablequotes
                                    SET 
                                        vq_cropname = @vq_cropname,
                                        vq_marketname = @vq_marketname,
                                        vq_upperprice = @vq_upperprice,
                                        vq_middleprice = @vq_middleprice,
                                        vq_lowerprice = @vq_lowerprice,
                                        vq_avgprice = @vq_avgprice,
                                        vq_transquantity = @vq_transquantity,
                                        upd_no = @upd_no,
                                        upd_date = @upd_date,
                                        upd_ip = @upd_ip
                                    WHERE
                                        vq_marketcode = @vq_marketcode
                                    AND vq_cropcode = @vq_cropcode
                                    AND vq_transdate = @vq_transdate
                                ";
                            l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                            l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                            l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                            int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                        }
                        else
                        {
                            string sql = @" 
                                INSERT INTO agkvegetablequotes
                                       ([vq_marketcode]
                                        ,[vq_transdate]
                                        ,[vq_cropcode]
                                        ,[vq_cropname]
                                        ,[vq_marketname]
                                        ,[vq_upperprice]
                                        ,[vq_middleprice]
                                        ,[vq_lowerprice]
                                        ,[vq_avgprice]
                                        ,[vq_transquantity]
                                        ,[crt_no]
                                        ,[crt_date]
                                        ,[crt_ip])
                                 VALUES
                                       (@vq_marketcode
                                        ,@vq_transdate
                                        ,@vq_cropcode
                                        ,@vq_cropname
                                        ,@vq_marketname
                                        ,@vq_upperprice
                                        ,@vq_middleprice
                                        ,@vq_lowerprice
                                        ,@vq_avgprice
                                        ,@vq_transquantity
                                        ,@crt_no
                                        ,@crt_date
                                        ,@crt_ip)
                                ";
                            l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                            l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                            l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                            int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogInformation("執行【農業資料開放平台API-市場行情】失敗：" + ex.Message);
                    }
                }

                if (!response.Next) 
                {
                    break;
                }
            }
        }

        /// <summary>
        /// 中央氣象局已開放平台API-鄉鎮市區天氣預報
        /// </summary>
        private async void DoCwaWeatherWork(object state)
        {
            _logger.LogInformation("執行【中央氣象局已開放平台API-鄉鎮市區天氣預報】");
            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string sqlarea = @"
                SELECT WFA_CITY_ID
                      ,WFA_CITY_NAME
                      ,WFA_API_NAME
                  FROM agkweatherforecastarea
                ";
            DataTable dtarea = l_dbc.FillDataTable(sqlarea, l_ht);
            foreach (DataRow drarea in dtarea.Rows)
            {
                try
                {
                    dynamic data = CwaApi.GetData(drarea["WFA_API_NAME"].ToString());
                    dynamic locationtest = data.records.Locations[0].Location;
                    foreach (dynamic location in data.records.Locations[0].Location)
                    {
                        try
                        {
                            foreach (dynamic weatherElement in location.WeatherElement)
                            {
                                try
                                {
                                    foreach (dynamic time in weatherElement.Time)
                                    {
                                        try
                                        {
                                            string value = string.Empty;
                                            string elementName = weatherElement.ElementName;
                                            bool canSave = false;
                                            DateTime? startTime = (time.DataTime);
                                            DateTime? endTime = (time.DataTime);
                                            switch (elementName)
                                            {
                                                case "溫度":
                                                    value = time.ElementValue[0].Temperature;
                                                    canSave = true;
                                                    break;
                                                case "露點溫度":
                                                    value = time.ElementValue[0].DewPoint;
                                                    canSave = true;
                                                    break;
                                                case "相對濕度":
                                                    value = time.ElementValue[0].RelativeHumidity;
                                                    canSave = true;
                                                    break;
                                                case "體感溫度":
                                                    value = time.ElementValue[0].ApparentTemperature;
                                                    canSave = true;
                                                    break;
                                                case "舒適度指數":
                                                    value = time.ElementValue[0].ComfortIndexDescription;
                                                    canSave = true;
                                                    break;
                                                case "風速":
                                                    value = time.ElementValue[0].WindSpeed;
                                                    canSave = true;
                                                    break;
                                                case "風向":
                                                    value = time.ElementValue[0].WindDirection;
                                                    canSave = true;
                                                    break;
                                                case "3小時降雨機率":
                                                    value = time.ElementValue[0].ProbabilityOfPrecipitation;
                                                    startTime = (time.StartTime);
                                                    endTime = (time.EndTime);
                                                    canSave = true;
                                                    break;
                                                case "天氣現象":
                                                    value = time.ElementValue[0].Weather;
                                                    startTime = (time.StartTime);
                                                    endTime = (time.EndTime);
                                                    canSave = true;
                                                    break;
                                            }
                                            if (canSave) 
                                            {
                                                l_ht.Clear();
                                                l_ht.Add("@wfd_countryid", new StructureSQLParameter(location.Geocode, SqlDbType.NVarChar));
                                                l_ht.Add("@wfd_endtime", new StructureSQLParameter(endTime ?? new DateTime(1911, 1, 1), SqlDbType.DateTime));
                                                l_ht.Add("@wfd_starttime", new StructureSQLParameter(startTime ?? new DateTime(1911, 1, 1), SqlDbType.DateTime));
                                                l_ht.Add("@wfd_elementname", new StructureSQLParameter(weatherElement.ElementName, SqlDbType.NVarChar));
                                                l_ht.Add("@wfd_value", new StructureSQLParameter(time.ElementValue[0].value, SqlDbType.NVarChar));
                                                string sqlS = @" SELECT COUNT(1) AS COUNT
                                                    FROM agkweatherforecastdata
                                                    WHERE
                                                        wfd_countryid = @wfd_countryid
                                                    AND wfd_starttime = @wfd_starttime
                                                    AND wfd_elementname = @wfd_elementname";

                                                DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                                                if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                                                {
                                                    string sql = @" 
                                                     UPDATE agkweatherforecastdata
                                                        SET 
                                                            wfd_endtime = @wfd_endtime,
                                                            wfd_value = @wfd_value,
                                                            upd_no = @upd_no,
                                                            upd_date = @upd_date,
                                                            upd_ip = @upd_ip
                                                        WHERE
                                                            wfd_countryid = @wfd_countryid
                                                        AND wfd_starttime = @wfd_starttime
                                                        AND wfd_elementname = @wfd_elementname
                                                    ";
                                                    l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                                    l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                                    l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                                    int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                                                }
                                                else
                                                {
                                                    string sql = @" 
                                                    INSERT INTO agkweatherforecastdata
                                                           ([wfd_countryid]
                                                            ,[wfd_elementname]
                                                            ,[wfd_starttime]
                                                            ,[wfd_endtime]
                                                            ,[wfd_value]
                                                            ,[crt_no]
                                                            ,[crt_date]
                                                            ,[crt_ip])
                                                     VALUES
                                                           (@wfd_countryid
                                                            ,@wfd_elementname
                                                            ,@wfd_starttime
                                                            ,@wfd_endtime
                                                            ,@wfd_value
                                                            ,@crt_no
                                                            ,@crt_date
                                                            ,@crt_ip)
                                                    ";
                                                    l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                                                    l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                                                    l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                                                    int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                                                }
                                            }
                                        }
                                        catch (Exception ex)
                                        {
                                            _logger.LogInformation("執行【中央氣象局已開放平台API-鄉鎮市區天氣預報】失敗：" + ex.Message);
                                        }
                                    }
                                }
                                catch (Exception ex)
                                {
                                    _logger.LogInformation("執行【中央氣象局已開放平台API-鄉鎮市區天氣預報】失敗：" + ex.Message);
                                }
                            }
                        }
                        catch (Exception ex)
                        {
                            _logger.LogInformation("執行【中央氣象局已開放平台API-鄉鎮市區天氣預報】失敗：" + ex.Message);
                        }
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogInformation("執行【中央氣象局已開放平台API-鄉鎮市區天氣預報】失敗：" + ex.Message);
                }
            }
        }

        /// <summary>
        /// 農業氣象資料介接API-測站站台介接
        /// </summary>
        private async void DoTraiStationsWork(object state)
        {
            _logger.LogInformation("執行【農業氣象資料介接API-測站站台介接】");
            List<TraiStationModel> datas = TariApi.GetStations(new string[] { });
            foreach (TraiStationModel data in datas)
            {
                try
                {
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();

                    l_ht.Clear();
                    l_ht.Add("@ws_stno", new StructureSQLParameter(data.Id, SqlDbType.NVarChar));
                    l_ht.Add("@ws_stnoname", new StructureSQLParameter(data.StationName, SqlDbType.NVarChar));
                    l_ht.Add("@ws_stnotype", new StructureSQLParameter("auto", SqlDbType.NVarChar));
                    l_ht.Add("@ws_country", new StructureSQLParameter(data.County, SqlDbType.NVarChar));
                    l_ht.Add("@ws_town", new StructureSQLParameter(data.Town, SqlDbType.NVarChar));
                    l_ht.Add("@ws_address", new StructureSQLParameter(data.Address, SqlDbType.NVarChar));
                    l_ht.Add("@ws_latitude", new StructureSQLParameter(decimal.TryParse(data.Latitude, out decimal latitude) ? latitude : 0.0m, SqlDbType.Decimal));
                    l_ht.Add("@ws_longitude", new StructureSQLParameter(decimal.TryParse(data.Longitude, out decimal longitude) ? longitude : 0.0m, SqlDbType.Decimal));
                    l_ht.Add("@ws_altitude", new StructureSQLParameter(data.Altitude, SqlDbType.Decimal));
                    string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkweatherstation
                                    WHERE
                                       ws_stno = @ws_stno";

                    DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                    if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                    {
                        string sql = @" 
                                 UPDATE agkweatherstation
                                    SET 
                                       ws_stnoname = @ws_stnoname,
                                       ws_stnotype = @ws_stnotype,
                                       ws_country = @ws_country,
                                       ws_town = @ws_town,
                                       ws_address = @ws_address,
                                       ws_latitude = @ws_latitude,
                                       ws_longitude = @ws_longitude,
                                       ws_altitude = @ws_altitude,
                                       upd_no = @upd_no,
                                       upd_date = @upd_date,
                                       upd_ip = @upd_ip
                                    WHERE
                                       ws_stno = @ws_stno
                                ";
                        l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                        l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                        l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                        int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                    }
                    else
                    {
                        string sql = @" 
                                INSERT INTO agkweatherstation
                                       ([ws_stno]
                                       ,[ws_stnoname]
                                       ,[ws_stnotype]
                                       ,[ws_country]
                                       ,[ws_town]
                                       ,[ws_address]
                                       ,[ws_latitude]
                                       ,[ws_longitude]
                                       ,[ws_altitude]
                                       ,[crt_no]
                                       ,[crt_date]
                                       ,[crt_ip])
                                 VALUES
                                       (@ws_stno
                                       ,@ws_stnoname
                                       ,@ws_stnotype
                                       ,@ws_country
                                       ,@ws_town
                                       ,@ws_address
                                       ,@ws_latitude
                                       ,@ws_longitude
                                       ,@ws_altitude
                                       ,@crt_no
                                       ,@crt_date
                                       ,@crt_ip)
                                ";
                        l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                        l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                        l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                        int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogInformation("執行【農業氣象資料介接API-測站站台介接】失敗：" + ex.Message);
                }
            }
        }

        /// <summary>
        /// 農業氣象資料介接API-測站觀測資料介接
        /// </summary>
        private async void DoTraiMonitorsWork(object state)
        {
            _logger.LogInformation("執行【農業氣象資料介接API-測站觀測資料介接】");
            DateTime date = DateTime.Now.Date;
            DateTime dateS = date.AddDays(-1);
            List<TraiStationModel> stations = TariApi.GetStations(new string[] { });
            foreach (TraiStationModel station in stations)
            {
                string[] _stations = new string[1];
                List<TraiMonitorModel> datas = TariApi.GetMonitors(new string[] { station.Id }, dateS.ToString("yyyy-MM-dd-HH"), date.ToString("yyyy-MM-dd-HH"), "", "", "");

                try
                {
                    DBController l_dbc = new DBController();
                    Hashtable l_ht = new Hashtable();

                    l_ht.Clear();
                    l_ht.Add("@wd_stno", new StructureSQLParameter(station.Id, SqlDbType.NVarChar));
                    l_ht.Add("@wd_obstime", new StructureSQLParameter(datas.Count > 0 ? datas[0].Obstime : new DateTime(1911, 1, 1), SqlDbType.DateTime));
                    l_ht.Add("@wd_tx", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_rh", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_ws", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_wd", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_wsmax", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_wdmax", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_wsgust", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_wdgust", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_precp", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_precphour", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_sunshine", new StructureSQLParameter(0.0m, SqlDbType.Decimal));
                    l_ht.Add("@wd_globlrad", new StructureSQLParameter(0.0m, SqlDbType.Decimal));

                    foreach (TraiMonitorModel data in datas)
                    {
                        switch (data.Param)
                        {
                            case "tx":
                                l_ht["@wd_tx"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "rh":
                                l_ht["@wd_rh"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "ws":
                                l_ht["@wd_ws"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "wd":
                                l_ht["@wd_wd"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "wsmax":
                                l_ht["@wd_wsmax"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "wdmax":
                                l_ht["@wd_wdmax"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "wsgust":
                                l_ht["@wd_wsgust"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "wdgust":
                                l_ht["@wd_wdgust"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "precp":
                                l_ht["@wd_precp"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "precphour":
                                l_ht["@wd_precphour"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "sunshine":
                                l_ht["@wd_sunshine"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                            case "globlrad":
                                l_ht["@wd_globlrad"] = new StructureSQLParameter(data.Value, SqlDbType.Decimal);
                                break;
                        }
                    }

                    string sqlS = @" SELECT COUNT(1) AS COUNT
                                    FROM agkweatherdata
                                    WHERE
                                        wd_stno = @wd_stno AND
                                        wd_obstime = wd_obstime";

                    DataTable dt = l_dbc.FillDataTable(sqlS, l_ht);

                    if (dt.Rows.Count > 0 && dt.Rows[0]["COUNT"].ToString() != "0")
                    {
                        string sql = @" 
                                 UPDATE agkweatherdata
                                    SET 
                                        wd_tx = @wd_tx,
                                        wd_rh = @wd_rh,
                                        wd_ws = @wd_ws,
                                        wd_wd = @wd_wd,
                                        wd_wsmax = @wd_wsmax,
                                        wd_wdmax = @wd_wdmax,
                                        wd_wsgust = @wd_wsgust,
                                        wd_wdgust = @wd_wdgust,
                                        wd_precp = @wd_precp,
                                        wd_precphour = @wd_precphour,
                                        wd_sunshine = @wd_sunshine,
                                        wd_globlrad = @wd_globlrad,
                                       upd_no = @upd_no,
                                       upd_date = @upd_date,
                                       upd_ip = @upd_ip
                                    WHERE
                                        wd_stno = @wd_stno AND
                                        wd_obstime = wd_obstime
                                ";
                        l_ht.Add("@upd_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                        l_ht.Add("@upd_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                        l_ht.Add("@upd_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                        int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                    }
                    else
                    {
                        string sql = @" 
                                INSERT INTO agkweatherdata
                                       ([wd_stno]
                                      ,[wd_obstime]
                                      ,[wd_tx]
                                      ,[wd_rh]
                                      ,[wd_ws]
                                      ,[wd_wd]
                                      ,[wd_wsmax]
                                      ,[wd_wdmax]
                                      ,[wd_wsgust]
                                      ,[wd_wdgust]
                                      ,[wd_precp]
                                      ,[wd_precphour]
                                      ,[wd_sunshine]
                                      ,[wd_globlrad]
                                       ,[crt_no]
                                       ,[crt_date]
                                       ,[crt_ip])
                                 VALUES
                                       (@wd_stno
                                      ,@wd_obstime
                                      ,@wd_tx
                                      ,@wd_rh
                                      ,@wd_ws
                                      ,@wd_wd
                                      ,@wd_wsmax
                                      ,@wd_wdmax
                                      ,@wd_wsgust
                                      ,@wd_wdgust
                                      ,@wd_precp
                                      ,@wd_precphour
                                      ,@wd_sunshine
                                      ,@wd_globlrad
                                       ,@crt_no
                                       ,@crt_date
                                       ,@crt_ip)
                                ";
                        l_ht.Add("@crt_no", new StructureSQLParameter("SYS", SqlDbType.NVarChar));
                        l_ht.Add("@crt_date", new StructureSQLParameter(DateTime.Now, SqlDbType.DateTime));
                        l_ht.Add("@crt_ip", new StructureSQLParameter("", SqlDbType.NVarChar));
                        int result = l_dbc.DbExecuteNonQuery(sql, l_ht);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogInformation("執行【農業氣象資料介接API-測站觀測資料介接】失敗：" + ex.Message);
                }
            }
        }
    }
}
