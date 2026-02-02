using Microsoft.AspNetCore.Mvc;
using HarLink.Services;
using HarLink.Models;
using KSIKernel_Core.CryptoHelper;
using HarLink.Models.Jwt;
using HarLink.Models.ViewModel;
using KSIKernel_Core.Database;
using System.Data;
using System.Collections;
using HarLink.App_Libs;

namespace HarLink.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LineLoginController : Controller
    {
        private readonly IConfiguration _configuration;
        private readonly string _callbackUrl;
        private readonly ILineLoginService _service;
        private readonly string _stateLineUser;
        private IHttpContextAccessor _httpContextAccessor;

        public LineLoginController(IHttpContextAccessor httpContextAccessor, IConfiguration configuration, IWebHostEnvironment env, ILineLoginService service)
        {
            _httpContextAccessor = httpContextAccessor;
            _configuration = configuration;
            _callbackUrl = _configuration["LineBot:CallbackUrl"] + "/linelogin";
            _service = service;
            _stateLineUser = SHACryptoHelper.EncryptSHA256("LINEUSER_agfdewsoniud" + "HarLink");
        }

        [HttpGet]
        [Route("Index")]
        public async Task<IActionResult> Index()
        {
            return Ok(new ResultViewModel<string>
            {
                isSuccess = true,
                message = "成功",
                Result = _service.GetLoginUrl(_callbackUrl, _stateLineUser),
            });
        }

        // 取得 Line Login 網址
        [HttpGet]
        [Route("Login")]
        public async Task<IActionResult> Login([FromQuery] string code, [FromQuery] string state)
        {
            if (!state.Equals(_stateLineUser))
            {
                return BadRequest(new ResultViewModel<AuthenticateResponseModel>
                {
                    isSuccess = false,
                    message = "綁定失敗",
                    Result = null,
                });
            }

            var tokens = await _service.GetTokensByAuthToken(code, _callbackUrl);
            var lineUserProfile = await _service.GetUserProfileByAccessToken(tokens.access_token);
            UserInfoData user = UserInfo.getUserInfo(_httpContextAccessor.HttpContext.Request.Headers.Authorization);

            DBController l_dbc = new DBController();
            Hashtable l_ht = new Hashtable();
            string l_SQL = @"
                UPDATE [SYSPASMI] SET
                    [line_notifytoken] = @line_notifytoken
                WHERE [pass_no] = @pass_no;";

            l_ht.Clear();
            l_ht.Add("@line_notifytoken", new StructureSQLParameter(lineUserProfile.userId, SqlDbType.NVarChar));
            l_ht.Add("@pass_no", new StructureSQLParameter(user.PNO, SqlDbType.NVarChar));
            string msg = l_dbc.DbExecuteScalar_Str(l_SQL, l_ht);

            return Ok(new ResultViewModel<AuthenticateResponseModel>
            {
                isSuccess = true,
                message = "綁定成功",
                Result = null,
            });
        }
    }
}
