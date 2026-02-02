using HarLink.App_Libs;
using KSIKernel_Core;
using KSIKernel_Core.CryptoHelper;
using KSIKernel_Core.Database;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.Collections;
using System.Data;
using System.Text;

namespace HarLink.Controllers.SYS
{
    [Route("api/[controller]")]
    [ApiController]
    public class apiSYSPAS020Controller : MasterApiController, IApiController.T
    {
        private IHttpContextAccessor _httpContextAccessor;
        public apiSYSPAS020Controller(IHttpContextAccessor httpContextAccessor) : base(httpContextAccessor, "apiSYSPAS020Controller")
        {
            _httpContextAccessor = httpContextAccessor;
        }

        /// <summary>
        /// ----初始化 initializing ----------------------------------------------
        /// GET: /api/api程式名稱/Init
        /// </summary>
        /// <returns>Return MasterClass</returns>
        [HttpGet("Init")]
        public IActionResult Init()
        {
            this.Initialing += l_Master_Initialing; //加入下拉元件
            //查詢欄位預設值
            ((SearchClass)this.masterClass.searchData).PASS_NO = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO;
            ((SearchClass)this.masterClass.searchData).PASS_NA = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNA;
            //((SearchClass)this.masterClass.searchData).PASS_WD = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PASS_WD;
            return this.doInitResult();
        }

        void l_Master_Initialing(object sender, EventArgs e)
        {
            MasterClass l_Master = (MasterClass)sender;
            //加入來自MKFCOMMI COMM_NO='SYS_ID'的下拉，命名為COMSYS_ID
            //l_Master.addOpDataWithCom("COMSYS_ID", "SYS_ID");
            //加入來自SQL的下拉，命名為BUYER
            //l_Master.addOpData("BUYER", "Select BUY_NO as [KEY], BUY_NA as [DESC] from MKFBUYMI M order by M.BUY_NO ");//命名為COMSYS_ID
        }
        /// <summary>
        /// ----批次處理BatchOK ----------------------------------------------
        /// Post: /api/api程式名稱/BatchOK
        /// </summary>
        /// <returns>return</returns>
        [HttpGet]
        [Route("BatchOK")]
        public IActionResult BatchOK(SearchClass a_Search)
        {
            bool l_Succ = false; string l_Msg = "";
            //參數取值
            SearchClass l_Search = (SearchClass)a_Search;
            Dictionary<string, object> l_dic = new Dictionary<string, object>();
            l_Succ = true;
            l_Msg = "密碼已修改！";
            return this.doBatchOKResult(l_Succ, l_Msg, l_dic);
        }


        public override MasterClass getMaster(IHttpContextAccessor httpContextAccessor)
        {
            //SQL必須加入1=1條件
            StringBuilder l_SQL = new StringBuilder();
            l_SQL.Append("select m.* ");
            l_SQL.Append("from SYSPASMI m  ");
            l_SQL.Append(" where 1=1 ");
            l_SQL.Append("   and 1=2 "); //T及R類型的程式請傳回無資料
            l_SQL.Append("order by m.pass_no ");
            //回傳Master Object 
            return new MasterClass()
            {
                tableName = "SYSPASMI",
                isNoDataFirstLoad = true, //程式第一次載入時是否有資料
                sQL = l_SQL.ToString().ToUpper(),
                keyField = new string[1] { "pas_no" },
                notNullField = null,//不可空白欄位
                noEditButInsertField = null,//不可編輯,但可新增欄位
                noEditField = null, //不可編輯欄位 
                noCopyField = null,//不複製欄位
                searchData = new SearchClass() { },//查詢條件預設值
                rptNa = "共通資料查詢報表"
            };
        }


        //定義查詢欄位內容（欄位請一律用大寫）
        public class SearchClass : ISearchClass
        {
            //使用者名稱
            public string PASS_NO { get; set; }
            //使用者中文
            public string PASS_NA { get; set; }
            //原密碼
            public string PASS_WD { get; set; }
            //使用者輸入-新密碼
            public string NEWPASS_WD { get; set; }
        }

