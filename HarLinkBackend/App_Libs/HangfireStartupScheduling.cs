using Hangfire;
using KSIKernel_Core.Database;
using KSIKernel_Core;
using System.Collections;
using HarLink.Services;
using System.Data.SqlClient;
using System.Data.Common;

namespace HarLink.App_Libs
{
    public class HangfireStartupScheduling
    {
        private static IConfiguration _config;
        public static void Run()
        {
            _config = new ConfigurationBuilder().AddJsonFile("appsettings.json").Build();
            bool isEnabled = _config.GetValue<bool>("appSettings:EnabledSchedule");
            if (isEnabled)
            {
                //加入欲執行排程
                RecurringJob.AddOrUpdate("CheckCaptchaTask", () => CheckCaptchaTask(), "*/5 * * * *");
                RecurringJob.AddOrUpdate("AccountIdleTask", () => AccountIdleTask(), Cron.Daily);
                RecurringJob.AddOrUpdate("GET_LAND_SECTION", () => GET_LAND_SECTION(), "45 17 * * *");
            }
        }

        public static Task SampleTask()
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "SampleTask");
            try
            {
                myLogger.WriteLog(LogType.Info, "啟動排程:SampleTask");
            }
            catch (Exception ex)
            {
                myLogger.WriteLog(LogType.Error, "SampleTask發生錯誤：" + ex.Message);
            }
            return Task.CompletedTask;
        }

        public static Task FileWatchTask()
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "FileWatchTask");
            try
            {
                myLogger.WriteLog(LogType.Info, "啟動排程:FileWatchTask");
                FileWatchService fileWatchService = new FileWatchService();
                fileWatchService.Run();
            }
            catch (Exception ex)
            {
                myLogger.WriteLog(LogType.Error, "FileWatchTask發生錯誤：" + ex.Message);
            }
            return Task.CompletedTask;
        }


        public static Task AccountIdleTask()
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "AccountIdleTask");
            try
            {
                myLogger.WriteLog(LogType.Info, "啟動排程:AccountIdleTask");
                DBController dbc = new DBController();
                Hashtable ht = new Hashtable();
                string sql = @"UPDATE SYSPASMI
			                    SET DEL_CD = '1', END_DATE = GETDATE() 
			                    WHERE DEL_CD = '0'
                                AND PASS_CODE = '0'
                                AND GETDATE() > DATEADD(MONTH, 6, LDATE ) ";
                int updateCount = dbc.DbExecuteNonQuery(sql, ht);
                myLogger.WriteLog(LogType.Info, "系統自動停用閒置帳號:共" + updateCount + "筆 資料");
            }
            catch (Exception ex)
            {
                myLogger.WriteLog(LogType.Error, "AccountIdleTask發生錯誤：" + ex.Message);
            }
            return Task.CompletedTask;
        }

        public static async Task GET_LAND_SECTION()
        {
            MyLogger myLogger = new MyLogger(LoggerType.SYSTEM, "API_LAND_SECTION");
            try
            {
                myLogger.WriteLog(LogType.Info, "啟動排程:API_LAND_SECTION");

                // 手動創建依賴項
                DBController l_dbc = new DBController("UseDB");
                DbConnection sqlConnection = l_dbc.NewConnection();
                DbTransaction trans = sqlConnection.BeginTransaction();
                HttpClient httpClient = new HttpClient();  // 可以從依賴注入中獲取或者直接創建

                // 創建 LandSectionServiceController 實例
               // LandSectionServiceController landSectionServiceController = new LandSectionServiceController(l_dbc, httpClient);

                // 呼叫 FetchAndSaveLandSectionsAsync 方法，使用 await
               // await landSectionServiceController.FetchAndSaveLandSectionsAsync();

                myLogger.WriteLog(LogType.Info, "地段資料抓取並保存完成");
            }
            catch (Exception ex)
            {
                myLogger.WriteLog(LogType.Error, "API_LAND_SECTION發生錯誤：" + ex.Message);
            }

        }


        public static Task CheckCaptchaTask()
        {
            try
            {
                DBController dbc = new DBController();
                Hashtable ht = new Hashtable();
                string sql = @"DELETE SYSCAPTCHA WHERE EXPIRE_DATE < GETDATE() ";
                dbc.DbExecuteNonQuery(sql, ht);
            }
            catch (Exception ex)
            {

            }
            return Task.CompletedTask;
        }
    }
}