        /// <summary>
        /// ----更新特定資料 ----------------------------------------------
        /// Post: /api/api程式名稱/QuUpdate
        /// </summary>
        /// <returns>return string</returns>
        [HttpGet]
        [Route("QuUpdate")]
        public IActionResult QuUpdate(DeltaQuOther a_delta)
        {
            IActionResult l_ret = null;
            //檢查參數
            string l_err = UtilityBase.ckDelta(a_delta);
            if (!string.IsNullOrEmpty(l_err))
            {
                return StatusCode(StatusCodes.Status500InternalServerError, l_err);
            }

            StringBuilder l_SQL = new StringBuilder();
            Hashtable l_ht = new Hashtable();
            Dictionary<string, object> l_oldRow = a_delta.oldRow;
            string l_name = a_delta.name.ToUpper();
            //欲更新的資料
            if (l_name == "SYSPASMI".ToUpper())
            {
                //檢查密碼
                DBController l_dbc = new DBController();
                Hashtable l_checkHt = new Hashtable();
                string l_checkSQL = @" /*[MCPAS020Controller].QuUpdate 檢查密碼*/
                 declare @hb varbinary(128), @h64 varchar(128), @salt varchar(50),@passWd varchar(128); 

				 select @salt = pass_salt from syspasmi where pass_no = @PASS_NO 
				 set @passWd = @salt + @PASS_WD 
				 set @hb = hashbytes('sha2_256', @passWd); " +

                     " set @h64 = cast('' as xml).value('xs:base64Binary(sql:variable(\"@hb\"))', 'varchar(128)'); " +

                     @" select count('') from syspasmi 
                where pass_no = @PASS_NO 
                 and pass_wd = @h64 ";
                l_checkHt.Add("@PASS_WD", new StructureSQLParameter(l_oldRow["OLDPASS_WD"], SqlDbType.VarChar));
                l_checkHt.Add("@PASS_NO", new StructureSQLParameter(UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization).PNO, SqlDbType.NVarChar));

                string count = l_dbc.DbExecuteScalar_Str(l_checkSQL, l_checkHt);

                if (count != "1")
                {
                    return StatusCode(StatusCodes.Status500InternalServerError, "原始密碼輸入錯誤！");
                }

                if (l_oldRow["NEWPASS_WD"].ToString().Length < 8 ||
                         l_oldRow["NEWPASS_WD"].ToString().Length > 16)
                {
                    //return new ExceptionResult(new Exception("新的密碼長度必須介於8~16字"), this);
                    return StatusCode(StatusCodes.Status500InternalServerError, "新的密碼長度必須介於8~16字");
                }

                string _salt = Guid.NewGuid().ToString("N");
                string sha256_PassWd = SHACryptoHelper.EncryptSHA256(_salt + l_oldRow["NEWPASS_WD"].ToString());

                l_SQL.Append(" UPDATE SYSPASMI SET PASS_WD = @PASS_WD, UPD_DATE =getdate() , UPD_NO =  @PASS_NO ,PASS_SALT = @PASS_SALT ");
                l_SQL.Append(" where 1=1 ");
                l_SQL.Append("  and UPPER(PASS_NO) = UPPER(@PASS_NO) ");
                //加入條件及參數值
                l_ht.Add("@PASS_NO", new StructureSQLParameter(UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization), SqlDbType.NVarChar));
                l_ht.Add("@PASS_WD", new StructureSQLParameter(sha256_PassWd, SqlDbType.VarChar));
                l_ht.Add("@PASS_SALT", new StructureSQLParameter(_salt, SqlDbType.VarChar));

                //回傳
                l_ret = this.doQuUpdate(l_SQL.ToString(), l_ht);
                //Update 成功，則Update
                //if (l_ret != null)
                //{
                //    UserInfo l_userInfo = UserInfo.getUserInfo(HttpContext.Current.Session);
                //    l_userInfo.setPASS_WD(sha256_PassWd);
                //}
            }
            return l_ret;
        }
    }
}
